import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { apiData, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { requireAdmin } from "@/lib/auth/permissions";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ year: string }> },
) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireAdmin(session!)) return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);

  const year = Number((await params).year);
  const period = await prisma.evaluationPeriod.findUnique({ where: { year } });
  if (!period) return apiError("NOT_FOUND", "평가 기간이 없습니다.", {}, 404);
  if (period.isClosed) {
    return apiError("PERIOD_CLOSED", "이미 마감된 기간입니다.", {}, 409);
  }

  const updated = await prisma.evaluationPeriod.update({
    where: { year },
    data: { isClosed: true, closedAt: new Date() },
  });

  return apiData({ year, closedAt: updated.closedAt?.toISOString(), isClosed: true });
}
