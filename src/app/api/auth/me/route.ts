import { prisma } from "@/lib/db";
import { apiData, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { mapUser } from "@/lib/api/user-map";

export async function GET() {
  const { session, error } = await requireApiSession();
  if (error) return error;

  const user = await prisma.user.findUnique({
    where: { id: session!.id },
    include: { roles: true },
  });
  if (!user) return apiError("AUTH_INVALID_CREDENTIALS", "사용자를 찾을 수 없습니다.", {}, 401);

  return apiData(mapUser(user));
}
