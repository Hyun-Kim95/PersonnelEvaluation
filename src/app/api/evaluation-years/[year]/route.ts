import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { apiData, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { requireAdmin } from "@/lib/auth/permissions";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ year: string }> },
) {
  const { error } = await requireApiSession();
  if (error) return error;

  const year = Number((await params).year);
  const y = await prisma.evaluationYear.findUnique({
    where: { year },
    include: { period: true },
  });
  if (!y) return apiError("NOT_FOUND", "연도를 찾을 수 없습니다.", {}, 404);

  return apiData({
    year: y.year,
    weights: { first: Number(y.wFirst), second: Number(y.wSecond), peer: Number(y.wPeer) },
    minAverage: Number(y.minAverage),
    requiredTypes: y.requiredTypes,
    gradeBands: y.gradeBands,
    period: y.period
      ? {
          startAt: y.period.startAt.toISOString(),
          endAt: y.period.endAt.toISOString(),
          isClosed: y.period.isClosed,
        }
      : null,
  });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ year: string }> },
) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireAdmin(session!)) return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);

  const year = Number((await params).year);
  const body = await req.json();
  const w = body.weights ?? {};
  const wFirst = Number(w.first ?? 0.4);
  const wSecond = Number(w.second ?? 0.4);
  const wPeer = Number(w.peer ?? 0.2);

  if (Math.abs(wFirst + wSecond + wPeer - 1) > 0.001) {
    return apiError("YEAR_CONFIG_INVALID", "가중치 합은 1이어야 합니다.");
  }

  const period = body.period;
  const data = {
    wFirst,
    wSecond,
    wPeer,
    minAverage: Number(body.minAverage ?? 3),
    requiredTypes: body.requiredTypes ?? ["first", "second", "peer"],
    gradeBands: body.gradeBands ?? [],
  };

  const y = await prisma.evaluationYear.upsert({
    where: { year },
    create: { year, ...data },
    update: data,
    include: { period: true },
  });

  if (period) {
    await prisma.evaluationPeriod.upsert({
      where: { year },
      create: {
        year,
        startAt: new Date(period.startAt),
        endAt: new Date(period.endAt),
        isClosed: false,
      },
      update: {
        startAt: new Date(period.startAt),
        endAt: new Date(period.endAt),
        isClosed: false,
        closedAt: null,
      },
    });
  }

  const refreshed = await prisma.evaluationYear.findUnique({
    where: { year },
    include: { period: true },
  });

  return apiData({
    year: refreshed!.year,
    weights: {
      first: Number(refreshed!.wFirst),
      second: Number(refreshed!.wSecond),
      peer: Number(refreshed!.wPeer),
    },
    minAverage: Number(refreshed!.minAverage),
    requiredTypes: refreshed!.requiredTypes,
    gradeBands: refreshed!.gradeBands,
    period: refreshed!.period,
  });
}
