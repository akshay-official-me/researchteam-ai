import { describe, expect, it } from "vitest";
import { runPipeline } from "@/lib/pipeline";
import { SAMPLE_BRIEF } from "@/lib/samples";
import { verifyClaim } from "@/lib/heuristic";
import { exportMarkdown, safeFileName } from "@/lib/exporter";
import { pendingClaims, type Decisions } from "@/lib/review";
import { validateBrief, makeSource, checkFile, parseHypotheses } from "@/lib/sources";

describe("demo pipeline on the sample brief", () => {
  it("runs four agents in order with visible inputs/outputs", async () => {
    const r = await runPipeline(SAMPLE_BRIEF, { engine: "demo" });
    expect(r.steps.map((s) => s.agent)).toEqual(["planner", "researcher", "writer", "critic"]);
    for (const s of r.steps) { expect(s.status).toBe("done"); expect(s.output.length).toBeGreaterThan(10); }
    expect(r.steps[1].input).toBe(r.steps[0].output);
    expect(r.plan.questions.length).toBeGreaterThanOrEqual(3);
  });
  it("every finding quote exists verbatim in its source", async () => {
    const r = await runPipeline(SAMPLE_BRIEF, { engine: "demo" });
    for (const f of r.findings) expect(SAMPLE_BRIEF.sources.find((s) => s.id === f.sourceId)!.text).toContain(f.quote);
  });
  it("critic flags the unsupported 80% hypothesis and supports the data-worry one", async () => {
    const r = await runPipeline(SAMPLE_BRIEF, { engine: "demo" });
    const h1 = r.verdicts.find((v) => v.claimId === "H1")!;
    const h2 = r.verdicts.find((v) => v.claimId === "H2")!;
    expect(h1.status).toBe("unsupported");
    expect(h1.reason).toMatch(/80/);
    expect(h2.status).not.toBe("unsupported");
    const findingVerdicts = r.verdicts.filter((v) => v.claimId.startsWith("C"));
    expect(findingVerdicts.every((v) => v.status === "supported")).toBe(true);
  });
  it("is deterministic", async () => {
    const a = await runPipeline(SAMPLE_BRIEF, { engine: "demo" });
    const b = await runPipeline(SAMPLE_BRIEF, { engine: "demo" });
    expect(a.report).toEqual(b.report);
  });
  it("fails clearly when sources have nothing relevant", async () => {
    await expect(runPipeline({ topic: "quantum widgets", sources: [{ id: "S1", title: "x", text: "Short words only here but nothing matching at all, zzz qqq www." }], hypotheses: [] }, { engine: "demo" })).rejects.toThrow(/No relevant passages/);
  });
  it("cancel aborts", async () => {
    const ac = new AbortController(); ac.abort();
    await expect(runPipeline(SAMPLE_BRIEF, { engine: "demo", signal: ac.signal })).rejects.toThrow(/cancel/i);
  });
});

describe("verifyClaim", () => {
  it("flags a changed figure and a missing citation", () => {
    const src = SAMPLE_BRIEF.sources;
    expect(verifyClaim({ id: "x", text: "Reporting time fell by 50% on the pilot clients.", cites: ["S1"], kind: "finding" }, src).status).toBe("unsupported");
    expect(verifyClaim({ id: "x", text: "Reporting time fell 36% on the pilot clients.", cites: [], kind: "finding" }, src).reason).toMatch(/No source/);
    expect(verifyClaim({ id: "x", text: "Reporting time on those clients fell from 11 hours to 7 hours per month, a 36% reduction.", cites: ["S1"], kind: "finding" }, src).status).toBe("supported");
  });
});

describe("review gate and export", () => {
  it("export needs every flagged claim decided", async () => {
    const r = await runPipeline(SAMPLE_BRIEF, { engine: "demo" });
    const pending = pendingClaims(r.report, r.verdicts, {}, SAMPLE_BRIEF.sources);
    expect(pending).toContain("H1");
    const d: Decisions = Object.fromEntries(pending.map((id) => [id, { action: "remove" as const }]));
    expect(pendingClaims(r.report, r.verdicts, d, SAMPLE_BRIEF.sources)).toEqual([]);
  });
  it("markdown tags kept flagged claims, drops removed ones, lists sources", async () => {
    const r = await runPipeline(SAMPLE_BRIEF, { engine: "demo" });
    const md = exportMarkdown(r, SAMPLE_BRIEF, { H1: { action: "keep" }, H2: { action: "remove" } }, "A. Reviewer", "2026-12-01T10:00:00Z");
    expect(md).toMatch(/UNVERIFIED/);
    expect(md).toContain("80%");
    expect(md).not.toContain("outside AI vendor?");
    expect(md).toMatch(/## Sources[\s\S]*\[S4\]/);
    expect(md).toContain("A. Reviewer");
  });
  it("editing a claim to a supported text resolves it", async () => {
    const r = await runPipeline(SAMPLE_BRIEF, { engine: "demo" });
    const d: Decisions = { H1: { action: "edit", text: "Reporting time fell from 11 hours to 7 hours per month, a 36% reduction." } };
    const e = pendingClaims(r.report, r.verdicts, d, SAMPLE_BRIEF.sources);
    expect(e).not.toContain("H1");
  });
  it("safeFileName strips unsafe characters", () => expect(safeFileName("../../Evil <script>!")).toBe("evil-script"));
});

describe("input validation", () => {
  const ok = { topic: "A valid topic", sources: [makeSource([], "n", "x".repeat(60))], hypotheses: [] };
  it("accepts a valid brief and rejects bad ones", () => {
    expect(validateBrief(ok)).toEqual([]);
    expect(validateBrief({ ...ok, topic: "hi" }).length).toBe(1);
    expect(validateBrief({ ...ok, sources: [] }).length).toBe(1);
    expect(validateBrief({ ...ok, sources: [makeSource([], "n", "tiny")] }).length).toBe(1);
    expect(validateBrief({ ...ok, hypotheses: Array(6).fill("h") }).length).toBe(1);
  });
  it("assigns unique ids, strips control chars, limits file types", () => {
    const a = makeSource([], "T\u0000", "hello\u0007 world");
    expect(a.text).toBe("hello world");
    expect(makeSource([a], "b", "text").id).toBe("S2");
    expect(checkFile("a.exe", 10)).toMatch(/not supported/);
    expect(checkFile("a.md", 10)).toBeNull();
    expect(parseHypotheses("a\n\n b \n")).toEqual(["a", "b"]);
  });
});
