import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
const axeSrc = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

async function audit(page: Page, label: string) {
  await page.waitForTimeout(600);
  await page.evaluate(axeSrc);
  const res = await page.evaluate(async () => {
    // @ts-expect-error axe injected
    const r = await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "best-practice"] });
    return r.violations.map((v: { id: string; nodes: { target: unknown[] }[] }) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`);
  });
  expect(res, `axe ${label}`).toEqual([]);
  const small = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("button,select,input:not([type=hidden]),a[href],summary,textarea")]
    .filter((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && cs.visibility !== "hidden" && !e.closest(".sr-only") && cs.position !== "absolute" && (r.height < 43.5 || (r.width < 43.5 && e.tagName !== "SUMMARY")) && !(e as HTMLInputElement).type?.match(/checkbox|radio/); })
    .map((e) => `${e.tagName}${e.id ? "#" + e.id : ""} "${(e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 30)}" ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`));
  expect(small, `touch targets ${label}`).toEqual([]);
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  expect(sideways, `horizontal scroll ${label}`).toBe(false);
}

for (const scheme of ["light", "dark"] as const)
  for (const width of [360, 1280]) {
    test(`axe + 44px targets: ${scheme} ${width}px`, async ({ page, browserName }) => {
      test.setTimeout(120_000);
      test.skip(browserName !== "chromium", "axe-core is audited in Chromium only");
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      await audit(page, "empty+onboarding");
      await page.getByRole("button", { name: "Run the sample dossier" }).click();
      await expect(page.getByRole("article")).toBeVisible();
      await page.getByText("4. Critic: inputs and outputs").click();
      await page.getByText("Critic's reasoning").first().click();
      await audit(page, "run+report");
      await page.getByRole("button", { name: "Edit and re-check" }).first().click();
      await audit(page, "editing");
      await page.getByRole("radio", { name: /own key/i }).click();
      await audit(page, "byok");
    });
  }
