import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";

export const DEMO_PASSWORD = "demo1234";

export const USERS = {
  admin: { email: "admin@demo.local", name: "시스템관리자" },
  eval1: { email: "eval1@demo.local", name: "이1차" },
  mgr1: { email: "mgr1@demo.local", name: "김부장" },
} as const;

export async function login(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("이메일").fill(email);
  await page.getByLabel("비밀번호").fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: "로그인" }).click();
  await expect(page).not.toHaveURL(/\/login/);
}

export async function logout(page: Page) {
  await page.getByRole("button", { name: "로그아웃" }).click();
  await expect(page).toHaveURL(/\/login/);
}

export async function expectPageHeading(page: Page, heading: string | RegExp) {
  await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
}

/** 시드 2025 단위가 draft면 API로 확정(제출·배정 시드). */
export async function ensure2025UnitConfirmed(
  request: import("@playwright/test").APIRequestContext,
) {
  const login = await request.post("/api/auth/login", {
    data: { email: USERS.admin.email, password: DEMO_PASSWORD },
  });
  expect(login.ok()).toBeTruthy();

  const unitsRes = await request.get("/api/evaluation-units?year=2025");
  expect(unitsRes.ok()).toBeTruthy();
  const units = (await unitsRes.json()).data as { id: string; status: string }[];
  const unit = units[0];
  if (!unit) throw new Error("2025 평정 단위가 없습니다. npm run db:seed 를 실행하세요.");

  if (unit.status === "draft") {
    const confirm = await request.post(`/api/evaluation-units/${unit.id}/confirm`);
    expect(confirm.ok()).toBeTruthy();
  }
}

/** 시드 기간(2025-12-31)이 지났을 때 E2E용으로 기간을 현재 시각 기준으로 연다. */
export async function ensure2025PeriodOpen(
  request: import("@playwright/test").APIRequestContext,
) {
  const login = await request.post("/api/auth/login", {
    data: { email: USERS.admin.email, password: DEMO_PASSWORD },
  });
  expect(login.ok()).toBeTruthy();

  const now = new Date();
  const start = new Date(now.getTime() - 86400000);
  const end = new Date(now.getTime() + 86400000 * 365);

  const put = await request.put("/api/evaluation-years/2025", {
    data: {
      weights: { first: 0.4, second: 0.4, peer: 0.2 },
      minAverage: 3,
      requiredTypes: ["first", "second", "peer"],
      period: {
        startAt: start.toISOString(),
        endAt: end.toISOString(),
      },
    },
  });
  expect(put.ok()).toBeTruthy();
}
