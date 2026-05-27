import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { apiData, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { requireAdmin } from "@/lib/auth/permissions";

export async function GET(req: NextRequest) {
  const { session, error } = await requireApiSession();
  if (error) return error;

  const sp = req.nextUrl.searchParams;
  const all = sp.get("all") === "true";
  const parentId = sp.get("parentId");

  const units = await prisma.orgUnit.findMany({
    where: all
      ? {}
      : parentId === "null"
        ? { parentId: null }
        : parentId
          ? { parentId }
          : {},
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return apiData(
    units.map((u) => ({
      id: u.id,
      name: u.name,
      parentId: u.parentId,
      sortOrder: u.sortOrder,
    })),
  );
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireAdmin(session!)) return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);

  const body = await req.json();
  const unit = await prisma.orgUnit.create({
    data: {
      name: String(body.name ?? ""),
      parentId: body.parentId ?? null,
      sortOrder: Number(body.sortOrder ?? 0),
    },
  });
  return apiData(unit, 201);
}
