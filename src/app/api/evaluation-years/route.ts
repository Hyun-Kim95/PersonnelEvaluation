import { prisma } from "@/lib/db";
import { apiData } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";

export async function GET() {
  const { error } = await requireApiSession();
  if (error) return error;

  const years = await prisma.evaluationYear.findMany({
    include: { period: true },
    orderBy: { year: "desc" },
  });

  return apiData(
    years.map((y) => ({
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
    })),
  );
}
