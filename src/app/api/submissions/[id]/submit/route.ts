import { NextRequest } from "next/server";
import { SubmissionStatus, UnitStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { apiData, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { assertPeriodOpen } from "@/lib/evaluation/period";
import { toNumber } from "@/lib/evaluation/scoring";

export async function POST(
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
    include: {
      lines: true,
      reviewee: {
        include: {
          evaluationUnit: { include: { yearRef: true, criteriaSnapshot: { include: { items: true } } } },
        },
      },
    },
  });
  if (!sub) return apiError("NOT_FOUND", "제출을 찾을 수 없습니다.", {}, 404);
  if (sub.evaluatorUserId !== session!.id) {
    return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);
  }
  if (sub.status === SubmissionStatus.submitted) {
    return apiError("ALREADY_SUBMITTED", "이미 제출되었습니다.");
  }
  if (sub.version !== version) {
    return apiError("VERSION_CONFLICT", "버전이 일치하지 않습니다.");
  }
  if (sub.reviewee.evaluationUnit.status !== UnitStatus.confirmed) {
    return apiError("UNIT_NOT_LOCKED", "평정 단위가 확정되지 않았습니다.");
  }

  const periodCheck = await assertPeriodOpen(sub.reviewee.evaluationUnit.year);
  if (!periodCheck.ok) {
    return apiError(periodCheck.code, periodCheck.code === "PERIOD_NOT_STARTED" ? "평가 기간이 시작되지 않았습니다." : "평가 기간이 마감되었습니다.");
  }

  const requiredItems =
    sub.reviewee.evaluationUnit.criteriaSnapshot?.items.filter(
      (i) => i.evaluationType === sub.evaluationType && i.required,
    ) ?? [];

  for (const item of requiredItems) {
    const line = sub.lines.find((l) => l.criteriaSnapshotItemId === item.id);
    if (!line) {
      return apiError("VALIDATION_ERROR", "필수 항목 점수가 없습니다.", {}, 422);
    }
  }

  const avg = toNumber(sub.typeAverageRaw);
  const minAvg = toNumber(sub.reviewee.evaluationUnit.yearRef.minAverage) ?? 3;
  if (avg != null && avg < minAvg) {
    return apiError(
      "SUBMIT_BELOW_MIN_AVERAGE",
      `유형 평균이 기준(${minAvg}) 미만입니다.`,
      { minAverage: minAvg, typeAverageRaw: avg },
    );
  }

  const updated = await prisma.scoreSubmission.update({
    where: { id },
    data: {
      status: SubmissionStatus.submitted,
      submittedAt: new Date(),
      version: { increment: 1 },
    },
  });

  return apiData({
    status: updated.status,
    submittedAt: updated.submittedAt?.toISOString(),
  });
}
