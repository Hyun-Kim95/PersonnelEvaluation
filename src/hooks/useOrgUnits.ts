"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api/client";
import type { OrgUnitNode } from "@/lib/org-tree";

export function useOrgUnits() {
  const [units, setUnits] = useState<OrgUnitNode[]>([]);
  const [loading, setLoading] = useState(true);

  async function reload() {
    setLoading(true);
    const res = await apiFetch<OrgUnitNode[]>("/api/org-units?all=true");
    if (res.data) setUnits(res.data);
    setLoading(false);
  }

  useEffect(() => {
    reload();
  }, []);

  return { units, loading, reload };
}
