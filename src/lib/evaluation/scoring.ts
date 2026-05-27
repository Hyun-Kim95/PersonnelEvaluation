import { Decimal } from "@prisma/client/runtime/library";

export function computeTypeAverage(scores: number[]): number | null {
  if (scores.length === 0) return null;
  const sum = scores.reduce((a, b) => a + b, 0);
  return Math.round((sum / scores.length) * 100) / 100;
}

/** PRD: 1~5 평균을 0~100 정규화 ((avg-1)/4)*100 */
export function computeTypeScore(avg: number): number {
  return Math.round((((avg - 1) / 4) * 100) * 100) / 100;
}

export function toNumber(d: Decimal | number | null | undefined): number | null {
  if (d == null) return null;
  return typeof d === "number" ? d : Number(d);
}
