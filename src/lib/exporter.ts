import type { Brief, RunResult } from "./types";
import { allClaims, effective, type Decisions } from "./review";

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

export function exportMarkdown(run: RunResult, brief: Brief, decisions: Decisions, reviewer: string, dateIso: string): string {
  const L: string[] = [];
  L.push(`# ${oneLine(run.report.title)}`, "");
  L.push(`> Generated ${dateIso.slice(0, 10)} by a four-agent research team (Planner, Researcher, Writer, Critic). Engine: ${run.engine === "demo" ? "demo (rule-based, runs locally, no LLM)" : `live LLM (${run.model ?? "user model"})`}. Reviewed by: ${oneLine(reviewer) || "unnamed reviewer"}.`, "");
  let n = 0, flagged = 0, removed = 0;
  const body: string[] = [];
  for (const s of run.report.sections) {
    const lines: string[] = [];
    for (const c of s.claims) {
      const d = decisions[c.id];
      if (d?.action === "remove") { removed++; continue; }
      const e = effective(c, run.verdicts.find((v) => v.claimId === c.id), d, brief.sources);
      n++;
      const cites = e.claim.cites.map((id) => `[${id}]`).join("");
      const tags: string[] = [];
      if (e.verdict.status !== "supported") { flagged++; tags.push(`⚠ UNVERIFIED (${e.verdict.status}): ${oneLine(e.verdict.reason)}`); }
      if (e.edited) tags.push("edited by reviewer");
      lines.push(`- ${oneLine(e.claim.text)} ${cites}${tags.length ? `  \n  _${tags.join("; ")}_` : ""}`);
    }
    if (lines.length) body.push(`## ${oneLine(s.heading)}`, "", ...lines, "");
  }
  L.push(`**Review summary:** ${n} claims included, ${flagged} marked unverified, ${removed} removed by the reviewer.`, "");
  L.push(...body);
  L.push("## Sources", "");
  for (const s of brief.sources) L.push(`- [${s.id}] ${oneLine(s.title)}`);
  L.push("", "---", "_Demo project output. Claims were checked only against the sources provided; no web research was done._");
  return L.join("\n") + "\n";
}

export const safeFileName = (t: string) => (t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "report");
export { allClaims };
