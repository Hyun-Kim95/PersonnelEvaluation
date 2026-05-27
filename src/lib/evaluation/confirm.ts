import { EvaluationType, UnitStatus } from "@prisma/client";
import { prisma } from "../db";

export async function confirmEvaluationUnit(unitId: string) {
  const unit = await prisma.evaluationUnit.findUnique({
    where: { id: unitId },
    include: {
      reviewees: { include: { user: true, mappings: true } },
      yearRef: true,
    },
  });

  if (!unit) return { ok: false as const, code: "NOT_FOUND" as const };
  if (unit.status === UnitStatus.confirmed) {
    return { ok: false as const, code: "UNIT_LOCKED" as const };
  }

  const revieweeCount = unit.reviewees.length;
  const activeCriteria = await prisma.criteriaItem.count({ where: { active: true } });

  if (revieweeCount === 0 || activeCriteria === 0) {
    return { ok: false as const, code: "CONFIRM_PRECONDITION_FAILED" as const };
  }

  return prisma.$transaction(async (tx) => {
    const orgSnapshot = await tx.orgSnapshot.create({ data: {} });
    const orgUnits = await tx.orgUnit.findMany({ orderBy: { sortOrder: "asc" } });
    const nodeByOrg = new Map<string, string>();

    for (const ou of orgUnits) {
      const parentNodeId = ou.parentId ? nodeByOrg.get(ou.parentId) : null;
      const node = await tx.orgSnapshotNode.create({
        data: {
          snapshotId: orgSnapshot.id,
          orgUnitId: ou.id,
          parentNodeId,
          name: ou.name,
          sortOrder: ou.sortOrder,
        },
      });
      nodeByOrg.set(ou.id, node.id);
    }

    const criteriaSnapshot = await tx.criteriaSnapshot.create({ data: {} });
    const items = await tx.criteriaItem.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    });

    for (const item of items) {
      await tx.criteriaSnapshotItem.create({
        data: {
          snapshotId: criteriaSnapshot.id,
          criteriaItemId: item.id,
          evaluationType: item.evaluationType,
          title: item.title,
          required: item.required,
          sortOrder: item.sortOrder,
        },
      });
    }

    await tx.evaluationUnit.update({
      where: { id: unitId },
      data: {
        status: UnitStatus.confirmed,
        orgSnapshotId: orgSnapshot.id,
        criteriaSnapshotId: criteriaSnapshot.id,
        confirmedAt: new Date(),
      },
    });

    for (const r of unit.reviewees) {
      const nodeId = nodeByOrg.get(r.user.orgUnitId);
      if (nodeId) {
        await tx.reviewee.update({
          where: { id: r.id },
          data: { orgSnapshotNodeId: nodeId },
        });
      }

      for (const m of r.mappings) {
        await tx.scoreSubmission.create({
          data: {
            revieweeId: r.id,
            evaluatorUserId: m.evaluatorUserId,
            evaluationType: m.evaluationType,
            version: 1,
          },
        });
      }
    }

    return { ok: true as const, unitId };
  });
}
