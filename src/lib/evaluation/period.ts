import { prisma } from "../db";

export type PeriodStatus = "not_started" | "open" | "closed";

export async function getPeriodStatus(year: number): Promise<PeriodStatus> {
  const period = await prisma.evaluationPeriod.findUnique({ where: { year } });
  if (!period) return "not_started";
  if (period.isClosed) return "closed";
  const now = new Date();
  if (now < period.startAt) return "not_started";
  if (now > period.endAt) return "closed";
  return "open";
}

export async function assertPeriodOpen(year: number) {
  const status = await getPeriodStatus(year);
  if (status === "not_started") {
    return { ok: false as const, code: "PERIOD_NOT_STARTED" as const };
  }
  if (status === "closed") {
    return { ok: false as const, code: "PERIOD_CLOSED" as const };
  }
  return { ok: true as const };
}
