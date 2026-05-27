"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { StateBlock } from "@/components/StateBlock";
import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { apiFetch } from "@/lib/api/client";

type Item = {
  id: string;
  evaluationType: string;
  title: string;
  active: boolean;
  required: boolean;
  sortOrder: number;
};

const TABS = [
  { key: "first", label: "1차" },
  { key: "second", label: "2차" },
  { key: "peer", label: "다면" },
];

export default function CriteriaPage() {
  const toast = useToast();
  const [tab, setTab] = useState("first");
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");

  async function load() {
    setLoading(true);
    const res = await apiFetch<Item[]>(`/api/criteria-items?evaluationType=${tab}`);
    if (res.data) setItems(res.data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [tab]);

  async function add() {
    if (!title.trim()) return;
    const res = await apiFetch("/api/criteria-items", {
      method: "POST",
      body: JSON.stringify({
        evaluationType: tab,
        title: title.trim(),
        required: true,
        sortOrder: items.length + 1,
      }),
    });
    if (res.error) toast.error(res.error.message);
    else {
      toast.success("항목이 추가되었습니다.");
      setTitle("");
      load();
    }
  }

  async function deactivate(id: string) {
    const res = await apiFetch(`/api/criteria-items/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ active: false }),
    });
    if (res.error) toast.error(res.error.message);
    else {
      toast.success("비활성화되었습니다.");
      load();
    }
  }

  return (
    <div>
      <PageHeader title="평가 항목" description="유형별 평가 항목을 관리합니다." />

      <div className="mb-4 flex gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-lg px-4 py-2 text-sm ${
              tab === t.key
                ? "bg-[var(--color-secondary-container)] text-white"
                : "border"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mb-4 flex gap-2">
        <Input
          placeholder="새 항목 제목"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <Button onClick={add}>항목 추가</Button>
      </div>

      {loading ? (
        <StateBlock state="loading" />
      ) : items.length === 0 ? (
        <StateBlock state="empty" />
      ) : (
        <table className="w-full rounded-xl border text-sm">
          <thead className="bg-[var(--color-surface-container-low)]">
            <tr>
              <th className="p-3 text-left">제목</th>
              <th className="p-3">필수</th>
              <th className="p-3">상태</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id} className="border-t">
                <td className="p-3">{i.title}</td>
                <td className="p-3 text-center">{i.required ? "Y" : "N"}</td>
                <td className="p-3 text-center">
                  <Badge tone={i.active ? "confirmed" : "default"}>
                    {i.active ? "활성" : "비활성"}
                  </Badge>
                </td>
                <td className="p-3 text-right">
                  {i.active && (
                    <Button variant="ghost" onClick={() => deactivate(i.id)}>
                      비활성화
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
