import { NextRequest } from "next/server";
import { EvaluationType, SubmissionStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { apiData } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { getPeriodStatus } from "@/lib/evaluation/period";

export async function GET(req: NextRequest) {
  const { session, error } = await requireApiSession();
  if (error) return error;

  const sp = req.nextUrl.searchParams;
  const evaluationType = sp.get("evaluationType") as EvaluationType | null;
  const unitId = sp.get("unitId") ?? undefined;
  const statusFilter = sp.get("status");

  const submissions = await prisma.scoreSubmission.findMany({
    where: {
      evaluatorUserId: session!.id,
      ...(evaluationType ? { evaluationType } : {}),
      ...(unitId ? { reviewee: { evaluationUnitId: unitId } } : {}),
      ...(statusFilter === "submitted"
        ? { status: SubmissionStatus.submitted }
        : statusFilter === "draft"
          ? { status: SubmissionStatus.draft }
          : {}),
    },
    include: {
      reviewee: {
        include: {
          user: { include: { orgUnit: true } },
          evaluationUnit: true,
        },
      },
    },
  });

  const items = await Promise.all(
    submissions.map(async (s) => {
      const periodStatus = await getPeriodStatus(s.reviewee.evaluationUnit.year);
      return {
        submissionId: s.id,
        revieweeId: s.revieweeId,
        revieweeName: s.reviewee.user.name,
        employeeNo: s.reviewee.user.employeeNo,
        orgUnitName: s.reviewee.user.orgUnit.name,
        evaluationType: s.evaluationType,
        submissionStatus: s.status,
        unitId: s.reviewee.evaluationUnitId,
        unitName: s.reviewee.evaluationUnit.name,
        periodStatus,
      };
    }),
  );

  return apiData(items);
}
