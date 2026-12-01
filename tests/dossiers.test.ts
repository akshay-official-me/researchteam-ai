import { describe, expect, it } from "vitest";
import { decodeShare, encodeShare, search, seedDossiers, pendingOf } from "../src/lib/dossiers";
import { SAMPLE_BRIEF } from "../src/lib/samples";
import { runPipeline } from "../src/lib/pipeline";

describe("dossiers", () => {
  it("seeds three dossiers from the real demo engine", async () => {
    const d = await seedDossiers(Date.now());
    expect(d).toHaveLength(3);
    expect(d.every((x) => x.sample && x.run && x.run.verdicts.length > 0)).toBe(true);
    expect(d.filter((x) => x.status === "approved").every((x) => pendingOf(x) === 0)).toBe(true);
  });
  it("round-trips a share link and rejects garbage", () => {
    const b = decodeShare(`#d=${encodeShare(SAMPLE_BRIEF)}`);
    expect(b?.topic).toBe(SAMPLE_BRIEF.topic);
    expect(b?.sources).toHaveLength(SAMPLE_BRIEF.sources.length);
    expect(decodeShare("#d=%%%")).toBeNull();
    expect(decodeShare("#x=1")).toBeNull();
  });
  it("searches titles, tags and sources", async () => {
    const d = await seedDossiers(Date.now());
    expect(search(d, "")).toHaveLength(3);
    expect(search(d, "zzzz")).toHaveLength(0);
    expect(search(d, d[0].tags[0] ?? d[0].title.slice(0, 5)).length).toBeGreaterThan(0);
  });
  it("pace option still returns the same result", async () => {
    const a = await runPipeline(SAMPLE_BRIEF, { engine: "demo" });
    const b = await runPipeline(SAMPLE_BRIEF, { engine: "demo", pace: 5 });
    expect(b.verdicts.length).toBe(a.verdicts.length);
  });
});
