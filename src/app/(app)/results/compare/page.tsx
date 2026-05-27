"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { StateBlock } from "@/components/StateBlock";
import { Button } from "@/components/ui/Button";
import { apiFetch } from "@/lib/api/client";

type Row = {
  employeeNo: string;
  name: string;
  years: Record<number, number | null>;
};

const YEAR_OPTIONS = [2024, 2025];

export default function ComparePage() {
  const [selectedYears, setSelectedYears] = useState<number[]>([2024, 2025]);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (selectedYears.length === 0) {
      setRows([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const qs = selectedYears.map((y) => `years[]=${y}`).join("&");
    const res = await apiFetch<Row[]>(`/api/results/compare?${qs}`);
    if (res.data) setRows(res.data);
    setLoading(false);
  }, [selectedYears]);

  useEffect(() => {
    load();
  }, [load]);

  function toggleYear(y: number) {
    setSelectedYears((prev) =>
      prev.includes(y) ? prev.filter((x) => x !== y) : [...prev, y].sort(),
    );
  }

  const cols = [...selectedYears].sort((a, b) => a - b);

  return (
    <div>
      <PageHeader
        title="연도 횡비교"
        description="선택한 연도별 총점을 비교합니다."
        actions={
          <Link href="/results">
            <Button variant="secondary">결과 목록</Button>
          </Link>
        }
      />

      <div className="mb-4 flex flex-wrap gap-4">
        {YEAR_OPTIONS.map((y) => (
          <label key={y} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={selectedYears.includes(y)}
              onChange={() => toggleYear(y)}
            />
            {y}년
          </label>
        ))}
      </div>

      {loading ? (
        <StateBlock state="loading" />
      ) : selectedYears.length === 0 ? (
        <StateBlock state="empty" message="비교할 연도를 선택하세요." />
      ) : rows.length === 0 ? (
        <StateBlock
          state="empty"
          message="비교 데이터가 없습니다. 해당 연도 집계 후 다시 확인하세요."
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left">
              <tr>
                <th className="px-4 py-2 font-medium">사번</th>
                <th className="px-4 py-2 font-medium">이름</th>
                {cols.map((y) => (
                  <th key={y} className="px-4 py-2 text-center font-medium">
                    {y}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.employeeNo} className="border-t border-slate-100">
                  <td className="px-4 py-2">{r.employeeNo}</td>
                  <td className="px-4 py-2">{r.name}</td>
                  {cols.map((y) => (
                    <td key={y} className="px-4 py-2 text-center">
                      {r.years[y] != null ? r.years[y]!.toFixed(1) : "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
