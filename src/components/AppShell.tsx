"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";

type NavItem = { href: string; label: string; match?: (path: string) => boolean };

type NavSection = { title?: string; items: NavItem[] };

function isActive(pathname: string, item: NavItem) {
  if (item.match) return item.match(pathname);
  return pathname === item.href || pathname.startsWith(item.href + "/");
}

const ADMIN_SECTIONS: NavSection[] = [
  {
    items: [{ href: "/", label: "대시보드" }],
  },
  {
    title: "기초 설정",
    items: [
      { href: "/admin/org", label: "부서·조직 관리" },
      { href: "/admin/users", label: "사용자·역할" },
      { href: "/admin/criteria", label: "평가 항목" },
    ],
  },
  {
    title: "평정 운영",
    items: [
      { href: "/admin/years", label: "평정 연도·기간" },
      {
        href: "/admin/units",
        label: "평정 단위",
        match: (p) => p.startsWith("/admin/units"),
      },
    ],
  },
  {
    title: "평가·결과",
    items: [
      { href: "/admin/submissions", label: "제출 관리" },
      {
        href: "/results",
        label: "결과·순위",
        match: (p) => p === "/results" || p.startsWith("/results/"),
      },
    ],
  },
];

const EVAL_SECTIONS: NavSection[] = [
  { items: [{ href: "/", label: "대시보드" }] },
  { items: [{ href: "/evaluate", label: "내 평가 대상" }] },
];

const MGR_SECTIONS: NavSection[] = [
  { items: [{ href: "/", label: "대시보드" }] },
  {
    title: "평가·결과",
    items: [
      {
        href: "/results",
        label: "결과·순위",
        match: (p) => p.startsWith("/results"),
      },
    ],
  },
];

export function AppShell({
  children,
  userName,
  roles,
}: {
  children: React.ReactNode;
  userName: string;
  roles: string[];
}) {
  const pathname = usePathname();
  const router = useRouter();

  const sections = roles.includes("SYSTEM_ADMIN")
    ? ADMIN_SECTIONS
    : roles.includes("ORG_MANAGER")
      ? MGR_SECTIONS
      : EVAL_SECTIONS;

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-56 shrink-0 flex-col border-r border-[var(--color-outline)] bg-[var(--color-primary)] text-white dark:bg-slate-900">
        <div className="border-b border-white/10 p-4 font-semibold">인사평정</div>
        <nav className="flex-1 overflow-y-auto p-2">
          {sections.map((section, si) => (
            <div key={si} className={si > 0 ? "mt-4" : ""}>
              {section.title && (
                <p className="mb-1 px-3 text-xs font-medium uppercase tracking-wide text-white/50">
                  {section.title}
                </p>
              )}
              <div className="flex flex-col gap-0.5">
                {section.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-lg px-3 py-2 text-sm ${
                      isActive(pathname, item)
                        ? "bg-[var(--color-secondary-container)]"
                        : "hover:bg-white/10"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[var(--color-outline)] bg-white px-6 py-3 dark:bg-slate-900">
          <span className="text-sm text-slate-600 dark:text-slate-300">{userName}</span>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              type="button"
              onClick={logout}
              className="text-sm text-slate-600 hover:underline dark:text-slate-300"
            >
              로그아웃
            </button>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
