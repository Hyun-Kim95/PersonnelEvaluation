import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { apiData, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { getPeriodStatus } from "@/lib/evaluation/period";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { error } = await requireApiSession();
  if (error) return error;

  const { id } = await params;
  const unit = await prisma.evaluationUnit.findUnique({
    where: { id },
    include: { yearRef: { include: { period: true } } },
  });
  if (!unit) return apiError("NOT_FOUND", "평정 단위를 찾을 수 없습니다.", {}, 404);

  const periodStatus = await getPeriodStatus(unit.year);

  return apiData({
    id: unit.id,
    year: unit.year,
    name: unit.name,
    status: unit.status,
    orgSnapshotId: unit.orgSnapshotId,
    criteriaSnapshotId: unit.criteriaSnapshotId,
    confirmedAt: unit.confirmedAt?.toISOString() ?? null,
    period: unit.yearRef.period
      ? {
          startAt: unit.yearRef.period.startAt.toISOString(),
          endAt: unit.yearRef.period.endAt.toISOString(),
          isClosed: unit.yearRef.period.isClosed,
          status: periodStatus,
        }
      : null,
  });
}
