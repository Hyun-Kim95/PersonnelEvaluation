"use client";

import { useMemo, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { StateBlock } from "@/components/StateBlock";
import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api/client";
import { buildOrgTree, flattenOrgTree, type OrgUnitNode } from "@/lib/org-tree";
import { useOrgUnits } from "@/hooks/useOrgUnits";

export default function OrgPage() {
  const { units, loading, reload } = useOrgUnits();
  const toast = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [editName, setEditName] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);

  const tree = useMemo(() => buildOrgTree(units), [units]);
  const flat = useMemo(() => flattenOrgTree(tree), [tree]);
  const selected = units.find((u) => u.id === selectedId);

  async function addChild(parentId: string | null) {
    if (!newName.trim()) return;
    const res = await apiFetch("/api/org-units", {
      method: "POST",
      body: JSON.stringify({ name: newName.trim(), parentId }),
    });
    if (res.error) toast.error(res.error.message);
    else {
      toast.success("부서가 추가되었습니다.");
      setNewName("");
      reload();
    }
  }

  async function saveEdit() {
    if (!selectedId || !editName.trim()) return;
    const res = await apiFetch(`/api/org-units/${selectedId}`, {
      method: "PATCH",
      body: JSON.stringify({ name: editName.trim() }),
    });
    if (res.error) toast.error(res.error.message);
    else {
      toast.success("저장되었습니다.");
      reload();
    }
  }

  async function remove() {
    if (!selectedId) return;
    const res = await apiFetch(`/api/org-units/${selectedId}`, { method: "DELETE" });
    setDeleteOpen(false);
    if (res.error) toast.error(res.error.message);
    else {
      toast.success("삭제되었습니다.");
      setSelectedId(null);
      reload();
    }
  }

  if (loading) return <StateBlock state="loading" />;

  return (
    <div>
      <PageHeader
        title="부서·조직 관리"
        description="조직 트리를 관리합니다. 평정 확정 전까지 자유롭게 수정할 수 있습니다."
      />

      {flat.length === 0 ? (
        <StateBlock
          state="empty"
          message="등록된 부서가 없습니다."
          action={
            <div className="flex gap-2">
              <Input
                placeholder="본사"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <Button onClick={() => addChild(null)}>루트 부서 생성</Button>
            </div>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-[var(--color-outline)] p-4">
            <h2 className="mb-3 font-semibold">조직 트리</h2>
            <ul className="max-h-[480px] overflow-y-auto">
              {flat.map(({ unit, depth }) => (
                <li key={unit.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(unit.id);
                      setEditName(unit.name);
                    }}
                    className={`w-full rounded px-2 py-1.5 text-left text-sm hover:bg-[var(--color-surface-container-low)] ${
                      selectedId === unit.id ? "bg-[var(--color-surface-container)] font-medium" : ""
                    }`}
                    style={{ paddingLeft: `${depth * 16 + 8}px` }}
                  >
                    {unit.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[var(--color-outline)] p-4">
            <h2 className="mb-3 font-semibold">
              {selected ? selected.name : "부서 선택"}
            </h2>
            {selected ? (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">부서명</label>
                  <div className="flex gap-2">
                    <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
                    <Button onClick={saveEdit}>저장</Button>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">하위 부서 추가</label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="하위 부서명"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                    />
                    <Button variant="secondary" onClick={() => addChild(selected.id)}>
                      추가
                    </Button>
                  </div>
                </div>
                <Button variant="danger" onClick={() => setDeleteOpen(true)}>
                  삭제
                </Button>
              </div>
            ) : (
              <p className="text-sm text-slate-500">왼쪽에서 부서를 선택하세요.</p>
            )}
            <div className="mt-6 border-t pt-4">
              <label className="mb-1 block text-sm font-medium">최상위 부서 추가</label>
              <div className="flex gap-2">
                <Input
                  placeholder="부서명"
                  value={selected ? "" : newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
                <Button variant="secondary" onClick={() => addChild(null)}>
                  루트 추가
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Modal
        open={deleteOpen}
        title="부서 삭제"
        danger
        confirmLabel="삭제"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={remove}
      >
        「{selected?.name}」을(를) 삭제합니다. 하위 부서가 있으면 삭제할 수 없습니다.
      </Modal>
    </div>
  );
}
