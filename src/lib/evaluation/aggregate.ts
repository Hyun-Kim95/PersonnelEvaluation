import { EvaluationType, AggregateStatus } from "@prisma/client";
import { computeTypeAverage, computeTypeScore, toNumber } from "./scoring";

export type YearWeights = {
  wFirst: number;
  wSecond: number;
  wPeer: number;
  requiredTypes: EvaluationType[];
  gradeBands: { grade: string; minScore: number }[];
};

export type SubmissionScore = {
  evaluationType: EvaluationType;
  typeScore: number | null;
  status: string;
};

export function gradeFromScore(
  total: number,
  bands: { grade: string; minScore: number }[],
): string {
  const sorted = [...bands].sort((a, b) => b.minScore - a.minScore);
  for (const b of sorted) {
    if (total >= b.minScore) return b.grade;
  }
  return "UNASSIGNED";
}

export function computeTotalScore(
  submissions: SubmissionScore[],
  weights: YearWeights,
  mappingsPresent: Set<EvaluationType>,
): { total: number | null; status: AggregateStatus } {
  const required = weights.requiredTypes.filter((t) => mappingsPresent.has(t));
  const submitted = submissions.filter((s) => s.status === "submitted");

  for (const t of required) {
    const hit = submitted.find((s) => s.evaluationType === t && s.typeScore != null);
    if (!hit) {
      if (t === EvaluationType.peer) {
        const anyPeer = submitted.some((s) => s.evaluationType === EvaluationType.peer);
        if (anyPeer) return { total: null, status: AggregateStatus.PEER_INCOMPLETE };
      }
      return { total: null, status: AggregateStatus.INCOMPLETE };
    }
  }

  let total = 0;
  let weightSum = 0;
  const wMap: Record<EvaluationType, number> = {
    [EvaluationType.first]: weights.wFirst,
    [EvaluationType.second]: weights.wSecond,
    [EvaluationType.peer]: weights.wPeer,
  };

  for (const t of required) {
    const sub = submitted.find((s) => s.evaluationType === t);
    if (!sub?.typeScore) continue;
    const w = wMap[t];
    total += sub.typeScore * w;
    weightSum += w;
  }

  if (weightSum === 0) return { total: null, status: AggregateStatus.INCOMPLETE };
  const normalized = Math.round((total / weightSum) * 100) / 100;
  return { total: normalized, status: AggregateStatus.COMPLETE };
}

export function assignRanks<T extends { totalScore: number | null; employeeNo: string }>(
  items: T[],
  key: (item: T) => number | null = (i) => i.totalScore,
): (T & { rank: number | null })[] {
  const scored = items
    .filter((i) => key(i) != null)
    .sort((a, b) => {
      const diff = (key(b) as number) - (key(a) as number);
      if (diff !== 0) return diff;
      return a.employeeNo.localeCompare(b.employeeNo);
    });

  let rank = 0;
  let prev: number | null = null;
  const rankMap = new Map<T, number>();

  for (const item of scored) {
    const score = key(item) as number;
    if (prev === null || score !== prev) {
      rank += 1;
      prev = score;
    }
    rankMap.set(item, rank);
  }

  return items.map((item) => ({
    ...item,
    rank: key(item) == null ? null : rankMap.get(item) ?? null,
  }));
}

export { computeTypeAverage, computeTypeScore, toNumber };
