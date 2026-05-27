import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { apiData, apiError } from "@/lib/api/errors";
import { createSessionToken, sessionCookieOptions } from "@/lib/auth/session";
import { mapUser } from "@/lib/api/user-map";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const email = String(body.email ?? "").trim();
  const password = String(body.password ?? "");

  const user = await prisma.user.findUnique({
    where: { email },
    include: { roles: true },
  });

  if (!user || !user.isActive) {
    return apiError("AUTH_INVALID_CREDENTIALS", "이메일 또는 비밀번호가 올바르지 않습니다.");
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return apiError("AUTH_INVALID_CREDENTIALS", "이메일 또는 비밀번호가 올바르지 않습니다.");
  }

  const sessionUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    employeeNo: user.employeeNo,
    orgUnitId: user.orgUnitId,
    roles: user.roles.map((r) => r.role),
  };

  const token = await createSessionToken(sessionUser);
  const res = apiData({
    user: mapUser(user),
    token,
  });
  res.cookies.set(sessionCookieOptions(token));
  return res;
}
