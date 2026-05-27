"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api/client";
import { useToast } from "@/components/ToastProvider";

type Criterion = {
  criteriaSnapshotItemId: string;
  title: string;
  required: boolean;
};

type Submission = {
  id: string;
  version: number;
  status: string;
  reviewee: { name: string; orgUnitName: string };
  criteria: Criterion[];
  lines: { criteriaSnapshotItemId: string; score: number }[];
  typeAverageRaw: number | null;
  typeScore: number | null;
};

export default function EvaluateFormPage() {
  const { submissionId } = useParams<{ submissionId: string }>();
  const router = useRouter();
  const toast = useToast();
  const [sub, setSub] = useState<Submission | null>(null);
  const [scores, setScores] = useState<Record<string, number>>({});

  useEffect(() => {
    apiFetch<Submission>(`/api/submissions/${submissionId}`).then((r) => {
      if (r.data) {
        setSub(r.data);
        const m: Record<string, number> = {};
        for (const l of r.data.lines) m[l.criteriaSnapshotItemId] = l.score;
        setScores(m);
      }
    });
  }, [submissionId]);

  async function save() {
    if (!sub) return;
    const lines = Object.entries(scores).map(([criteriaSnapshotItemId, score]) => ({
      criteriaSnapshotItemId,
      score,
    }));
    const res = await apiFetch(`/api/submissions/${submissionId}`, {
      method: "PUT",
      body: JSON.stringify({ version: sub.version, lines }),
    });
    if (res.error) {
      if (res.error.code === "VERSION_CONFLICT") {
        toast.error("다른 곳에서 수정되었습니다. 새로고침 후 다시 시도하세요.");
      } else {
        toast.error(res.error.message);
      }
      return;
    }
    const data = res.data as { version: number; typeAverageRaw: number; typeScore: number };
    setSub({
      ...sub,
      version: data.version,
      typeAverageRaw: data.typeAverageRaw,
      typeScore: data.typeScore,
    });
    toast.success("저장되었습니다.");
  }

  async function submit() {
    if (!sub) return;
    const lines = Object.entries(scores).map(([criteriaSnapshotItemId, score]) => ({
      criteriaSnapshotItemId,
      score,
    }));
    const saveRes = await apiFetch<{ version: number }>(`/api/submissions/${submissionId}`, {
      method: "PUT",
      body: JSON.stringify({ version: sub.version, lines }),
    });
    if (saveRes.error) {
      if (saveRes.error.code === "VERSION_CONFLICT") {
        toast.error("다른 곳에서 수정되었습니다. 새로고침 후 다시 시도하세요.");
      } else {
        toast.error(saveRes.error.message);
      }
      return;
    }
    const ver = saveRes.data!.version;
    const res = await apiFetch(`/api/submissions/${submissionId}/submit`, {
      method: "POST",
      body: JSON.stringify({ version: ver }),
    });
    if (res.error) {
      if (res.error.code === "VERSION_CONFLICT") {
        toast.error("버전이 맞지 않습니다. 새로고침 후 다시 제출하세요.");
      } else {
        toast.error(res.error.message);
      }
      return;
    }
    toast.success("제출되었습니다.");
    router.push("/evaluate");
  }

  if (!sub) return <p>로딩 중…</p>;

  return (
    <div className="max-w-2xl">
      <h1 className="mb-1 text-2xl font-bold">평가 입력</h1>
      <p className="mb-4 text-slate-600">
        {sub.reviewee.name} · {sub.reviewee.orgUnitName}
      </p>
      <div className="mb-6 space-y-4">
        {sub.criteria.map((c) => (
          <div key={c.criteriaSnapshotItemId}>
            <label className="mb-1 block text-sm font-medium">
              {c.title} {c.required && "*"}
            </label>
            <input
              type="number"
              min={1}
              max={5}
              value={scores[c.criteriaSnapshotItemId] ?? ""}
              onChange={(e) =>
                setScores((s) => ({
                  ...s,
                  [c.criteriaSnapshotItemId]: Number(e.target.value),
                }))
              }
              disabled={sub.status === "submitted"}
              className="w-24 rounded border px-3 py-2 dark:bg-slate-800"
            />
          </div>
        ))}
      </div>
      <div className="mb-6 rounded-lg bg-[var(--color-surface-container)] p-4">
        <p>유형 평균: {sub.typeAverageRaw?.toFixed(2) ?? "—"}</p>
        <p>유형 점수: {sub.typeScore?.toFixed(1) ?? "—"} / 100</p>
      </div>
      {sub.status !== "submitted" && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={save}
            className="rounded border px-4 py-2"
          >
            저장
          </button>
          <button
            type="button"
            onClick={submit}
            className="rounded bg-[var(--color-secondary-container)] px-4 py-2 text-white"
          >
            제출
          </button>
        </div>
      )}
    </div>
  );
}
