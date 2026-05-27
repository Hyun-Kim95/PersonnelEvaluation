"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { StateBlock } from "@/components/StateBlock";
import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/Button";
import { FieldInput } from "@/components/ui/FieldInput";
import { FieldSelect } from "@/components/ui/FieldSelect";
import { apiFetch } from "@/lib/api/client";
import { useOrgUnits } from "@/hooks/useOrgUnits";

type Unit = { id: string; name: string; year: number };
type ResultRow = {
  revieweeId: string;
  employeeNo: string;
  name: string;
  orgUnitName: string;
  totalScore: number | null;
  grade: string | null;
  rankOverall: number | null;
  rankOrg: number | null;
  aggregateStatus: string;
};

export default function ResultsPage() {
  const toast = useToast();
  const { units: orgUnits } = useOrgUnits();
  const [year, setYear] = useState("2025");
  const [evalUnits, setEvalUnits] = useState<Unit[]>([]);
  const [unitId, setUnitId] = useState("");
  const [orgUnitId, setOrgUnitId] = useState("");
  const [grade, setGrade] = useState("");
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<ResultRow[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 20;
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<Unit[]>(`/api/evaluation-units?year=${year}`).then((res) => {
      const list = res.data ?? [];
      setEvalUnits(list);
      setUnitId((prev) =>
        list.some((u) => u.id === prev) ? prev : list[0]?.id ?? "",
      );
    });
  }, [year]);

  const load = useCallback(async () => {
    if (!unitId) {
      setRows([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const qs = new URLSearchParams({
      unitId,
      page: String(page),
      pageSize: String(pageSize),
    });
    if (grade) qs.set("grade", grade);
    if (q.trim()) qs.set("q", q.trim());
    if (orgUnitId) qs.set("orgUnitId", orgUnitId);

    const res = await apiFetch<ResultRow[]>(`/api/results?${qs}`);
    if (res.data) setRows(res.data);
    if (res.meta) setTotal(res.meta.total);
    if (res.error) toast.error(res.error.message);
    setLoading(false);
  }, [unitId, grade, q, orgUnitId, page, toast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [unitId, grade, q, orgUnitId]);

  async function recalculate() {
    if (!unitId) return;
    const res = await apiFetch("/api/aggregates/recalculate", {
      method: "POST",
      body: JSON.stringify({ unitId }),
    });
    if (res.error) toast.error(res.error.message);
    else {
      toast.success("집계가 완료되었습니다.");
      load();
    }
  }

  function exportXlsx() {
    if (!unitId) return;
    window.open(`/api/export/results?unitId=${unitId}`, "_blank");
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const flatOrg = orgUnits.map((u) => ({ id: u.id, name: u.name }));

  return (
    <div>
      <PageHeader
        title="인사평정 결과"
        description="단위별 집계 결과 조회·보내기"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button onClick={recalculate} disabled={!unitId}>
              집계 실행
            </Button>
            <Button variant="secondary" onClick={exportXlsx} disabled={!unitId}>
              Excel보내기
            </Button>
            <Link href="/results/compare">
              <Button variant="secondary">연도 비교</Button>
            </Link>
          </div>
        }
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <FieldSelect
          label="연도"
          value={year}
          onChange={setYear}
          options={[
            { value: "2024", label: "2024" },
            { value: "2025", label: "2025" },
          ]}
        />
        <FieldSelect
          label="평정 단위"
          value={unitId}
          onChange={setUnitId}
          options={evalUnits.map((u) => ({ value: u.id, label: u.name }))}
        />
        <FieldSelect
          label="부서"
          value={orgUnitId}
          onChange={setOrgUnitId}
          options={[
            { value: "", label: "전체" },
            ...flatOrg.map((o) => ({ value: o.id, label: o.name })),
          ]}
        />
        <FieldSelect
          label="등급"
          value={grade}
          onChange={setGrade}
          options={[
            { value: "", label: "전체" },
            { value: "S", label: "S" },
            { value: "A", label: "A" },
            { value: "B", label: "B" },
            { value: "C", label: "C" },
            { value: "D", label: "D" },
          ]}
        />
        <FieldInput
          label="검색"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="이름·사번"
        />
      </div>

      {loading ? (
        <StateBlock state="loading" />
      ) : !unitId ? (
        <StateBlock state="empty" message="평정 단위를 선택하세요." />
      ) : rows.length === 0 ? (
        <StateBlock state="empty" message="결과가 없습니다." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-left">
                <tr>
                  <th className="px-4 py-2 font-medium">사번</th>
                  <th className="px-4 py-2 font-medium">이름</th>
                  <th className="px-4 py-2 font-medium">부서</th>
                  <th className="px-4 py-2 text-center font-medium">총점</th>
                  <th className="px-4 py-2 text-center font-medium">등급</th>
                  <th className="px-4 py-2 text-center font-medium">전사순위</th>
                  <th className="px-4 py-2 text-center font-medium">상태</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.revieweeId} className="border-t border-slate-100">
                    <td className="px-4 py-2">{r.employeeNo}</td>
                    <td className="px-4 py-2">{r.name}</td>
                    <td className="px-4 py-2">{r.orgUnitName}</td>
                    <td className="px-4 py-2 text-center">
                      {r.totalScore != null ? r.totalScore.toFixed(1) : "—"}
                    </td>
                    <td className="px-4 py-2 text-center">{r.grade ?? "—"}</td>
                    <td className="px-4 py-2 text-center">
                      {r.rankOverall ?? "—"}
                    </td>
                    <td className="px-4 py-2 text-center">
                      {r.aggregateStatus === "PEER_INCOMPLETE"
                        ? "다면미완료"
                        : r.aggregateStatus}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="text-slate-600">
              총 {total}건 · {page}/{totalPages}페이지
            </span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                className="px-2 py-1 text-xs"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                이전
              </Button>
              <Button
                variant="secondary"
                className="px-2 py-1 text-xs"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                다음
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
