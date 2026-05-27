"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { StateBlock } from "@/components/StateBlock";
import { apiFetch } from "@/lib/api/client";

type Row = {
  submissionId: string;
  revieweeName: string;
  employeeNo: string;
  orgUnitName: string;
  evaluationType: string;
  submissionStatus: string;
  periodStatus: string;
  unitName: string;
};

export default function EvaluateListPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    apiFetch<Row[]>("/api/my-assignments").then((r) => {
      if (r.data) setRows(r.data);
    });
  }, []);

  const filtered =
    filter === "all" ? rows : rows.filter((r) => r.evaluationType === filter);

  const periodBanner = rows[0]?.periodStatus;
  const openCount = rows.filter((r) => r.submissionStatus === "draft").length;

  return (
    <div>
      <PageHeader
        title="내 평가 대상"
        description={
          openCount > 0 ? `미제출 ${openCount}건` : "배정된 평가 목록"
        }
      />
      {periodBanner === "open" && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-900">
          평가 입력 기간이 진행 중입니다. 제출 전까지 초안으로 저장할 수 있습니다.
        </div>
      )}
      {periodBanner === "closed" && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">
          평가 기간이 마감되었습니다. 새 제출·수정이 제한될 수 있습니다.
        </div>
      )}
      <div className="mb-4 flex gap-2">
        {["all", "first", "second", "peer"].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setFilter(t)}
            className={`rounded px-3 py-1 text-sm ${
              filter === t ? "bg-[var(--color-secondary-container)] text-white" : "border"
            }`}
          >
            {t === "all" ? "전체" : t}
          </button>
        ))}
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-[var(--color-surface-container-low)]">
            <th className="p-2 text-left">피평정자</th>
            <th className="p-2 text-left">부서</th>
            <th className="p-2">유형</th>
            <th className="p-2">상태</th>
            <th className="p-2"></th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 ? (
            <tr>
              <td colSpan={5} className="p-0">
                <StateBlock
                  state="empty"
                  message="배정된 평가가 없습니다. 평정 단위 확정 후 표시됩니다."
                />
              </td>
            </tr>
          ) : (
            filtered.map((r) => (
              <tr key={r.submissionId} className="border-b">
                <td className="p-2">{r.revieweeName}</td>
                <td className="p-2">{r.orgUnitName}</td>
                <td className="p-2 text-center">{r.evaluationType}</td>
                <td className="p-2 text-center">
                  <StatusBadge status={r.submissionStatus} />
                </td>
                <td className="p-2 text-right">
                  <Link
                    href={`/evaluate/${r.submissionId}`}
                    className="rounded bg-[var(--color-primary)] px-3 py-1 text-white"
                  >
                    입력
                  </Link>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    draft: "미작성",
    submitted: "제출완료",
  };
  return (
    <span
      className={`rounded px-2 py-0.5 text-xs ${
        status === "submitted" ? "bg-green-100 text-green-800" : "bg-slate-100"
      }`}
    >
      {map[status] ?? status}
    </span>
  );
}
