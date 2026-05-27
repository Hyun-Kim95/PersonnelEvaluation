import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { apiData, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { requireAdmin } from "@/lib/auth/permissions";

export async function GET(req: NextRequest) {
  const { error } = await requireApiSession();
  if (error) return error;

  const year = req.nextUrl.searchParams.get("year");
  const status = req.nextUrl.searchParams.get("status");

  const units = await prisma.evaluationUnit.findMany({
    where: {
      ...(year ? { year: Number(year) } : {}),
      ...(status ? { status: status as "draft" | "confirmed" } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  return apiData(units);
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireAdmin(session!)) return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);

  const body = await req.json();
  const unit = await prisma.evaluationUnit.create({
    data: {
      year: Number(body.year),
      name: String(body.name ?? ""),
    },
  });
  return apiData(unit, 201);
}
