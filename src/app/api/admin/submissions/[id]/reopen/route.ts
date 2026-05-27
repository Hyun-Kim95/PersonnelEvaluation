import { NextRequest } from "next/server";
import { SubmissionStatus, AggregateStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { apiData, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { requireAdmin } from "@/lib/auth/permissions";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireAdmin(session!)) return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);

  const { id } = await params;
  const sub = await prisma.scoreSubmission.findUnique({
    where: { id },
    include: {
      reviewee: {
        include: {
          evaluationUnit: { include: { yearRef: { include: { period: true } } } },
        },
      },
    },
  });
  if (!sub) return apiError("NOT_FOUND", "제출을 찾을 수 없습니다.", {}, 404);

  const period = sub.reviewee.evaluationUnit.yearRef.period;
  if (period?.isClosed) {
    return apiError("PERIOD_CLOSED", "마감된 기간에는 재오픈할 수 없습니다.");
  }

  const updated = await prisma.scoreSubmission.update({
    where: { id },
    data: {
      status: SubmissionStatus.draft,
      submittedAt: null,
    },
  });

  await prisma.aggregateResult.updateMany({
    where: { revieweeId: sub.revieweeId },
    data: { status: AggregateStatus.INCOMPLETE },
  });

  return apiData({ id, status: updated.status });
}
