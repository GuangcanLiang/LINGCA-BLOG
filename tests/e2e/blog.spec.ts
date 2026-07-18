import { expect, test } from "@playwright/test";

test("reads an article from the home page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "工程手记" })).toBeVisible();
  await page.getByRole("link", { name: "为什么博客第一版就使用 Next.js standalone" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("standalone");
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
});

test("filters posts and exposes empty state", async ({ page }) => {
  await page.goto("/posts");
  const search = page.getByRole("searchbox", { name: "搜索文章" });
  await search.fill("CI/CD");
  await expect(page.getByRole("heading", { name: "一条 CI 流水线究竟应该阻止什么" })).toBeVisible();
  await expect(page.locator("article")).toHaveCount(1);
  await search.fill("no-such-article");
  await expect(page.getByText("没有找到匹配的文章。")).toBeVisible();
});

test("health endpoints distinguish liveness and readiness", async ({ request }) => {
  expect((await request.get("/api/health/live")).ok()).toBe(true);
  expect((await request.get("/api/health/ready")).ok()).toBe(true);
});

test("mobile navigation reaches the archive", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile-only navigation");
  await page.goto("/");
  await page.getByRole("button", { name: "打开导航菜单" }).click();
  await page.getByRole("link", { name: "归档", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "归档" })).toBeVisible();
});
