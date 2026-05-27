import { NextRequest } from "next/server";
import { apiData, apiError } from "@/lib/api/errors";
import { requireApiSession } from "@/lib/auth/require-api";
import { requireAdmin } from "@/lib/auth/permissions";
import { confirmEvaluationUnit } from "@/lib/evaluation/confirm";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { session, error } = await requireApiSession();
  if (error) return error;
  if (!requireAdmin(session!)) return apiError("FORBIDDEN", "권한이 없습니다.", {}, 403);

  const { id } = await params;
  const result = await confirmEvaluationUnit(id);

  if (!result.ok) {
    if (result.code === "CONFIRM_PRECONDITION_FAILED") {
      return apiError("CONFIRM_PRECONDITION_FAILED", "확정 조건을 만족하지 않습니다.");
    }
    if (result.code === "UNIT_LOCKED") {
      return apiError("UNIT_LOCKED", "이미 확정된 단위입니다.");
    }
    return apiError("NOT_FOUND", "평정 단위를 찾을 수 없습니다.", {}, 404);
  }

  return apiData({ id, status: "confirmed" });
}
