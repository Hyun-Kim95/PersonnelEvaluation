import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

export default async function DashboardPage() {
  const session = await getSession();
  const roles = session?.roles ?? [];
  const isAdmin = roles.includes("SYSTEM_ADMIN");
  const isEvaluator =
    roles.includes("EVALUATOR_FIRST") ||
    roles.includes("EVALUATOR_SECOND") ||
    roles.includes("EVALUATOR_PEER");
  const isManager = roles.includes("ORG_MANAGER");

  let pending = 0;
  let revieweeCount = 0;
  let draftUnits = 0;
  let daysLeft: number | null = null;
  let assignmentCount = 0;

  const year = 2025;
  const period = await prisma.evaluationPeriod.findFirst({
    where: { year },
  });
  if (period && !period.isClosed) {
    const end = new Date(period.endAt);
    daysLeft = Math.ceil((end.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  }

  if (isAdmin) {
    const unit = await prisma.evaluationUnit.findFirst({
      where: { year },
      orderBy: { createdAt: "desc" },
    });
    if (unit) {
      revieweeCount = await prisma.reviewee.count({
        where: { evaluationUnitId: unit.id },
      });
      pending = await prisma.scoreSubmission.count({
        where: {
          status: "draft",
          reviewee: { evaluationUnitId: unit.id },
        },
      });
    }
    draftUnits = await prisma.evaluationUnit.count({
      where: { year, status: "draft" },
    });
  }

  if (isEvaluator && session?.id) {
    assignmentCount = await prisma.scoreSubmission.count({
      where: { evaluatorUserId: session.id },
    });
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold">대시보드</h1>
      {daysLeft != null && (
        <p className="mb-6 text-sm text-slate-600">
          평가 기간 D-{Math.max(0, daysLeft)}
          {period
            ? ` (${new Date(period.startAt).toLocaleDateString("ko-KR")} – ${new Date(period.endAt).toLocaleDateString("ko-KR")})`
            : ""}
        </p>
      )}

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {isAdmin && (
          <>
            <Card title="미제출" value={String(pending)} />
            <Card title="피평정자" value={`${revieweeCount}명`} />
            <Card title="초안 단위" value={`${draftUnits}개`} />
          </>
        )}
        {isEvaluator && !isAdmin && (
          <Card title="배정된 평가" value={`${assignmentCount}건`} />
        )}
        {isManager && !isAdmin && (
          <Card title="안내" value="결과 메뉴에서 조회" />
        )}
        {!isAdmin && !isEvaluator && !isManager && (
          <Card title="안내" value="좌측 메뉴에서 업무를 선택하세요" />
        )}
      </div>

      <h2 className="mb-3 text-sm font-semibold text-slate-700">다음 할 일</h2>
      <ul className="space-y-2 text-sm">
        {isAdmin && draftUnits > 0 && (
          <li>
            <Link href="/admin/units" className="text-blue-600 hover:underline">
              확정 대기 평정 단위 {draftUnits}개 — 단위 관리
            </Link>
          </li>
        )}
        {isAdmin && pending > 0 && (
          <li>
            <Link
              href="/admin/submissions?status=draft"
              className="text-blue-600 hover:underline"
            >
              미제출 {pending}건 — 제출 관리
            </Link>
          </li>
        )}
        {isEvaluator && (
          <li>
            <Link href="/evaluate" className="text-blue-600 hover:underline">
              평가 입력 ({assignmentCount}건 배정)
            </Link>
          </li>
        )}
        {(isManager || isAdmin) && (
          <li>
            <Link href="/results" className="text-blue-600 hover:underline">
              인사평정 결과 조회
            </Link>
          </li>
        )}
      </ul>
    </div>
  );
}

function Card({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-xl border border-[var(--color-outline)] bg-[var(--color-surface-container)] p-5 dark:bg-slate-800">
      <p className="text-sm text-slate-500">{title}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}
