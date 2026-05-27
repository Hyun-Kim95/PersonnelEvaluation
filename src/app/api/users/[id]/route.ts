import { NextRequest } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/db";
import { apiData, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { requireAdmin } from "@/lib/auth/permissions";
import { mapUser } from "@/lib/api/user-map";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireAdmin(session!)) return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);

  const { id } = await params;
  const body = await req.json();

  const data: Record<string, unknown> = {};
  if (body.name != null) data.name = String(body.name);
  if (body.orgUnitId != null) data.orgUnitId = String(body.orgUnitId);
  if (body.isActive != null) data.isActive = Boolean(body.isActive);

  if (Array.isArray(body.roles)) {
    await prisma.userRole.deleteMany({ where: { userId: id } });
    await prisma.userRole.createMany({
      data: (body.roles as Role[]).map((role) => ({ userId: id, role })),
    });
  }

  const user = await prisma.user.update({
    where: { id },
    data,
    include: { roles: true },
  });

  return apiData(mapUser(user));
}
