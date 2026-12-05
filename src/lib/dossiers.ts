import type { Brief, RunResult, Source } from "./types";
import type { Decisions } from "./review";
import { pendingClaims } from "./review";
import { SEED_BRIEFS } from "./seed-briefs";
import { runPipeline } from "./pipeline";

export type DossierStatus = "draft" | "in review" | "approved";
export type RunLog = { at: number; engine: "demo" | "live"; flagged: number; total: number; ms: number };
export type Dossier = {
  id: string; title: string; topic: string; sources: Source[]; hypotheses: string[];
  run?: RunResult; runSources: Source[]; decisions: Decisions; reviewer: string;
  status: DossierStatus; starred: boolean; tags: string[]; createdAt: number; updatedAt: number; runs: RunLog[]; sample: boolean;
};
const D = 86_400_000;
export const KEY = "rt.dossiers.v1";
export const flaggedOf = (r?: RunResult) => (r ? r.verdicts.filter((v) => v.status !== "supported").length : 0);
export const pendingOf = (d: Dossier) => (d.run ? pendingClaims(d.run.report, d.run.verdicts, d.decisions, d.runSources).length : 0);
export const claimCount = (r?: RunResult) => (r ? r.verdicts.length : 0);

export function newId() { return `d${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`; }
export function fromRun(brief: Brief, run: RunResult, ms: number, prev?: Dossier): Dossier {
  const now = Date.now();
  const log: RunLog = { at: now, engine: run.engine, flagged: flaggedOf(run), total: claimCount(run), ms };
  return {
    id: prev?.id ?? newId(), title: run.report.title || brief.topic, topic: brief.topic, sources: brief.sources, hypotheses: brief.hypotheses,
    run, runSources: brief.sources, decisions: {}, reviewer: prev?.reviewer ?? "", status: "in review", starred: prev?.starred ?? false,
    tags: prev?.tags ?? [], createdAt: prev?.createdAt ?? now, updatedAt: now, runs: [log, ...(prev?.runs ?? [])].slice(0, 30), sample: false,
  };
}
/** Seeds three fictional dossiers by running the real demo engine on them, so the numbers are not hand-typed. */
export async function seedDossiers(now: number): Promise<Dossier[]> {
  const out: Dossier[] = [];
  for (const [i, s] of SEED_BRIEFS.entries()) {
    const t0 = performance.now();
    const run = await runPipeline(s.brief, { engine: "demo" });
    const d = fromRun(s.brief, run, Math.round(performance.now() - t0) + 40 * (i + 1));
    const at = now - s.ageDays * D;
    out.push({ ...d, id: `seed${i + 1}`, status: s.status, tags: s.tags, createdAt: at, updatedAt: at + 3_600_000, sample: true, starred: i === 0,
      runs: [{ ...d.runs[0], at: at + 1_800_000 }, ...(i === 1 ? [{ ...d.runs[0], at: at - D, flagged: d.runs[0].flagged + 1 }] : [])],
      reviewer: s.status === "approved" ? "Hannah Lindqvist" : "" });
    if (s.status === "approved" && d.run) { const dec: Decisions = {}; for (const v of d.run.verdicts) if (v.status !== "supported") dec[v.claimId] = { action: "keep" }; out[i].decisions = dec; }
  }
  return out;
}
/** Rejects saved data of the wrong shape, so a damaged store is re-seeded instead of breaking every page. */
export function isDossierList(v: unknown): v is Dossier[] {
  const obj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object";
  return Array.isArray(v) && v.every((d) => obj(d) && typeof d.id === "string" && typeof d.title === "string" && typeof d.topic === "string"
    && [d.sources, d.runSources, d.runs, d.tags, d.hypotheses].every(Array.isArray) && obj(d.decisions)
    && (d.run === undefined || (obj(d.run) && Array.isArray(d.run.verdicts) && Array.isArray(d.run.steps) && obj(d.run.report) && Array.isArray(d.run.report.sections))));
}
export function load(): Dossier[] | null { try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null"); return isDossierList(v) ? v : null; } catch { return null; } }
export function persist(d: Dossier[]) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* quota */ } }

/* Share link: carries the brief only (topic, sources, hypotheses). The viewer re-runs the demo engine, so no results are trusted from the link. */
const enc = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const dec = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
export const SHARE_MAX = 7000;
export function encodeShare(b: Brief) { return enc(JSON.stringify({ t: b.topic, s: b.sources.map((x) => [x.title, x.text]), h: b.hypotheses })); }
export function decodeShare(hash: string): Brief | null {
  try {
    const m = hash.match(/^#d=(.+)$/); if (!m) return null;
    const j = JSON.parse(dec(m[1])) as { t: string; s: [string, string][]; h: string[] };
    return { topic: String(j.t).slice(0, 200), sources: j.s.slice(0, 8).map(([title, text], i) => ({ id: `S${i + 1}`, title: String(title).slice(0, 120), text: String(text).slice(0, 20000) })), hypotheses: (j.h ?? []).slice(0, 5).map((x) => String(x).slice(0, 240)) };
  } catch { return null; }
}
export function search(list: Dossier[], q: string) {
  const t = q.trim().toLowerCase(); if (!t) return list;
  return list.filter((d) => [d.title, d.topic, d.tags.join(" "), d.reviewer, d.sources.map((s) => s.title).join(" ")].join(" ").toLowerCase().includes(t));
}
