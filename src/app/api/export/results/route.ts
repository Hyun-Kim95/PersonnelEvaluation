import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/db";
import { apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { requireManagerOrAdmin } from "@/lib/auth/permissions";

export async function GET(req: NextRequest) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireManagerOrAdmin(session!)) {
    return apiError("FORBIDDEN", "결과 조회 권한이 없습니다.", {}, 403);
  }

  const unitId = req.nextUrl.searchParams.get("unitId");
  const where = unitId ? { evaluationUnitId: unitId } : {};

  const rows = await prisma.aggregateResult.findMany({
    where,
    include: { reviewee: { include: { user: { include: { orgUnit: true } } } } },
    orderBy: { rankOverall: "asc" },
  });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("results");
  ws.addRow(["사번", "이름", "부서", "총점", "등급", "전사순위", "조직순위", "상태"]);
  for (const r of rows) {
    ws.addRow([
      r.reviewee.user.employeeNo,
      r.reviewee.user.name,
      r.reviewee.user.orgUnit.name,
      r.totalScore ? Number(r.totalScore) : "",
      r.grade ?? "",
      r.rankOverall ?? "",
      r.rankOrg ?? "",
      r.status,
    ]);
  }

  const buffer = await wb.xlsx.writeBuffer();
  return new NextResponse(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="results.xlsx"',
    },
  });
}
