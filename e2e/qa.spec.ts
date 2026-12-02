import { test, expect, type Page } from "@playwright/test";

async function signIn(page: Page) {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByTestId("demo-signin").first().click();
  await expect(page).toHaveURL(/\/app\/$/);
  await page.getByRole("button", { name: "Skip setup" }).click();
}
async function runSample(page: Page) {
  await page.goto("/app/new/");
  await page.getByRole("button", { name: "Load sample" }).click();
  await page.getByTestId("run").click();
  await expect(page.getByTestId("summary")).toBeVisible({ timeout: 60_000 });
}

test("print keeps unverified and edited labels, reviewer, date and counts", async ({ page }) => {
  await signIn(page);
  await runSample(page);
  const report = page.locator("#report");
  await report.getByRole("button", { name: "Edit and re-check" }).first().click();
  await report.getByRole("textbox").fill("Clients will save 99% of all time forever.");
  await report.getByRole("button", { name: "Save and re-check" }).click();
  const keep = report.getByRole("button", { name: "Keep, mark unverified", pressed: false });
  const flagged = await report.locator("li", { has: page.getByRole("button", { name: "Undo decision" }) }).count();
  expect(flagged).toBe(1);
  for (const li of await report.locator("li", { has: keep }).filter({ hasNot: page.getByRole("button", { name: "Undo decision" }) }).all()) await li.getByRole("button", { name: "Keep, mark unverified" }).click();
  await page.getByLabel("Reviewed by").fill("Dana Reviewer");
  await page.getByLabel(/I have reviewed this report/).check();
  await page.emulateMedia({ media: "print" });
  const edited = report.locator("li", { hasText: "99% of all time" });
  await expect(edited.getByText(/UNVERIFIED \((weak|unsupported)\)/)).toBeVisible();
  await expect(edited.getByText(/edited by reviewer/).filter({ visible: true })).toBeVisible();
  const head = page.getByTestId("print-header");
  await expect(head).toContainText("Reviewed and approved by Dana Reviewer");
  await expect(head).toContainText(/Printed \d{1,2} \w+ \d{4}/);
  await expect(head).toContainText(/marked unverified, \d+ removed/);
  await expect(page.getByRole("heading", { level: 1 })).toBeHidden();
});

test("shared link has no review controls", async ({ page }) => {
  const brief = { t: "Should we pilot a four-day week?", s: [["Note", "A pilot of the four-day week cut sick days by 12% in one team. Output stayed flat."]], h: ["Revenue will grow 900% in a week."] };
  await page.goto(`/share/#d=${Buffer.from(JSON.stringify(brief)).toString("base64url")}`);
  await expect(page.locator("#report")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("#report").getByText(/Not supported|Weak evidence/).first()).toBeVisible();
  for (const name of ["Keep, mark unverified", "Remove", "Edit and re-check"]) await expect(page.getByRole("button", { name })).toHaveCount(0);
});

test("cancelling a re-run keeps the saved report", async ({ page }) => {
  await signIn(page);
  await page.goto("/app/dossier/?id=seed2");
  await expect(page.locator("#report")).toBeVisible({ timeout: 30_000 });
  const before = await page.locator("#report h2").innerText();
  await page.getByTestId("run").click();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page.getByText("The previous report is unchanged.")).toBeVisible();
  await expect(page.locator("#report h2")).toHaveText(before);
  await expect(page.getByTestId("summary")).toBeVisible();
  await expect(page.getByRole("button", { name: "Download Markdown" })).toBeVisible();
});

test("damaged saved data is re-seeded; dossier breadcrumb and tab title name the dossier", async ({ page }) => {
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(e.message));
  await signIn(page);
  await page.evaluate(() => { localStorage.setItem("rt.dossiers.v1", "{}"); localStorage.setItem("rt.members.v1", "{}"); });
  await page.goto("/app/library/");
  await expect(page.getByTestId("library-list").getByRole("listitem")).toHaveCount(3, { timeout: 30_000 });
  await page.goto("/app/dossier/?id=seed1");
  const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(crumbs.getByRole("link", { name: "Library" })).toBeVisible();
  await expect(crumbs.locator('[aria-current="page"]')).toContainText(/Northfield/);
  await expect(page).toHaveTitle(/Library \/ .*Northfield/);
  expect(errs).toEqual([]);
});

test("Ctrl+Enter runs; new email joins as Admin; hidden rows are not bulk-deleted; 360px menu traps focus and signs out", async ({ page }) => {
  await page.goto("/signin/");
  await page.getByLabel("Work email").fill("Sam.Lee@acme.example");
  await page.getByRole("button", { name: "Sign in with email" }).click();
  await page.getByRole("button", { name: "Skip setup" }).click();
  await page.goto("/app/team/");
  await expect(page.getByRole("button", { name: "Invite member" })).toBeVisible();
  await expect(page.getByTestId("members")).toContainText("sam.lee@acme.example");
  await page.goto("/app/new/");
  await page.getByRole("button", { name: "Load sample" }).click();
  await page.keyboard.press("Control+Enter");
  await expect(page.getByTestId("summary")).toBeVisible({ timeout: 60_000 });
  await page.goto("/app/library/");
  await page.getByLabel("Select all shown").check();
  await page.locator("#lq").fill("zzzz-no-match");
  await expect(page.getByText(/hidden by filters, not affected/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Delete" })).toBeDisabled();
  await page.setViewportSize({ width: 360, height: 780 });
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  for (let i = 0; i < 16; i++) { await page.keyboard.press("Tab"); expect(await menu.evaluate((m) => m.contains(document.activeElement))).toBe(true); }
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await page.getByRole("button", { name: "Open menu" }).click();
  await menu.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("keeping an edited claim keeps the edit; an approved dossier still prints as approved after reload", async ({ page }) => {
  await signIn(page);
  await runSample(page);
  const report = page.locator("#report");
  await report.getByRole("button", { name: "Edit and re-check" }).first().click();
  await report.getByRole("textbox").fill("Clients will save 99% of all time forever.");
  await report.getByRole("button", { name: "Save and re-check" }).click();
  const edited = report.locator("li", { hasText: "99% of all time" });
  await edited.getByRole("button", { name: "Keep, mark unverified" }).click();
  await expect(edited.getByText("Decision: kept, marked unverified")).toBeVisible();
  const open = report.locator("li", { has: page.getByRole("button", { name: "Keep, mark unverified" }) }).filter({ hasNot: page.getByRole("button", { name: "Undo decision" }) });
  while (await open.count()) await open.first().getByRole("button", { name: "Keep, mark unverified" }).click();
  await page.getByLabel("Reviewed by").fill("Dana Reviewer");
  await page.getByLabel(/I have reviewed this report/).check();
  await page.getByRole("button", { name: "Download Markdown" }).click();
  await page.reload();
  await expect(edited).toBeVisible({ timeout: 30_000 });
  await expect(page.getByLabel(/I have reviewed this report/)).not.toBeChecked();
  await page.emulateMedia({ media: "print" });
  await expect(page.getByTestId("print-header")).toContainText("Reviewed and approved by Dana Reviewer");
  await expect(edited.getByText(/edited by reviewer/).filter({ visible: true })).toBeVisible();
  // changing a decision withdraws the approval
  await page.emulateMedia({ media: "screen" });
  await edited.getByRole("button", { name: "Undo decision" }).click();
  await page.emulateMedia({ media: "print" });
  await expect(page.getByTestId("print-header")).toContainText("Draft, not approved");
});
