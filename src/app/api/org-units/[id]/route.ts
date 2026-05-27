import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { apiData, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { requireAdmin } from "@/lib/auth/permissions";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireAdmin(session!)) return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);

  const { id } = await params;
  const body = await req.json();
  const unit = await prisma.orgUnit.update({
    where: { id },
    data: {
      ...(body.name != null ? { name: String(body.name) } : {}),
      ...(body.parentId !== undefined ? { parentId: body.parentId } : {}),
      ...(body.sortOrder != null ? { sortOrder: Number(body.sortOrder) } : {}),
    },
  });
  return apiData(unit);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireAdmin(session!)) return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);

  const { id } = await params;
  const children = await prisma.orgUnit.count({ where: { parentId: id } });
  if (children > 0) {
    return apiError("VALIDATION_ERROR", "하위 조직이 있어 삭제할 수 없습니다.", {}, 409);
  }
  await prisma.orgUnit.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
