import { NextRequest } from "next/server";
import { EvaluationType, SubmissionStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { apiList, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { requireAdmin } from "@/lib/auth/permissions";

export async function GET(req: NextRequest) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireAdmin(session!)) return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);

  const sp = req.nextUrl.searchParams;
  const unitId = sp.get("unitId") ?? undefined;
  const status = sp.get("status");
  const evaluationType = sp.get("evaluationType") as EvaluationType | null;
  const page = Math.max(1, Number(sp.get("page") ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(sp.get("pageSize") ?? 20)));

  const where = {
    ...(unitId ? { reviewee: { evaluationUnitId: unitId } } : {}),
    ...(evaluationType ? { evaluationType } : {}),
    ...(status === "submitted"
      ? { status: SubmissionStatus.submitted }
      : status === "draft"
        ? { status: SubmissionStatus.draft }
        : {}),
  };

  const [total, rows] = await Promise.all([
    prisma.scoreSubmission.count({ where }),
    prisma.scoreSubmission.findMany({
      where,
      include: {
        evaluator: true,
        reviewee: {
          include: {
            user: true,
            evaluationUnit: true,
          },
        },
      },
      orderBy: { submittedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return apiList(
    rows.map((s) => ({
      id: s.id,
      revieweeId: s.revieweeId,
      revieweeName: s.reviewee.user.name,
      employeeNo: s.reviewee.user.employeeNo,
      evaluatorName: s.evaluator.name,
      evaluationType: s.evaluationType,
      status: s.status,
      submittedAt: s.submittedAt?.toISOString() ?? null,
      unitId: s.reviewee.evaluationUnitId,
      unitName: s.reviewee.evaluationUnit.name,
    })),
    { page, pageSize, total },
  );
}
