import { NextRequest } from "next/server";
import { EvaluationType, AggregateStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { apiData, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { requireAdmin } from "@/lib/auth/permissions";
import {
  computeTotalScore,
  gradeFromScore,
  assignRanks,
} from "@/lib/evaluation/aggregate";

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireAdmin(session!)) {
    return apiError("FORBIDDEN", "집계 권한이 없습니다.", {}, 403);
  }

  const body = await req.json();
  const unitId = String(body.unitId);

  const unit = await prisma.evaluationUnit.findUnique({
    where: { id: unitId },
    include: {
      yearRef: true,
      reviewees: {
        include: {
          user: true,
          mappings: true,
          submissions: true,
          orgSnapshotNode: true,
        },
      },
    },
  });
  if (!unit) return apiError("NOT_FOUND", "평정 단위를 찾을 수 없습니다.", {}, 404);

  const weights = {
    wFirst: Number(unit.yearRef.wFirst),
    wSecond: Number(unit.yearRef.wSecond),
    wPeer: Number(unit.yearRef.wPeer),
    requiredTypes: unit.yearRef.requiredTypes as EvaluationType[],
    gradeBands: unit.yearRef.gradeBands as { grade: string; minScore: number }[],
  };

  const rows = unit.reviewees.map((r) => {
    const mappingTypes = new Set(r.mappings.map((m) => m.evaluationType));
    const subs = r.submissions.map((s) => ({
      evaluationType: s.evaluationType,
      typeScore: s.typeScore ? Number(s.typeScore) : null,
      status: s.status,
    }));
    const { total, status } = computeTotalScore(subs, weights, mappingTypes);
    return {
      revieweeId: r.id,
      employeeNo: r.user.employeeNo,
      orgNodeId: r.orgSnapshotNodeId,
      total,
      status,
    };
  });

  const overallRanked = assignRanks(
    rows.filter((r) => r.total != null).map((r) => ({ ...r, totalScore: r.total!, employeeNo: r.employeeNo })),
  );

  const orgGroups = new Map<string | null, typeof rows>();
  for (const r of rows) {
    const key = r.orgNodeId;
    if (!orgGroups.has(key)) orgGroups.set(key, []);
    orgGroups.get(key)!.push(r);
  }

  const orgRankMap = new Map<string, number | null>();
  for (const [, group] of orgGroups) {
    const ranked = assignRanks(
      group
        .filter((g) => g.total != null)
        .map((g) => ({ ...g, totalScore: g.total!, employeeNo: g.employeeNo })),
    );
    for (const item of ranked) {
      orgRankMap.set(item.revieweeId, item.rank);
    }
  }

  for (const r of rows) {
    const overall = overallRanked.find((o) => o.revieweeId === r.revieweeId);
    const grade =
      r.total != null ? gradeFromScore(r.total, weights.gradeBands) : "UNASSIGNED";

    await prisma.aggregateResult.upsert({
      where: { revieweeId: r.revieweeId },
      create: {
        revieweeId: r.revieweeId,
        evaluationUnitId: unitId,
        totalScore: r.total,
        grade,
        rankOverall: overall?.rank ?? null,
        rankOrg: orgRankMap.get(r.revieweeId) ?? null,
        status: r.status,
        calculatedAt: new Date(),
      },
      update: {
        totalScore: r.total,
        grade,
        rankOverall: overall?.rank ?? null,
        rankOrg: orgRankMap.get(r.revieweeId) ?? null,
        status: r.status,
        calculatedAt: new Date(),
      },
    });
  }

  return apiData({ unitId, processed: rows.length });
}
