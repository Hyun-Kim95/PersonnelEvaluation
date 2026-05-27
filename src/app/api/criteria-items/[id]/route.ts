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
  const item = await prisma.criteriaItem.update({
    where: { id },
    data: {
      ...(body.title != null ? { title: String(body.title) } : {}),
      ...(body.active != null ? { active: Boolean(body.active) } : {}),
      ...(body.required != null ? { required: Boolean(body.required) } : {}),
      ...(body.sortOrder != null ? { sortOrder: Number(body.sortOrder) } : {}),
    },
  });
  return apiData(item);
}
