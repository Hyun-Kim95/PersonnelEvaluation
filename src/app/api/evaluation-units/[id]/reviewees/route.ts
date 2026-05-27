import { NextRequest } from "next/server";
import { UnitStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { apiData, apiError, apiList } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { requireAdmin } from "@/lib/auth/permissions";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { error } = await requireApiSession();
  if (error) return error;

  const { id: unitId } = await params;
  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, Number(sp.get("page") ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(sp.get("pageSize") ?? 20)));

  const where = { evaluationUnitId: unitId };
  const [total, rows] = await Promise.all([
    prisma.reviewee.count({ where }),
    prisma.reviewee.findMany({
      where,
      include: { user: { include: { orgUnit: true } }, mappings: true },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return apiList(
    rows.map((r) => ({
      id: r.id,
      userId: r.userId,
      name: r.user.name,
      employeeNo: r.user.employeeNo,
      orgUnitName: r.user.orgUnit.name,
      mappingsCount: r.mappings.length,
    })),
    { page, pageSize, total },
  );
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireAdmin(session!)) return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);

  const { id: unitId } = await params;
  const unit = await prisma.evaluationUnit.findUnique({ where: { id: unitId } });
  if (!unit) return apiError("NOT_FOUND", "평정 단위를 찾을 수 없습니다.", {}, 404);
  if (unit.status === UnitStatus.confirmed) {
    return apiError("UNIT_LOCKED", "확정된 단위는 수정할 수 없습니다.");
  }

  const body = await req.json();
  const userId = String(body.userId);

  try {
    const reviewee = await prisma.reviewee.create({
      data: { evaluationUnitId: unitId, userId },
      include: { user: true },
    });
    return apiData(reviewee, 201);
  } catch {
    return apiError("VALIDATION_ERROR", "이미 등록된 피평정자입니다.");
  }
}
