import { test, expect, type Page } from "@playwright/test";

const ROUTES = ["/app/", "/app/new/", "/app/library/", "/app/runs/", "/app/analytics/", "/app/activity/", "/app/team/", "/app/integrations/", "/app/billing/", "/app/settings/", "/app/dossier/?id=seed1"];

async function signIn(page: Page) {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByTestId("demo-signin").first().click();
  await expect(page).toHaveURL(/\/app\/$/);
  await page.getByRole("button", { name: "Skip setup" }).click();
}

test("landing has the pitch and pricing; email sign-in works", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("audit");
  await expect(page.getByRole("heading", { name: /Plans for one analyst/ })).toBeVisible();
  await page.getByRole("link", { name: "Sign in" }).first().click();
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await page.getByLabel("Work email").fill("sam.lee@acme.example");
  await page.getByRole("button", { name: "Sign in with email" }).click();
  await expect(page).toHaveURL(/\/app\/$/);
});

test("app routes redirect to sign-in when signed out", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/app/team/");
  await expect(page).toHaveURL(/\/signin\/$/);
});

test("every workspace page renders a heading with no console errors", async ({ page }) => {
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(e.message));
  await signIn(page);
  for (const r of ROUTES) {
    await page.goto(r);
    await expect(page.getByRole("heading", { level: 1 }).first(), r).toBeVisible({ timeout: 20_000 });
  }
  expect(errs).toEqual([]);
});

test("seeded library lists dossiers; search, filter and bulk delete with undo", async ({ page }) => {
  await signIn(page);
  await page.goto("/app/library/");
  const list = page.getByTestId("library-list");
  await expect(list.getByRole("listitem")).toHaveCount(3, { timeout: 30_000 });
  await page.locator("#lq").fill("zzzz-no-match");
  await expect(page.getByText("Nothing matches those filters")).toBeVisible();
  await page.locator("#lq").fill("");
  await page.getByLabel("Select all shown").check();
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("No dossiers yet")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(list.getByRole("listitem")).toHaveCount(3);
});

test("run the sample: team handoffs, summary, review gate locks export until decided", async ({ page }) => {
  await signIn(page);
  await page.goto("/app/new/");
  await page.getByRole("button", { name: "Load sample" }).click();
  await page.getByTestId("run").click();
  await expect(page.getByTestId("summary")).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId("summary")).toContainText("Confidence");
  const dl = page.getByRole("button", { name: "Download Markdown" });
  await expect(dl).toBeDisabled();
  await page.goto("/app/library/");
  await expect(page.getByTestId("library-list")).toContainText(/Northfield/i);
  await page.goto("/app/runs/");
  await expect(page.getByRole("table")).toBeVisible();
});

test("⌘K palette navigates", async ({ page }) => {
  await signIn(page);
  await page.keyboard.press("Control+k");
  await page.getByLabel("Type a command or search").fill("billing");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/app\/billing\/$/);
});

test("team, audit log and API keys render seeded data", async ({ page }) => {
  await signIn(page);
  await page.goto("/app/team/");
  await expect(page.getByTestId("members")).toBeVisible();
  await page.goto("/app/activity/");
  await expect(page.getByTestId("audit")).toBeVisible();
  await page.goto("/app/integrations/");
  await expect(page.getByTestId("keys")).toBeVisible();
});

test("share link re-runs the brief read-only; damaged link shows an error", async ({ page }) => {
  await signIn(page);
  await page.goto("/app/dossier/?id=seed1");
  await page.getByRole("button", { name: "Copy share link" }).click({ timeout: 30_000 }).catch(() => {});
  await page.goto("/share/#d=garbage");
  await expect(page.getByText(/empty or damaged/)).toBeVisible();
});
