"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageHeader } from "@/components/PageHeader";
import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api/client";

type YearData = {
  year: number;
  weights: { first: number; second: number; peer: number };
  minAverage: number;
  requiredTypes: string[];
  gradeBands: { grade: string; minScore: number }[];
  period: { startAt: string; endAt: string; isClosed: boolean } | null;
};

export default function YearPage() {
  const params = useParams();
  const year = Number(params.year);
  const toast = useToast();
  const [form, setForm] = useState<YearData | null>(null);
  const [closeOpen, setCloseOpen] = useState(false);

  useEffect(() => {
    apiFetch<YearData>(`/api/evaluation-years/${year}`).then((r) => {
      if (r.data) setForm(r.data);
    });
  }, [year]);

  async function save() {
    if (!form) return;
    const res = await apiFetch(`/api/evaluation-years/${year}`, {
      method: "PUT",
      body: JSON.stringify({
        weights: form.weights,
        minAverage: form.minAverage,
        requiredTypes: form.requiredTypes,
        gradeBands: form.gradeBands,
        period: form.period
          ? {
              startAt: form.period.startAt,
              endAt: form.period.endAt,
            }
          : undefined,
      }),
    });
    if (res.error) toast.error(res.error.message);
    else toast.success("저장되었습니다.");
  }

  async function closePeriod() {
    const res = await apiFetch(`/api/evaluation-years/${year}/period/close`, {
      method: "POST",
      body: JSON.stringify({}),
    });
    setCloseOpen(false);
    if (res.error) toast.error(res.error.message);
    else {
      toast.success("평가 기간이 마감되었습니다.");
      const refreshed = await apiFetch<YearData>(`/api/evaluation-years/${year}`);
      if (refreshed.data) setForm(refreshed.data);
    }
  }

  if (!form) return <p className="text-sm text-slate-500">로딩 중…</p>;

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "평정 연도", href: "/admin/years" },
          { label: `${year}년` },
        ]}
      />
      <PageHeader
        title={`평정 연도 ${year}`}
        description={form.period?.isClosed ? "마감된 연도입니다." : "설정 변경 후 저장하세요."}
        actions={
          <>
            <Button variant="secondary" onClick={() => setCloseOpen(true)}>
              기간 마감
            </Button>
            <Button onClick={save}>저장</Button>
          </>
        }
      />

      <div className="grid max-w-2xl gap-6">
        <section className="rounded-xl border p-4">
          <h2 className="mb-3 font-semibold">가중치 (합 1.0)</h2>
          <div className="grid grid-cols-3 gap-3">
            {(["first", "second", "peer"] as const).map((k, label) => (
              <div key={k}>
                <label className="text-xs text-slate-500">
                  {k === "first" ? "1차" : k === "second" ? "2차" : "다면"}
                </label>
                <Input
                  type="number"
                  step="0.1"
                  value={form.weights[k]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      weights: { ...form.weights, [k]: Number(e.target.value) },
                    })
                  }
                />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border p-4">
          <h2 className="mb-3 font-semibold">제출 기준</h2>
          <label className="text-sm">유형 최소 평균 (minAverage)</label>
          <Input
            type="number"
            step="0.1"
            value={form.minAverage}
            onChange={(e) => setForm({ ...form, minAverage: Number(e.target.value) })}
          />
        </section>

        <section className="rounded-xl border p-4">
          <h2 className="mb-3 font-semibold">평가 기간</h2>
          <div className="grid gap-2">
            <Input
              type="datetime-local"
              value={form.period?.startAt?.slice(0, 16) ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  period: {
                    ...form.period!,
                    startAt: new Date(e.target.value).toISOString(),
                    endAt: form.period!.endAt,
                    isClosed: form.period!.isClosed,
                  },
                })
              }
            />
            <Input
              type="datetime-local"
              value={form.period?.endAt?.slice(0, 16) ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  period: {
                    ...form.period!,
                    startAt: form.period!.startAt,
                    endAt: new Date(e.target.value).toISOString(),
                    isClosed: form.period!.isClosed,
                  },
                })
              }
            />
          </div>
        </section>
      </div>

      <Modal
        open={closeOpen}
        title="평가 기간 마감"
        danger
        confirmLabel="마감"
        onCancel={() => setCloseOpen(false)}
        onConfirm={closePeriod}
      >
        마감 후에는 제출·수정이 제한됩니다. 계속하시겠습니까?
      </Modal>
    </div>
  );
}
