import { test, expect } from "@playwright/test";
import {
  login,
  logout,
  expectPageHeading,
  ensure2025UnitConfirmed,
  ensure2025PeriodOpen,
  USERS,
} from "./helpers";

/**
 * implementation-status.md AC-01~05 화면 spot-check.
 * 전제: `npm run db:seed` 완료, PostgreSQL 기동.
 */
test.describe.configure({ mode: "serial" });

test.describe("AC spot-check (admin → eval1 → admin)", () => {
  test.beforeAll(async ({ request }) => {
    await ensure2025PeriodOpen(request);
    await ensure2025UnitConfirmed(request);
  });
  test("AC-01 부서·사용자 마스터 화면", async ({ page }) => {
    await login(page, USERS.admin.email);

    await page.locator("aside").getByRole("link", { name: "부서·조직 관리", exact: true }).click();
    await expectPageHeading(page, "부서·조직 관리");
    await expect(page.getByText("본사")).toBeVisible();

    await page.locator("aside").getByRole("link", { name: "사용자·역할", exact: true }).click();
    await expectPageHeading(page, "사용자·역할");
    await expect(page.getByText("시스템관리자")).toBeVisible();

    await logout(page);
  });

  test("AC-02 항목·연도 화면", async ({ page }) => {
    await login(page, USERS.admin.email);

    await page.locator("aside").getByRole("link", { name: "평가 항목", exact: true }).click();
    await expectPageHeading(page, "평가 항목");
    await expect(page.getByText("1차-업무성과")).toBeVisible();

    await page.locator("aside").getByRole("link", { name: "평정 연도·기간", exact: true }).click();
    await expectPageHeading(page, "평정 연도·기간");
    await expect(page.getByText("2025년")).toBeVisible();

    await logout(page);
  });

  test("AC-03 단위 확정·매핑·상세", async ({ page }) => {
    page.on("dialog", (dialog) => dialog.accept());

    await login(page, USERS.admin.email);
    await page.locator("aside").getByRole("link", { name: "평정 단위", exact: true }).click();
    await expectPageHeading(page, "평정 단위");

    const unitLink = page.getByRole("link", { name: /2025 전사 정기평정/ });
    await expect(unitLink).toBeVisible();

    const confirmBtn = page.getByRole("button", { name: "확정" }).first();
    if (await confirmBtn.isVisible()) {
      await confirmBtn.click();
      await expect(page.getByText("확정", { exact: true }).first()).toBeVisible({
        timeout: 15_000,
      });
    }

    await unitLink.click();
    await expect(page.getByText("피평정자 목록")).toBeVisible();
    await expect(page.getByRole("cell", { name: "피평정자1", exact: true })).toBeVisible();

    await page.getByRole("button", { name: /평정자 매핑|매핑 보기/ }).click();
    await expectPageHeading(page, "평정자 매핑");
    await expect(page.getByText("1차 평정").first()).toBeVisible();

    await logout(page);
  });

  test("AC-04 eval1 평가 제출", async ({ page }) => {
    test.setTimeout(90_000);
    await login(page, USERS.eval1.email);
    await page.locator("aside").getByRole("link", { name: "내 평가 대상", exact: true }).click();
    await expectPageHeading(page, "내 평가 대상");

    await expect(page.getByRole("link", { name: "입력" }).first()).toBeVisible({
      timeout: 20_000,
    });

    const inputLink = page.getByRole("link", { name: "입력" }).first();
    await inputLink.click();

    await expectPageHeading(page, "평가 입력");
    await expect(page.getByText("1차-업무성과")).toBeVisible();

    const submissionId = page.url().split("/evaluate/")[1]?.split("?")[0];
    expect(submissionId).toBeTruthy();

    const subRes = await page.request.get(`/api/submissions/${submissionId}`);
    expect(subRes.ok()).toBeTruthy();
    const subJson = await subRes.json();
    const lines = subJson.data.criteria.map(
      (c: { criteriaSnapshotItemId: string }) => ({
        criteriaSnapshotItemId: c.criteriaSnapshotItemId,
        score: 4,
      }),
    );

    const putRes = await page.request.put(`/api/submissions/${submissionId}`, {
      data: { version: subJson.data.version, lines },
    });
    if (!putRes.ok()) {
      const errBody = await putRes.json();
      throw new Error(`PUT failed: ${JSON.stringify(errBody)}`);
    }
    const putJson = await putRes.json();

    const submitRes = await page.request.post(
      `/api/submissions/${submissionId}/submit`,
      { data: { version: putJson.data.version } },
    );
    expect(submitRes.ok()).toBeTruthy();

    await page.goto("/evaluate");
    await expectPageHeading(page, "내 평가 대상");
    await expect(page.getByText("제출완료").first()).toBeVisible({ timeout: 10_000 });

    await logout(page);
  });

  test("AC-05 집계·결과·제출 관리", async ({ page }) => {
    await login(page, USERS.admin.email);

    await page.locator("aside").getByRole("link", { name: "결과·순위", exact: true }).click();
    await expectPageHeading(page, "인사평정 결과");

    await page.getByRole("button", { name: "집계 실행" }).click();
    await expect(
      page.getByText("집계가 완료되었습니다").or(page.locator("table tbody tr").first()),
    ).toBeVisible({ timeout: 15_000 });

    await page.getByRole("link", { name: "연도 비교" }).click();
    await expectPageHeading(page, "연도 횡비교");
    await expect(page.getByLabel("2024년")).toBeVisible();
    await expect(page.getByLabel("2025년")).toBeVisible();

    await page.locator("aside").getByRole("link", { name: "제출 관리", exact: true }).click();
    await expectPageHeading(page, "제출 관리");
    await expect(page.locator("table tbody tr").first()).toBeVisible({ timeout: 15_000 });

    const subsRes = await page.request.get(
      "/api/admin/submissions?status=submitted&pageSize=5",
    );
    expect(subsRes.ok()).toBeTruthy();
    const subsJson = await subsRes.json();
    expect(subsJson.meta?.total ?? 0).toBeGreaterThan(0);

    await logout(page);
  });
});
