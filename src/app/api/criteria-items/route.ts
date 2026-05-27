import { NextRequest } from "next/server";
import { EvaluationType } from "@prisma/client";
import { prisma } from "@/lib/db";
import { apiData, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { requireAdmin } from "@/lib/auth/permissions";

export async function GET(req: NextRequest) {
  const { error } = await requireApiSession();
  if (error) return error;

  const evaluationType = req.nextUrl.searchParams.get("evaluationType");
  const active = req.nextUrl.searchParams.get("active");

  const items = await prisma.criteriaItem.findMany({
    where: {
      ...(evaluationType ? { evaluationType: evaluationType as EvaluationType } : {}),
      ...(active != null ? { active: active === "true" } : {}),
    },
    orderBy: { sortOrder: "asc" },
  });

  return apiData(items);
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireAdmin(session!)) return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);

  const body = await req.json();
  const item = await prisma.criteriaItem.create({
    data: {
      evaluationType: body.evaluationType as EvaluationType,
      title: String(body.title ?? ""),
      required: body.required !== false,
      sortOrder: Number(body.sortOrder ?? 0),
    },
  });
  return apiData(item, 201);
}
