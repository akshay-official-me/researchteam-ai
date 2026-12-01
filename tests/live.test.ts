import { describe, expect, it } from "vitest";
import { runPipeline } from "@/lib/pipeline";
import { SAMPLE_BRIEF } from "@/lib/samples";

const S1 = SAMPLE_BRIEF.sources[0].text.split(". ")[1] + ".";
function fakeAsk(over: Record<string, string> = {}) {
  return async (msgs: { role: string; content: string }[]) => {
    const sys = msgs[0].content;
    if (sys.includes("Planner")) return over.planner ?? '{"questions":["What changed in the pilot?","What are the risks?"]}';
    if (sys.includes("Researcher")) return over.researcher ?? JSON.stringify({ findings: [{ quote: S1, source: "S1" }, { quote: "A made up sentence not in any source at all.", source: "S1" }] });
    if (sys.includes("Writer")) return over.writer ?? JSON.stringify({ title: "T", sections: [{ heading: "H", claims: [{ text: S1, sources: ["S1"] }, { text: "Reporting time fell 90% everywhere.", sources: ["S1", "S9"] }] }] });
    return over.critic ?? '```json\n{"verdicts":[{"id":"C1.1","status":"supported","reason":"ok"},{"id":"C1.2","status":"supported","reason":"fine"}]}\n```';
  };
}
describe("live engine (mocked model)", () => {
  it("drops fabricated quotes and keeps the deterministic check authoritative", async () => {
    const r = await runPipeline(SAMPLE_BRIEF, { engine: "live", ask: fakeAsk() as never, model: "m" });
    expect(r.findings).toHaveLength(2);
    expect(r.steps[1].output).toMatch(/dropped/);
    expect(r.verdicts.find((v) => v.claimId === "C1.2")!.status).toBe("unsupported");
    expect(r.verdicts.find((v) => v.claimId === "C1.1")!.status).toBe("supported");
    expect(r.verdicts.find((v) => v.claimId === "H1")!.status).toBe("unsupported");
    expect(r.report.sections[0].claims[1].cites).toEqual(["S1"]);
  });
  it("surfaces malformed model output as a step error", async () => {
    await expect(runPipeline(SAMPLE_BRIEF, { engine: "live", ask: fakeAsk({ planner: "sorry, no" }) as never })).rejects.toThrow(/No JSON/);
  });
  it("requires an ask function", async () => {
    await expect(runPipeline(SAMPLE_BRIEF, { engine: "live" })).rejects.toThrow(/key/);
  });
});
