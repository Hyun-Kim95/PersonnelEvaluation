import { NextRequest } from "next/server";
import { SubmissionStatus, UnitStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { apiData, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { assertPeriodOpen } from "@/lib/evaluation/period";
import { computeTypeAverage, computeTypeScore } from "@/lib/evaluation/scoring";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { session, error } = await requireApiSession();
  if (error) return error;

  const { id } = await params;
  const sub = await prisma.scoreSubmission.findUnique({
    where: { id },
    include: {
      lines: true,
      reviewee: { include: { evaluationUnit: { include: { criteriaSnapshot: { include: { items: true } } } }, user: { include: { orgUnit: true } } } },
    },
  });
  if (!sub) return apiError("NOT_FOUND", "제출을 찾을 수 없습니다.", {}, 404);
  if (sub.evaluatorUserId !== session!.id && !session!.roles.includes("SYSTEM_ADMIN")) {
    return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);
  }

  const criteria =
    sub.reviewee.evaluationUnit.criteriaSnapshot?.items.filter(
      (i) => i.evaluationType === sub.evaluationType,
    ) ?? [];

  return apiData({
    id: sub.id,
    status: sub.status,
    version: sub.version,
    evaluationType: sub.evaluationType,
    reviewee: {
      id: sub.revieweeId,
      name: sub.reviewee.user.name,
      orgUnitName: sub.reviewee.user.orgUnit.name,
    },
    criteria: criteria.map((c) => ({
      criteriaSnapshotItemId: c.id,
      title: c.title,
      required: c.required,
    })),
    lines: sub.lines.map((l) => ({
      criteriaSnapshotItemId: l.criteriaSnapshotItemId,
      score: l.score,
    })),
    typeAverageRaw: sub.typeAverageRaw ? Number(sub.typeAverageRaw) : null,
    typeScore: sub.typeScore ? Number(sub.typeScore) : null,
  });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { session, error } = await requireApiSession();
  if (error) return error;

  const { id } = await params;
  const body = await req.json();
  const version = Number(body.version);

  const sub = await prisma.scoreSubmission.findUnique({
    where: { id },
    include: { reviewee: { include: { evaluationUnit: true } } },
  });
  if (!sub) return apiError("NOT_FOUND", "제출을 찾을 수 없습니다.", {}, 404);
  if (sub.evaluatorUserId !== session!.id) {
    return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);
  }
  if (sub.status === SubmissionStatus.submitted) {
    return apiError("ALREADY_SUBMITTED", "이미 제출되었습니다.");
  }
  if (sub.version !== version) {
    return apiError("VERSION_CONFLICT", "다른 사용자가 수정했습니다. 새로고침 후 다시 시도하세요.");
  }
  if (sub.reviewee.evaluationUnit.status !== UnitStatus.confirmed) {
    return apiError("UNIT_NOT_LOCKED", "평정 단위가 확정되지 않았습니다.");
  }

  const periodCheck = await assertPeriodOpen(sub.reviewee.evaluationUnit.year);
  if (!periodCheck.ok) {
    return apiError(periodCheck.code, periodCheck.code === "PERIOD_NOT_STARTED" ? "평가 기간이 시작되지 않았습니다." : "평가 기간이 마감되었습니다.");
  }

  const lines = (body.lines ?? []) as { criteriaSnapshotItemId: string; score: number }[];
  for (const line of lines) {
    if (line.score < 1 || line.score > 5) {
      return apiError("SCORE_OUT_OF_RANGE", "점수는 1~5 사이여야 합니다.");
    }
  }

  const scores = lines.map((l) => l.score);
  const avg = computeTypeAverage(scores);
  const typeScore = avg != null ? computeTypeScore(avg) : null;

  await prisma.$transaction(async (tx) => {
    await tx.scoreLine.deleteMany({ where: { submissionId: id } });
    if (lines.length) {
      await tx.scoreLine.createMany({
        data: lines.map((l) => ({
          submissionId: id,
          criteriaSnapshotItemId: l.criteriaSnapshotItemId,
          score: l.score,
        })),
      });
    }
    await tx.scoreSubmission.update({
      where: { id },
      data: {
        version: { increment: 1 },
        typeAverageRaw: avg,
        typeScore,
      },
    });
  });

  const updated = await prisma.scoreSubmission.findUnique({ where: { id } });
  return apiData({
    id,
    version: updated!.version,
    typeAverageRaw: avg,
    typeScore,
  });
}
