"use client";
import { useState } from "react";
import type { RunResult, Source } from "@/lib/types";
import { effective, reviewSummary, type Decision, type Decisions } from "@/lib/review";
import { Button } from "@/components/kit/ui";
import { cn } from "@/lib/cn";

const today = () => new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

const BADGE = {
  supported: ["✓ Supported by source", "badge-ok"],
  weak: ["⚠ Weak evidence", "badge-warn"],
  unsupported: ["✕ Not supported by sources", "badge-bad"],
} as const;

export function ReportView({ run, sources, decisions, setDecision, readOnly = false, reviewer = "", approved = false }: {
  run: RunResult; sources: Source[]; decisions: Decisions; setDecision?: (id: string, d: Decision | null) => void;
  /** Hides every review control (shared links). */ readOnly?: boolean; reviewer?: string; approved?: boolean;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const title = (id: string) => sources.find((s) => s.id === id)?.title ?? id;
  const decide = (id: string, d: Decision | null) => setDecision?.(id, d);
  const sum = reviewSummary(run, decisions, sources);
  return (
    <article id="report" aria-labelledby="report-h" className="rise rounded-lg border border-border bg-card p-5 sm:p-6 print:border-0 print:p-0">
      <div className="print-only mb-3 border-b border-black pb-2 text-xs" data-testid="print-header">
        <p className="font-semibold">ResearchTeam AI · {readOnly ? "Shared brief, not human-reviewed" : approved ? `Reviewed and approved by ${reviewer.trim()}` : "Draft, not approved"}</p>
        <p>Printed {today()} · {sum.included} claims included, {sum.unverified} marked unverified, {sum.removed} removed by the reviewer · {run.engine === "demo" ? "Demo engine (rule-based, no LLM)" : `Live model (${run.model ?? "user model"})`}</p>
      </div>
      <p className="eyebrow">Research brief</p>
      <h2 id="report-h" className="mt-1 text-2xl font-semibold leading-snug">{run.report.title}</h2>
      <p className="mt-1 text-xs text-muted-foreground print:hidden">
        {run.engine === "demo" ? "Demo engine: quotes found in your sources, checked by rules. No LLM wrote this." : `Written by your model (${run.model}); every claim re-checked against your sources.`}
      </p>
      {run.report.sections.map((sec) => (
        <section key={sec.heading} className="mt-5" aria-label={sec.heading}>
          <h3 className="font-display border-b border-border pb-1 text-lg font-semibold">{sec.heading}</h3>
          <ul className="mt-2 space-y-3">
            {sec.claims.map((c) => {
              const d = decisions[c.id];
              const e = effective(c, run.verdicts.find((v) => v.claimId === c.id), d, sources);
              const flagged = e.verdict.status !== "supported";
              const removed = d?.action === "remove";
              return (
                <li key={c.id} className={cn("rounded-lg border border-border p-3", removed && "print:hidden", flagged && !removed && "border-l-4 border-l-accent")}>
                  <p className={cn("text-sm leading-relaxed", removed && "text-muted-foreground line-through")}>
                    {e.claim.text}{" "}
                    {e.claim.cites.map((id) => <abbr key={id} title={title(id)} className="mr-1 whitespace-nowrap rounded bg-muted px-1 font-mono text-[11px] font-medium no-underline">[{id}]</abbr>)}
                    {e.claim.kind === "hypothesis" && <span className="text-xs text-muted-foreground"> (your hypothesis)</span>}
                  </p>
                  {(flagged || e.edited) && !removed && (
                    <p className="print-only mt-1 text-xs font-semibold">
                      {flagged && `UNVERIFIED (${e.verdict.status}): ${e.verdict.reason}`}{flagged && e.edited && " · "}{e.edited && "edited by reviewer"}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-2 print:hidden">
                    <span className={cn("badge", BADGE[e.verdict.status][1])}>{BADGE[e.verdict.status][0]}</span>
                    {e.edited && <span className="text-xs text-muted-foreground">edited by reviewer</span>}
                    {d && <span className="text-xs font-medium">Decision: {d.action === "keep" ? "kept, marked unverified" : d.action === "remove" ? "removed" : "edited"}</span>}
                  </div>
                  <details className="mt-1 print:hidden">
                    <summary className="min-h-11 cursor-pointer py-2 text-xs text-muted-foreground">Critic&apos;s reasoning</summary>
                    <p className="text-xs">{e.verdict.reason}</p>
                    {e.verdict.evidence && <p className="mt-1 break-words text-xs text-muted-foreground">Closest evidence: {e.verdict.evidence}</p>}
                  </details>
                  {!readOnly && flagged && editing !== c.id && (
                    <div className="mt-1 flex flex-wrap gap-2 print:hidden">
                      <Button variant="outline" aria-pressed={d?.action === "keep"} onClick={() => decide(c.id, { action: "keep", text: d?.text })} className="min-h-11">Keep, mark unverified</Button>
                      <Button variant="outline" aria-pressed={d?.action === "remove"} onClick={() => decide(c.id, { action: "remove", text: d?.text })} className="min-h-11">Remove</Button>
                      <Button variant="outline" onClick={() => { setEditing(c.id); setDraft(e.claim.text); }} className="min-h-11">Edit and re-check</Button>
                      {d && <Button variant="ghost" onClick={() => decide(c.id, null)} className="min-h-11">Undo decision</Button>}
                    </div>
                  )}
                  {!readOnly && editing === c.id && (
                    <form className="mt-2 space-y-2 print:hidden" onSubmit={(ev) => { ev.preventDefault(); if (draft.trim().length >= 5) { decide(c.id, { action: "edit", text: draft }); setEditing(null); } }}>
                      <label htmlFor={`edit-${c.id}`} className="text-xs font-medium">Edit claim (it is re-checked against the cited source)</label>
                      <textarea id={`edit-${c.id}`} value={draft} onChange={(ev) => setDraft(ev.target.value)} maxLength={600} rows={3} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
                      <div className="flex gap-2">
                        <Button type="submit" disabled={draft.trim().length < 5} className="min-h-11">Save and re-check</Button>
                        <Button type="button" variant="ghost" onClick={() => setEditing(null)} className="min-h-11">Cancel</Button>
                      </div>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <section className="mt-5 text-xs text-muted-foreground" aria-label="Sources">
        <h3 className="text-sm font-semibold text-foreground">Sources</h3>
        <ul className="mt-1">{sources.map((s) => <li key={s.id}>[{s.id}] {s.title}</li>)}</ul>
      </section>
    </article>
  );
}
