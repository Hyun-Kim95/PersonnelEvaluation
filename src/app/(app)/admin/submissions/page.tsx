"use client";

import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { StateBlock } from "@/components/StateBlock";
import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/Button";
import { FieldSelect } from "@/components/ui/FieldSelect";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { apiFetch } from "@/lib/api/client";

type Submission = {
  id: string;
  revieweeName: string;
  employeeNo: string;
  evaluatorName: string;
  evaluationType: string;
  status: string;
  submittedAt: string | null;
  unitId: string;
  unitName: string;
};

type Unit = { id: string; name: string; year: number };

const TYPE_LABEL: Record<string, string> = {
  first: "1차",
  second: "2차",
  peer: "다면",
};

export default function SubmissionsPage() {
  const toast = useToast();
  const [units, setUnits] = useState<Unit[]>([]);
  const [unitId, setUnitId] = useState("");
  const [status, setStatus] = useState("");
  const [evaluationType, setEvaluationType] = useState("");
  const [rows, setRows] = useState<Submission[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 20;
  const [loading, setLoading] = useState(true);
  const [reopenTarget, setReopenTarget] = useState<Submission | null>(null);

  useEffect(() => {
    apiFetch<Unit[]>("/api/evaluation-units?year=2025").then((res) => {
      if (res.data) setUnits(res.data);
    });
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    const qs = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (unitId) qs.set("unitId", unitId);
    if (status) qs.set("status", status);
    if (evaluationType) qs.set("evaluationType", evaluationType);

    const res = await apiFetch<Submission[]>(`/api/admin/submissions?${qs}`);
    if (res.data) setRows(res.data);
    if (res.meta) setTotal(res.meta.total);
    if (res.error) toast.error(res.error.message);
    setLoading(false);
  }, [unitId, status, evaluationType, page, toast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [unitId, status, evaluationType]);

  async function reopen() {
    if (!reopenTarget) return;
    const res = await apiFetch(`/api/admin/submissions/${reopenTarget.id}/reopen`, {
      method: "POST",
    });
    if (res.error) {
      if (res.error.code === "PERIOD_CLOSED") {
        toast.error("마감된 기간에는 재오픈할 수 없습니다.");
      } else {
        toast.error(res.error.message);
      }
    } else {
      toast.success("제출이 재오픈되었습니다.");
      setReopenTarget(null);
      load();
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div>
      <PageHeader
        title="제출 관리"
        description="제출 상태 조회 및 재오픈(관리자)"
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <FieldSelect
          label="평정 단위"
          value={unitId}
          onChange={setUnitId}
          options={[
            { value: "", label: "전체" },
            ...units.map((u) => ({ value: u.id, label: u.name })),
          ]}
        />
        <FieldSelect
          label="상태"
          value={status}
          onChange={setStatus}
          options={[
            { value: "", label: "전체" },
            { value: "submitted", label: "제출됨" },
            { value: "draft", label: "초안" },
          ]}
        />
        <FieldSelect
          label="유형"
          value={evaluationType}
          onChange={setEvaluationType}
          options={[
            { value: "", label: "전체" },
            { value: "first", label: "1차" },
            { value: "second", label: "2차" },
            { value: "peer", label: "다면" },
          ]}
        />
      </div>

      {loading ? (
        <StateBlock state="loading" />
      ) : rows.length === 0 ? (
        <StateBlock state="empty" message="제출 내역이 없습니다." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-left">
                <tr>
                  <th className="px-4 py-2 font-medium">피평정자</th>
                  <th className="px-4 py-2 font-medium">평정자</th>
                  <th className="px-4 py-2 font-medium">유형</th>
                  <th className="px-4 py-2 font-medium">단위</th>
                  <th className="px-4 py-2 font-medium">상태</th>
                  <th className="px-4 py-2 font-medium">제출일</th>
                  <th className="px-4 py-2 font-medium">작업</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.id} className="border-t border-slate-100">
                    <td className="px-4 py-2">
                      {s.revieweeName}
                      <span className="ml-1 text-slate-500">({s.employeeNo})</span>
                    </td>
                    <td className="px-4 py-2">{s.evaluatorName}</td>
                    <td className="px-4 py-2">
                      {TYPE_LABEL[s.evaluationType] ?? s.evaluationType}
                    </td>
                    <td className="px-4 py-2">{s.unitName}</td>
                    <td className="px-4 py-2">
                      <Badge
                        tone={s.status === "submitted" ? "submitted" : "draft"}
                      >
                        {s.status === "submitted" ? "제출" : "초안"}
                      </Badge>
                    </td>
                    <td className="px-4 py-2 text-slate-600">
                      {s.submittedAt
                        ? new Date(s.submittedAt).toLocaleString("ko-KR")
                        : "—"}
                    </td>
                    <td className="px-4 py-2">
                      {s.status === "submitted" && (
                        <Button
                          variant="secondary"
                          className="px-2 py-1 text-xs"
                          onClick={() => setReopenTarget(s)}
                        >
                          재오픈
                        </Button>
                      )}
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

      <Modal
        open={!!reopenTarget}
        title="제출 재오픈"
        confirmLabel="재오픈"
        onCancel={() => setReopenTarget(null)}
        onConfirm={reopen}
      >
        {reopenTarget && (
          <p>
            <strong>{reopenTarget.revieweeName}</strong>의{" "}
            {TYPE_LABEL[reopenTarget.evaluationType]} 제출을 초안으로 되돌립니다.
            집계 상태가 미완료로 변경됩니다.
          </p>
        )}
      </Modal>
    </div>
  );
}
