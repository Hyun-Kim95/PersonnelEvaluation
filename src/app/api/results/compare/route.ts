import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { apiData, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { requireManagerOrAdmin } from "@/lib/auth/permissions";

export async function GET(req: NextRequest) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireManagerOrAdmin(session!)) {
    return apiError("FORBIDDEN", "결과 조회 권한이 없습니다.", {}, 403);
  }

  const sp = req.nextUrl.searchParams;
  const yearsRaw =
    sp.getAll("years[]").length > 0
      ? sp.getAll("years[]")
      : (sp.get("years")?.split(",") ?? []);
  const years = yearsRaw.map(Number).filter(Boolean);
  const unitId = sp.get("unitId");

  if (years.length < 2) {
    return apiError("VALIDATION_ERROR", "비교할 연도를 2개 이상 지정하세요.");
  }

  const units = await prisma.evaluationUnit.findMany({
    where: {
      year: { in: years },
      ...(unitId ? { id: unitId } : {}),
    },
    include: {
      reviewees: {
        include: {
          user: true,
          aggregate: true,
        },
      },
    },
  });

  const byEmployee = new Map<
    string,
    { employeeNo: string; name: string; years: Record<number, number | null> }
  >();

  for (const unit of units) {
    for (const r of unit.reviewees) {
      const key = r.user.employeeNo;
      if (!byEmployee.has(key)) {
        byEmployee.set(key, {
          employeeNo: key,
          name: r.user.name,
          years: {},
        });
      }
      const row = byEmployee.get(key)!;
      row.years[unit.year] = r.aggregate?.totalScore
        ? Number(r.aggregate.totalScore)
        : null;
    }
  }

  return apiData(Array.from(byEmployee.values()));
}
