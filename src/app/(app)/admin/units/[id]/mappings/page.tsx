"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { StateBlock } from "@/components/StateBlock";
import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/Button";
import { FieldSelect } from "@/components/ui/FieldSelect";
import { apiFetch } from "@/lib/api/client";

type UnitDetail = { id: string; name: string; status: string };
type Reviewee = {
  id: string;
  name: string;
  employeeNo: string;
  mappingsCount: number;
};
type UserRow = { id: string; name: string; employeeNo: string; roles: string[] };
type MappingRow = {
  revieweeId: string;
  firstEvaluatorId: string | null;
  secondEvaluatorId: string | null;
  peerEvaluatorIds: string[];
};

export default function MappingsPage() {
  const { id: unitId } = useParams<{ id: string }>();
  const toast = useToast();
  const [unit, setUnit] = useState<UnitDetail | null>(null);
  const [reviewees, setReviewees] = useState<Reviewee[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [rows, setRows] = useState<Record<string, MappingRow>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  const readOnly = unit?.status === "confirmed";

  const load = useCallback(async () => {
    setLoading(true);
    const [unitRes, revRes, usersRes] = await Promise.all([
      apiFetch<UnitDetail>(`/api/evaluation-units/${unitId}`),
      apiFetch<Reviewee[]>(
        `/api/evaluation-units/${unitId}/reviewees?pageSize=200`,
      ),
      apiFetch<UserRow[]>(`/api/users?pageSize=500`),
    ]);
    if (unitRes.data) setUnit(unitRes.data);
    const revs = revRes.data ?? [];
    setReviewees(revs);
    if (usersRes.data) setUsers(usersRes.data);

    const mapData: Record<string, MappingRow> = {};
    await Promise.all(
      revs.map(async (r) => {
        const m = await apiFetch<MappingRow>(`/api/reviewees/${r.id}/mappings`);
        mapData[r.id] = m.data ?? {
          revieweeId: r.id,
          firstEvaluatorId: null,
          secondEvaluatorId: null,
          peerEvaluatorIds: [],
        };
      }),
    );
    setRows(mapData);
    setLoading(false);
  }, [unitId]);

  useEffect(() => {
    load();
  }, [load]);

  const byRole = (role: string) =>
    users.filter((u) => u.roles.includes(role));

  function setRow(revieweeId: string, patch: Partial<MappingRow>) {
    setRows((prev) => ({
      ...prev,
      [revieweeId]: { ...prev[revieweeId], ...patch, revieweeId },
    }));
  }

  async function saveRow(revieweeId: string) {
    const row = rows[revieweeId];
    if (!row) return;
    setSavingId(revieweeId);
    const res = await apiFetch(`/api/reviewees/${revieweeId}/mappings`, {
      method: "PUT",
      body: JSON.stringify({
        firstEvaluatorId: row.firstEvaluatorId,
        secondEvaluatorId: row.secondEvaluatorId,
        peerEvaluatorIds: row.peerEvaluatorIds,
      }),
    });
    setSavingId(null);
    if (res.error) toast.error(res.error.message);
    else toast.success("매핑이 저장되었습니다.");
  }

  const userOptions = (list: UserRow[]) => [
    { value: "", label: "— 선택 —" },
    ...list.map((u) => ({
      value: u.id,
      label: `${u.name} (${u.employeeNo})`,
    })),
  ];

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "평정 단위", href: "/admin/units" },
          { label: unit?.name ?? "…", href: `/admin/units/${unitId}` },
          { label: "평정자 매핑" },
        ]}
      />
      <PageHeader
        title="평정자 매핑"
        description={
          readOnly
            ? "확정된 단위는 읽기 전용입니다."
            : "피평정자별 1차·2차·다면 평정자를 지정합니다."
        }
      />

      {loading ? (
        <StateBlock state="loading" />
      ) : reviewees.length === 0 ? (
        <StateBlock state="empty" message="피평정자가 없습니다." />
      ) : (
        <div className="space-y-4">
          {reviewees.map((r) => {
            const row = rows[r.id];
            if (!row) return null;
            return (
              <div
                key={r.id}
                className="rounded-lg border border-slate-200 p-4"
              >
                <h3 className="mb-3 font-medium">
                  {r.name}{" "}
                  <span className="text-sm font-normal text-slate-500">
                    ({r.employeeNo})
                  </span>
                </h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <FieldSelect
                    label="1차 평정"
                    disabled={readOnly}
                    value={row.firstEvaluatorId ?? ""}
                    onChange={(v) =>
                      setRow(r.id, { firstEvaluatorId: v || null })
                    }
                    options={userOptions(byRole("EVALUATOR_FIRST"))}
                  />
                  <FieldSelect
                    label="2차 평정"
                    disabled={readOnly}
                    value={row.secondEvaluatorId ?? ""}
                    onChange={(v) =>
                      setRow(r.id, { secondEvaluatorId: v || null })
                    }
                    options={userOptions(byRole("EVALUATOR_SECOND"))}
                  />
                  <FieldSelect
                    label="다면 (1명)"
                    disabled={readOnly}
                    value={row.peerEvaluatorIds[0] ?? ""}
                    onChange={(v) =>
                      setRow(r.id, {
                        peerEvaluatorIds: v ? [v] : [],
                      })
                    }
                    options={userOptions(byRole("EVALUATOR_PEER"))}
                  />
                </div>
                {!readOnly && (
                  <div className="mt-3">
                    <Button
                      className="px-2 py-1 text-xs"
                      disabled={savingId === r.id}
                      onClick={() => saveRow(r.id)}
                    >
                      {savingId === r.id ? "저장 중…" : "저장"}
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
