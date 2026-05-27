"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { StateBlock } from "@/components/StateBlock";
import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FieldSelect } from "@/components/ui/FieldSelect";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { apiFetch } from "@/lib/api/client";

type Unit = {
  id: string;
  year: number;
  name: string;
  status: string;
  confirmedAt: string | null;
};

export default function UnitsPage() {
  const toast = useToast();
  const [year, setYear] = useState("2025");
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<Unit[]>(`/api/evaluation-units?year=${year}`);
    if (res.data) setUnits(res.data);
    else if (res.error) toast.error(res.error.message);
    setLoading(false);
  }, [year, toast]);

  useEffect(() => {
    load();
  }, [load]);

  async function createUnit() {
    if (!name.trim()) {
      toast.error("단위명을 입력하세요.");
      return;
    }
    const res = await apiFetch<Unit>("/api/evaluation-units", {
      method: "POST",
      body: JSON.stringify({ year: Number(year), name: name.trim() }),
    });
    if (res.error) toast.error(res.error.message);
    else {
      toast.success("평정 단위가 생성되었습니다.");
      setModalOpen(false);
      setName("");
      load();
    }
  }

  async function confirmUnit(unit: Unit) {
    const revieweesRes = await apiFetch<
      { id: string; name: string; mappingsCount: number }[]
    >(`/api/evaluation-units/${unit.id}/reviewees?pageSize=500`);
    const rows = revieweesRes.data ?? [];
    const unmapped = rows.filter((r) => r.mappingsCount === 0);
    const missingFirst: string[] = [];
    for (const r of rows) {
      const mapRes = await apiFetch<{
        firstEvaluatorId: string | null;
      }>(`/api/reviewees/${r.id}/mappings`);
      if (!mapRes.data?.firstEvaluatorId) missingFirst.push(r.name);
    }
    let msg = `"${unit.name}" 단위를 확정하시겠습니까?`;
    if (unmapped.length) {
      msg += `\n\n매핑 없음: ${unmapped.map((r) => r.name).join(", ")}`;
    }
    if (missingFirst.length) {
      msg += `\n\n1차 평정자 미지정: ${missingFirst.join(", ")}`;
    }
    if (!window.confirm(msg)) return;

    const res = await apiFetch(`/api/evaluation-units/${unit.id}/confirm`, {
      method: "POST",
    });
    if (res.error) toast.error(res.error.message);
    else {
      toast.success("단위가 확정되었습니다.");
      load();
    }
  }

  return (
    <div>
      <PageHeader
        title="평정 단위"
        description="연도별 평정 단위를 생성·확정합니다."
        actions={
          <Button onClick={() => setModalOpen(true)}>단위 추가</Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <FieldSelect
          label="연도"
          value={year}
          onChange={setYear}
          options={[
            { value: "2024", label: "2024" },
            { value: "2025", label: "2025" },
          ]}
        />
      </div>

      {loading ? (
        <StateBlock state="loading" />
      ) : units.length === 0 ? (
        <StateBlock state="empty" message="평정 단위가 없습니다." />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left">
              <tr>
                <th className="px-4 py-2 font-medium">단위명</th>
                <th className="px-4 py-2 font-medium">연도</th>
                <th className="px-4 py-2 font-medium">상태</th>
                <th className="px-4 py-2 font-medium">확정일</th>
                <th className="px-4 py-2 font-medium">작업</th>
              </tr>
            </thead>
            <tbody>
              {units.map((u) => (
                <tr key={u.id} className="border-t border-slate-100">
                  <td className="px-4 py-2">
                    <Link
                      href={`/admin/units/${u.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      {u.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2">{u.year}</td>
                  <td className="px-4 py-2">
                    <Badge tone={u.status === "confirmed" ? "confirmed" : "draft"}>
                      {u.status === "confirmed" ? "확정" : "초안"}
                    </Badge>
                  </td>
                  <td className="px-4 py-2 text-slate-600">
                    {u.confirmedAt
                      ? new Date(u.confirmedAt).toLocaleDateString("ko-KR")
                      : "—"}
                  </td>
                  <td className="px-4 py-2">
                    {u.status === "draft" && (
                      <Button
                        variant="secondary"
                        className="px-2 py-1 text-xs"
                        onClick={() => confirmUnit(u)}
                      >
                        확정
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        title="평정 단위 추가"
        confirmLabel="생성"
        onCancel={() => setModalOpen(false)}
        onConfirm={createUnit}
      >
        <p className="mb-2 text-slate-600">연도: {year}</p>
        <Input
          placeholder="단위명 (예: 2025 상반기 정기평가)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </Modal>
    </div>
  );
}
