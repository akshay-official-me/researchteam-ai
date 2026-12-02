import type { Claim, Report, Source, Verdict } from "./types";
import { verifyClaim } from "./heuristic";

export type Decision = { action: "keep" | "remove" | "edit"; text?: string };
export type Decisions = Record<string, Decision>;

export const allClaims = (r: Report): Claim[] => r.sections.flatMap((s) => s.claims);

/** Claim as it will be exported (reviewer edits applied) with its current verdict. */
export function effective(claim: Claim, verdict: Verdict | undefined, d: Decision | undefined, sources: Source[]) {
  if (d?.text?.trim()) { // a later keep or remove carries the reviewer's edit along
    const c = { ...claim, text: d.text.trim().slice(0, 600) };
    return { claim: c, verdict: verifyClaim(c, sources), edited: true };
  }
  return { claim, verdict: verdict ?? verifyClaim(claim, sources), edited: false };
}

/** Flagged (not "supported") claims that still need a reviewer decision. Any decision resolves a claim; kept or edited flagged claims stay marked unverified in the export. */
export function pendingClaims(report: Report, verdicts: Verdict[], decisions: Decisions, sources: Source[]): string[] {
  return allClaims(report)
    .filter((c) => {
      const e = effective(c, verdicts.find((v) => v.claimId === c.id), decisions[c.id], sources);
      return e.verdict.status !== "supported" && !decisions[c.id];
    })
    .map((c) => c.id);
}

/** Counts for the printed review summary. */
export function reviewSummary(run: { report: Report; verdicts: Verdict[] }, decisions: Decisions, sources: Source[]) {
  let included = 0, unverified = 0, removed = 0;
  for (const c of allClaims(run.report)) {
    if (decisions[c.id]?.action === "remove") { removed++; continue; }
    included++;
    if (effective(c, run.verdicts.find((v) => v.claimId === c.id), decisions[c.id], sources).verdict.status !== "supported") unverified++;
  }
  return { included, unverified, removed };
}
