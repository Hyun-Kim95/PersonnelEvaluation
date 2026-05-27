import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/db";
import { apiData, apiError, apiList } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { requireAdmin } from "@/lib/auth/permissions";
import { mapUser } from "@/lib/api/user-map";

export async function GET(req: NextRequest) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireAdmin(session!)) return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);

  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, Number(sp.get("page") ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(sp.get("pageSize") ?? 20)));
  const q = sp.get("q")?.trim();
  const orgUnitId = sp.get("orgUnitId") ?? undefined;
  const isActive = sp.has("isActive") ? sp.get("isActive") === "true" : undefined;

  const where = {
    ...(orgUnitId ? { orgUnitId } : {}),
    ...(isActive !== undefined ? { isActive } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { employeeNo: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      include: { roles: true },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { employeeNo: "asc" },
    }),
  ]);

  return apiList(users.map(mapUser), { page, pageSize, total });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireAdmin(session!)) return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);

  const body = await req.json();
  const email = String(body.email ?? "").trim();
  const password = String(body.password ?? "demo1234");
  const name = String(body.name ?? "");
  const employeeNo = String(body.employeeNo ?? "");
  const orgUnitId = String(body.orgUnitId ?? "");
  const roles = (body.roles ?? []) as Role[];

  try {
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: await bcrypt.hash(password, 10),
        name,
        employeeNo,
        orgUnitId,
        roles: { create: roles.map((role) => ({ role })) },
      },
      include: { roles: true },
    });
    return apiData(mapUser(user), 201);
  } catch {
    return apiError("VALIDATION_ERROR", "이메일 또는 사번이 중복됩니다.");
  }
}
