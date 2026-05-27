"use client";

import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { StateBlock } from "@/components/StateBlock";
import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api/client";
import { useOrgUnits } from "@/hooks/useOrgUnits";

type User = {
  id: string;
  name: string;
  email: string;
  employeeNo: string;
  orgUnitId: string;
  isActive: boolean;
  roles: string[];
};

const ROLES = [
  "SYSTEM_ADMIN",
  "ORG_MANAGER",
  "EVALUATOR_FIRST",
  "EVALUATOR_SECOND",
  "EVALUATOR_PEER",
];

const emptyForm = () => ({
  id: "",
  name: "",
  email: "",
  employeeNo: "",
  password: "demo1234",
  orgUnitId: "",
  isActive: true,
  roles: [] as string[],
});

export default function UsersPage() {
  const { units, loading: orgLoading } = useOrgUnits();
  const toast = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm());

  const load = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<User[]>(`/api/users?q=${encodeURIComponent(q)}&pageSize=100`);
    if (res.data) setUsers(res.data);
    setLoading(false);
  }, [q]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  function openCreate() {
    setForm({ ...emptyForm(), orgUnitId: units[0]?.id ?? "" });
    setModalOpen(true);
  }

  function openEdit(u: User) {
    setForm({
      id: u.id,
      name: u.name,
      email: u.email,
      employeeNo: u.employeeNo,
      password: "",
      orgUnitId: u.orgUnitId,
      isActive: u.isActive,
      roles: [...u.roles],
    });
    setModalOpen(true);
  }

  function toggleRole(role: string) {
    setForm((f) => ({
      ...f,
      roles: f.roles.includes(role)
        ? f.roles.filter((r) => r !== role)
        : [...f.roles, role],
    }));
  }

  async function save() {
    const isEdit = !!form.id;
    const res = isEdit
      ? await apiFetch(`/api/users/${form.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            name: form.name,
            orgUnitId: form.orgUnitId,
            isActive: form.isActive,
            roles: form.roles,
          }),
        })
      : await apiFetch("/api/users", {
          method: "POST",
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            employeeNo: form.employeeNo,
            password: form.password || "demo1234",
            orgUnitId: form.orgUnitId,
            roles: form.roles,
          }),
        });
    if (res.error) toast.error(res.error.message);
    else {
      toast.success(isEdit ? "저장되었습니다." : "사용자가 등록되었습니다.");
      setModalOpen(false);
      load();
    }
  }

  return (
    <div>
      <PageHeader
        title="사용자·역할"
        description="시스템 사용자와 역할을 관리합니다."
        actions={
          <>
            <Input
              placeholder="이름·사번·이메일 검색"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-48"
            />
            <Button onClick={openCreate}>사용자 등록</Button>
          </>
        }
      />

      {loading || orgLoading ? (
        <StateBlock state="loading" />
      ) : users.length === 0 ? (
        <StateBlock state="empty" action={<Button onClick={openCreate}>첫 사용자 등록</Button>} />
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--color-surface-container-low)]">
              <tr>
                <th className="p-3">사번</th>
                <th className="p-3">이름</th>
                <th className="p-3">이메일</th>
                <th className="p-3">역할</th>
                <th className="p-3">상태</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t dark:border-slate-700">
                  <td className="p-3">{u.employeeNo}</td>
                  <td className="p-3">{u.name}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3 text-xs">{u.roles.join(", ")}</td>
                  <td className="p-3">{u.isActive ? "활성" : "비활성"}</td>
                  <td className="p-3">
                    <Button variant="ghost" onClick={() => openEdit(u)}>
                      편집
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        title={form.id ? "사용자 편집" : "사용자 등록"}
        confirmLabel="저장"
        onCancel={() => setModalOpen(false)}
        onConfirm={save}
      >
        <div className="space-y-3">
          {!form.id && (
            <>
              <Input
                placeholder="이메일"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <Input
                placeholder="사번"
                value={form.employeeNo}
                onChange={(e) => setForm({ ...form, employeeNo: e.target.value })}
              />
              <Input
                placeholder="초기 비밀번호"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </>
          )}
          <Input
            placeholder="이름"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Select
            value={form.orgUnitId}
            onChange={(e) => setForm({ ...form, orgUnitId: e.target.value })}
          >
            <option value="">소속 부서</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </Select>
          {form.id && (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              활성 계정
            </label>
          )}
          <div>
            <p className="mb-2 text-sm font-medium">역할</p>
            <div className="flex flex-wrap gap-2">
              {ROLES.map((r) => (
                <label key={r} className="flex items-center gap-1 text-xs">
                  <input
                    type="checkbox"
                    checked={form.roles.includes(r)}
                    onChange={() => toggleRole(r)}
                  />
                  {r}
                </label>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
