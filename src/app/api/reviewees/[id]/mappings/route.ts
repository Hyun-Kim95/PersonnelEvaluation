import { NextRequest } from "next/server";
import { EvaluationType, UnitStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { apiData, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { requireAdmin } from "@/lib/auth/permissions";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireAdmin(session!)) return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);

  const { id } = await params;
  const reviewee = await prisma.reviewee.findUnique({
    where: { id },
    include: { mappings: true },
  });
  if (!reviewee) return apiError("NOT_FOUND", "피평정자를 찾을 수 없습니다.", {}, 404);

  const first = reviewee.mappings.find((m) => m.evaluationType === EvaluationType.first);
  const second = reviewee.mappings.find((m) => m.evaluationType === EvaluationType.second);
  const peerIds = reviewee.mappings
    .filter((m) => m.evaluationType === EvaluationType.peer)
    .map((m) => m.evaluatorUserId);

  return apiData({
    revieweeId: id,
    firstEvaluatorId: first?.evaluatorUserId ?? null,
    secondEvaluatorId: second?.evaluatorUserId ?? null,
    peerEvaluatorIds: peerIds,
  });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireAdmin(session!)) return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);

  const { id } = await params;
  const reviewee = await prisma.reviewee.findUnique({
    where: { id },
    include: { evaluationUnit: true, user: true },
  });
  if (!reviewee) return apiError("NOT_FOUND", "피평정자를 찾을 수 없습니다.", {}, 404);
  if (reviewee.evaluationUnit.status === UnitStatus.confirmed) {
    return apiError("UNIT_LOCKED", "확정된 단위는 수정할 수 없습니다.");
  }

  const body = await req.json();
  const firstId = body.firstEvaluatorId as string | null;
  const secondId = body.secondEvaluatorId as string | null;
  const peerIds = (body.peerEvaluatorIds ?? []) as string[];

  const allIds = [firstId, secondId, ...peerIds].filter(Boolean) as string[];
  if (allIds.includes(reviewee.userId)) {
    return apiError("MAPPING_SELF_EVALUATION", "본인을 평정자로 지정할 수 없습니다.");
  }
  if (new Set(allIds).size !== allIds.length) {
    return apiError("MAPPING_DUPLICATE_EVALUATOR", "중복 평정자가 있습니다.");
  }

  await prisma.evaluatorMapping.deleteMany({ where: { revieweeId: id } });
  const creates = [];
  if (firstId) {
    creates.push({
      revieweeId: id,
      evaluatorUserId: firstId,
      evaluationType: EvaluationType.first,
    });
  }
  if (secondId) {
    creates.push({
      revieweeId: id,
      evaluatorUserId: secondId,
      evaluationType: EvaluationType.second,
    });
  }
  for (const pid of peerIds) {
    creates.push({
      revieweeId: id,
      evaluatorUserId: pid,
      evaluationType: EvaluationType.peer,
    });
  }
  if (creates.length) await prisma.evaluatorMapping.createMany({ data: creates });

  const mappings = await prisma.evaluatorMapping.findMany({ where: { revieweeId: id } });
  return apiData({ revieweeId: id, mappings });
}
