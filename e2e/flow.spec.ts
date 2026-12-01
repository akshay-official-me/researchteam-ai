import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

test.beforeEach(async ({ page }) => { await page.goto("/"); await page.evaluate(() => localStorage.clear()); await page.reload(); });

test("onboarding: sample runs, four agents hand off, Critic flags the 80% claim", async ({ page }) => {
  await expect(page.getByRole("heading", { name: /Research your team can/ })).toBeVisible();
  await expect(page.getByText("No run yet")).toBeVisible();
  await page.getByRole("button", { name: "Run the sample dossier" }).click();
  const flow = page.getByRole("list", { name: "Agent handoffs" });
  await expect(flow.getByText("Planner")).toBeVisible();
  for (const n of ["Planner", "Researcher", "Writer", "Critic"]) await expect(flow.getByText(n, { exact: true })).toBeVisible();
  await expect(flow.getByText("Done")).toHaveCount(4);
  await expect(page.getByLabel(/Handoff from Planner to Researcher/)).toBeVisible();
  await page.getByText("2. Researcher: inputs and outputs").click();
  await expect(page.getByLabel("Input received text").nth(1)).toContainText("Q1:");
  await expect(page.getByRole("article")).toContainText("cut reporting time by 80%");
  await expect(page.getByText("✕ Not supported by sources").first()).toBeVisible();
  await expect(page.getByText(/flagged claim.* your decision/)).toBeVisible();
});

test("human review gate blocks export until flagged claims are decided, then exports Markdown", async ({ page }) => {
  await page.getByRole("button", { name: "Run the sample dossier" }).click();
  const dl = page.getByRole("button", { name: "Download Markdown" });
  await expect(dl).toBeDisabled();
  await page.getByRole("listitem").filter({ hasText: "cut reporting time by 80%" }).getByRole("button", { name: "Keep, mark unverified" }).click();
  // any other flagged claims are removed
  for (let n = 0; n < 5; n++) {
    const b = page.locator("li", { hasNotText: "cut reporting time by 80%" }).locator("button[aria-pressed=false]", { hasText: "Remove" });
    if ((await b.count()) === 0) break;
    await b.first().click();
  }
  await expect(dl).toBeDisabled(); // still needs name + approval
  await page.getByLabel("Reviewed by").fill("Dana Whitfield");
  await page.getByLabel(/I have reviewed this report/).check();
  await expect(dl).toBeEnabled();
  const [d] = await Promise.all([page.waitForEvent("download"), dl.click()]);
  expect(d.suggestedFilename()).toMatch(/\.md$/);
  const md = readFileSync(await d.path(), "utf8");
  expect(md).toContain("UNVERIFIED");
  expect(md).toContain("Dana Whitfield");
  expect(md).toMatch(/## Sources/);
});

test("editing a flagged claim re-checks it against the source", async ({ page }) => {
  await page.getByRole("button", { name: "Run the sample dossier" }).click();
  await page.getByRole("button", { name: "Edit and re-check" }).first().click();
  await page.getByLabel(/Edit claim/).fill("Reporting time on those clients fell from 11 hours to 7 hours per month, a 36% reduction.");
  await page.getByRole("button", { name: "Save and re-check" }).click();
  await expect(page.getByText("edited by reviewer")).toBeVisible();
  await expect(page.getByText("Decision: edited")).toBeVisible();
});

test("validation: empty brief shows errors and a bad file is rejected", async ({ page }) => {
  await page.getByRole("button", { name: "Run the research team" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Topic needs at least" })).toBeVisible();
  await expect(page.getByRole("alert").filter({ hasText: "Add at least one source" })).toBeVisible();
  await page.getByLabel("Upload source files").setInputFiles({ name: "evil.exe", mimeType: "application/octet-stream", buffer: Buffer.from("x") });
  await expect(page.getByText(/not supported/)).toBeVisible();
  await page.getByLabel("Source text").fill("tiny");
  await page.getByRole("button", { name: "Add pasted source" }).click();
  await expect(page.getByText(/at least 40 characters/).first()).toBeVisible();
});

test("user can add their own source and run with it; script tags render as text", async ({ page }) => {
  await page.getByLabel("Research topic or question").fill("Customer retention at <script>alert(1)</script> Acme");
  await page.getByLabel("Source title").fill("Acme churn notes <img src=x onerror=alert(1)>");
  await page.getByLabel("Source text").fill("Acme currently loses 4% of customers each quarter. Customers say onboarding is slow and support is a risk. We recommend a faster onboarding plan and a customer success hire.");
  await page.getByRole("button", { name: "Add pasted source" }).click();
  let dialog = false; page.on("dialog", () => { dialog = true; });
  await page.getByRole("button", { name: "Run the research team" }).click();
  await expect(page.getByRole("article")).toBeVisible();
  expect(dialog).toBe(false);
  await expect(page.locator("img[src='x']")).toHaveCount(0);
});

test("BYOK: key never persisted; live mode needs a key; failed provider call shows an error step", async ({ page }) => {
  await page.getByRole("button", { name: "Run the sample dossier" }).click().catch(() => {});
  await page.getByRole("radio", { name: /own key/i }).click();
  await expect(page.getByText(/never saved, logged or sent anywhere except/i)).toBeVisible();
  await expect(page.getByRole("button", { name: "Run the research team" })).toBeDisabled();
  await page.route("https://api.openai.com/**", (r) => r.fulfill({ status: 401, body: "bad key" }));
  await page.getByLabel("API key").fill("sk-test-SECRET-123");
  await page.getByRole("button", { name: "Run the research team" }).click();
  await expect(page.getByRole("alert").filter({ hasText: /401/ })).toBeVisible();
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));
  expect(stored).not.toContain("SECRET");
});

test("print layout hides controls and keeps the report", async ({ page }) => {
  await page.getByRole("button", { name: "Run the sample dossier" }).click();
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("article")).toBeVisible();
  await expect(page.getByLabel("Research topic or question")).toBeHidden();
});

test.describe("theme survives hydration", () => {
  const errs = (page: import("@playwright/test").Page) => { const e: string[] = []; page.on("console", (m) => { if (m.type() === "error") e.push(m.text()); }); page.on("pageerror", (x) => e.push(String(x))); return e; };
  test("saved dark choice persists after reload, no #418", async ({ page }) => {
    const e = errs(page);
    await page.goto("/"); await page.evaluate(() => localStorage.setItem("theme", "dark")); await page.reload();
    await page.waitForLoadState("networkidle");
    await expect(page.locator("html")).toHaveClass(/dark/);
    expect(e.filter((x) => /418|hydrat/i.test(x))).toEqual([]);
  });
  test("OS dark preference applies on load, no #418", async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: "dark" }); const page = await ctx.newPage(); const e = errs(page);
    await page.goto("/"); await page.waitForLoadState("networkidle");
    await expect(page.locator("html")).toHaveClass(/dark/);
    expect(e.filter((x) => /418|hydrat/i.test(x))).toEqual([]);
    await ctx.close();
  });
});
