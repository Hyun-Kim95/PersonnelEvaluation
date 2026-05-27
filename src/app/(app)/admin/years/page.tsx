"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { StateBlock } from "@/components/StateBlock";
import { apiFetch } from "@/lib/api/client";

type YearRow = { year: number; period?: { isClosed: boolean } | null };

export default function YearsListPage() {
  const [years, setYears] = useState<YearRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<YearRow[]>("/api/evaluation-years").then((r) => {
      if (r.data) setYears(r.data);
      setLoading(false);
    });
  }, []);

  return (
    <div>
      <PageHeader title="평정 연도·기간" description="연도별 가중치·등급·평가 기간을 설정합니다." />
      {loading ? (
        <StateBlock state="loading" />
      ) : (
        <ul className="divide-y rounded-xl border">
          {years.map((y) => (
            <li key={y.year} className="flex items-center justify-between p-4">
              <div>
                <span className="font-semibold">{y.year}년</span>
                <span className="ml-2 text-sm text-slate-500">
                  {y.period?.isClosed ? "마감됨" : "진행 중"}
                </span>
              </div>
              <Link
                href={`/admin/years/${y.year}`}
                className="text-sm text-[var(--color-secondary-container)] hover:underline"
              >
                설정 열기 →
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
