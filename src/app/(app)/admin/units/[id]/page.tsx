"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { StateBlock } from "@/components/StateBlock";
import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { apiFetch } from "@/lib/api/client";

type UnitDetail = {
  id: string;
  year: number;
  name: string;
  status: string;
  confirmedAt: string | null;
  period: { endAt: string; isClosed: boolean; status: string } | null;
};

type Reviewee = {
  id: string;
  name: string;
  employeeNo: string;
  orgUnitName: string;
  mappingsCount: number;
};

type UserOption = { id: string; name: string; employeeNo: string };

export default function UnitDetailPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const [unit, setUnit] = useState<UnitDetail | null>(null);
  const [reviewees, setReviewees] = useState<Reviewee[]>([]);
  const [loading, setLoading] = useState(true);
  const [userQ, setUserQ] = useState("");
  const [userResults, setUserResults] = useState<UserOption[]>([]);
  const [searching, setSearching] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [unitRes, revRes] = await Promise.all([
      apiFetch<UnitDetail>(`/api/evaluation-units/${id}`),
      apiFetch<Reviewee[]>(
        `/api/evaluation-units/${id}/reviewees?pageSize=100`,
      ),
    ]);
    if (unitRes.data) setUnit(unitRes.data);
    if (revRes.data) setReviewees(revRes.data);
    if (unitRes.error) toast.error(unitRes.error.message);
    setLoading(false);
  }, [id, toast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!userQ.trim() || unit?.status !== "draft") {
      setUserResults([]);
      return;
    }
    const t = setTimeout(async () => {
      setSearching(true);
      const res = await apiFetch<UserOption[]>(
        `/api/users?q=${encodeURIComponent(userQ)}&pageSize=10`,
      );
      setUserResults(res.data ?? []);
      setSearching(false);
    }, 300);
    return () => clearTimeout(t);
  }, [userQ, unit?.status]);

  async function addReviewee(userId: string) {
    const res = await apiFetch(`/api/evaluation-units/${id}/reviewees`, {
      method: "POST",
      body: JSON.stringify({ userId }),
    });
    if (res.error) toast.error(res.error.message);
    else {
      toast.success("피평정자가 추가되었습니다.");
      setUserQ("");
      setUserResults([]);
      load();
    }
  }

  const isDraft = unit?.status === "draft";

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "평정 단위", href: "/admin/units" },
          { label: unit?.name ?? "…" },
        ]}
      />
      <PageHeader
        title={unit?.name ?? "평정 단위"}
        description={
          unit
            ? `${unit.year}년 · ${unit.status === "confirmed" ? "확정" : "초안"}`
            : ""
        }
        actions={
          isDraft ? (
            <Link href={`/admin/units/${id}/mappings`}>
              <Button variant="secondary">평정자 매핑</Button>
            </Link>
          ) : (
            <Link href={`/admin/units/${id}/mappings`}>
              <Button variant="secondary">매핑 보기</Button>
            </Link>
          )
        }
      />

      {loading ? (
        <StateBlock state="loading" />
      ) : !unit ? (
        <StateBlock state="error" message="단위를 찾을 수 없습니다." />
      ) : (
        <>
          <div className="mb-4 flex items-center gap-2">
            <Badge tone={unit.status === "confirmed" ? "confirmed" : "draft"}>
              {unit.status === "confirmed" ? "확정" : "초안"}
            </Badge>
            {unit.period?.isClosed && (
              <span className="text-sm text-amber-700">기간 마감됨</span>
            )}
          </div>

          {isDraft && (
            <div className="mb-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h3 className="mb-2 text-sm font-medium">피평정자 추가</h3>
              <Input
                value={userQ}
                onChange={(e) => setUserQ(e.target.value)}
                placeholder="사용자 검색 (이름·사번)"
              />
              {searching && (
                <p className="mt-2 text-sm text-slate-500">검색 중…</p>
              )}
              {userResults.length > 0 && (
                <ul className="mt-2 divide-y rounded border border-slate-200 bg-white">
                  {userResults.map((u) => (
                    <li
                      key={u.id}
                      className="flex items-center justify-between px-3 py-2 text-sm"
                    >
                      <span>
                        {u.name} ({u.employeeNo})
                      </span>
                      <Button className="px-2 py-1 text-xs" onClick={() => addReviewee(u.id)}>
                        추가
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <h3 className="mb-2 text-sm font-medium">피평정자 목록</h3>
          {reviewees.length === 0 ? (
            <StateBlock state="empty" message="등록된 피평정자가 없습니다." />
          ) : (
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-left">
                  <tr>
                    <th className="px-4 py-2 font-medium">이름</th>
                    <th className="px-4 py-2 font-medium">사번</th>
                    <th className="px-4 py-2 font-medium">부서</th>
                    <th className="px-4 py-2 font-medium">매핑</th>
                  </tr>
                </thead>
                <tbody>
                  {reviewees.map((r) => (
                    <tr key={r.id} className="border-t border-slate-100">
                      <td className="px-4 py-2">{r.name}</td>
                      <td className="px-4 py-2">{r.employeeNo}</td>
                      <td className="px-4 py-2">{r.orgUnitName}</td>
                      <td className="px-4 py-2">
                        {r.mappingsCount > 0 ? (
                          <Badge tone="confirmed">{r.mappingsCount}건</Badge>
                        ) : (
                          <Badge tone="draft">미매핑</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
