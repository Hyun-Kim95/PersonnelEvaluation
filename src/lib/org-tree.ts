export type OrgUnitNode = {
  id: string;
  name: string;
  parentId: string | null;
  sortOrder: number;
  children?: OrgUnitNode[];
};

export function buildOrgTree(units: OrgUnitNode[]): OrgUnitNode[] {
  const map = new Map<string, OrgUnitNode>();
  for (const u of units) {
    map.set(u.id, { ...u, children: [] });
  }
  const roots: OrgUnitNode[] = [];
  for (const u of map.values()) {
    if (u.parentId && map.has(u.parentId)) {
      map.get(u.parentId)!.children!.push(u);
    } else {
      roots.push(u);
    }
  }
  const sort = (nodes: OrgUnitNode[]) => {
    nodes.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
    nodes.forEach((n) => n.children && sort(n.children));
  };
  sort(roots);
  return roots;
}

export function flattenOrgTree(
  nodes: OrgUnitNode[],
  depth = 0,
): { unit: OrgUnitNode; depth: number }[] {
  const out: { unit: OrgUnitNode; depth: number }[] = [];
  for (const n of nodes) {
    out.push({ unit: n, depth });
    if (n.children?.length) out.push(...flattenOrgTree(n.children, depth + 1));
  }
  return out;
}
