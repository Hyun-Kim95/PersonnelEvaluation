import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";import { apiList, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { requireManagerOrAdmin } from "@/lib/auth/permissions";

export async function GET(req: NextRequest) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireManagerOrAdmin(session!)) {
    return apiError("FORBIDDEN", "결과 조회 권한이 없습니다.", {}, 403);
  }

  const sp = req.nextUrl.searchParams;
  const unitId = sp.get("unitId");
  const year = sp.get("year");
  const grade = sp.get("grade");
  const orgUnitId = sp.get("orgUnitId") ?? undefined;
  const q = sp.get("q")?.trim();  const page = Math.max(1, Number(sp.get("page") ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(sp.get("pageSize") ?? 20)));

  let unitIds: string[] | undefined;
  if (unitId) unitIds = [unitId];
  else if (year) {
    const units = await prisma.evaluationUnit.findMany({
      where: { year: Number(year) },
      select: { id: true },
    });
    unitIds = units.map((u) => u.id);
  }

  const where = {
    ...(unitIds ? { evaluationUnitId: { in: unitIds } } : {}),
    ...(grade ? { grade } : {}),
    ...(orgUnitId ? { reviewee: { user: { orgUnitId } } } : {}),
    ...(q      ? {
          reviewee: {
            user: {
              OR: [
                { name: { contains: q, mode: "insensitive" as const } },
                { employeeNo: { contains: q, mode: "insensitive" as const } },
              ],
            },
          },
        }
      : {}),
  };

  const [total, rows] = await Promise.all([
    prisma.aggregateResult.count({ where }),
    prisma.aggregateResult.findMany({
      where,
      include: {
        reviewee: {
          include: {
            user: { include: { orgUnit: true } },
          },
        },
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { rankOverall: "asc" },
    }),
  ]);

  return apiList(
    rows.map((r) => ({
      revieweeId: r.revieweeId,
      employeeNo: r.reviewee.user.employeeNo,
      name: r.reviewee.user.name,
      orgUnitName: r.reviewee.user.orgUnit.name,
      totalScore: r.totalScore ? Number(r.totalScore) : null,
      grade: r.grade,
      rankOverall: r.rankOverall,
      rankOrg: r.rankOrg,
      aggregateStatus: r.status,
    })),
    { page, pageSize, total },
  );
}
