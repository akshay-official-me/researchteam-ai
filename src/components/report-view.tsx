"use client";
import { useState } from "react";
import type { RunResult, Source } from "@/lib/types";
import { effective, reviewSummary, type Decision, type Decisions } from "@/lib/review";
import { Button } from "@/components/kit/ui";
import { cn } from "@/lib/cn";

/** Evidence arrives as `S1: "quote"`; the margin already names the source, so only the quote is printed. */
const quote = (e: string) => e.replace(/^S\d+:\s*/, "").replace(/^"+|"+$/g, "");

const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
/** True when the claim is its evidence word for word: say so instead of printing the same sentence twice. */
const isVerbatim = (claim: string, evidence?: string) => !!evidence && norm(quote(evidence)).includes(norm(claim)) && norm(claim).length >= norm(quote(evidence)).length * 0.9;
/** The source text on either side of a quoted passage, cut at word boundaries. */
function around(text: string, passage: string) {
  const flat = text.replace(/\s+/g, " "), q = passage.replace(/\s+/g, " ").trim(), at = flat.indexOf(q);
  if (at < 0) return null;
  const before = flat.slice(0, at).trim(), after = flat.slice(at + q.length).trim();
  return { before: before.length > 110 ? "…" + before.slice(-110).replace(/^\S*\s/, "") : before, after: after.length > 110 ? after.slice(0, 110).replace(/\s\S*$/, "") + "…" : after };
}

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
    <article id="report" aria-labelledby="report-h" className="rise border border-border bg-card px-4 py-6 shadow-sm sm:px-8 sm:py-9 print:border-0 print:p-0 print:shadow-none">
      <div className="print-only mb-3 border-b border-black pb-2 text-xs" data-testid="print-header">
        <p className="font-semibold">ResearchTeam AI · {readOnly ? "Shared brief, not human-reviewed" : approved ? `Reviewed and approved by ${reviewer.trim()}` : "Draft, not approved"}</p>
        <p>Printed {today()} · {sum.included} claims included, {sum.unverified} marked unverified, {sum.removed} removed by the reviewer · {run.engine === "demo" ? "Demo engine (rule-based, no LLM)" : `Live model (${run.model ?? "user model"})`}</p>
      </div>
      <p className="eyebrow">Research brief</p>
      <h2 id="report-h" className="mt-2 max-w-3xl text-2xl font-semibold leading-tight [text-wrap:balance] sm:text-4xl">{run.report.title}</h2>
      <p className="masthead-rule mt-2 pb-4 text-xs text-muted-foreground print:hidden">
        {run.engine === "demo" ? "Demo engine: quotes found in your sources, checked by rules. No LLM wrote this." : `Written by your model (${run.model}); every claim re-checked against your sources.`}
      </p>
      {run.report.sections.map((sec) => (
        <section key={sec.heading} className="mt-7" aria-label={sec.heading}>
          <h3 className="kicker border-b border-border pb-2">{sec.heading}</h3>
          <ul className="divide-y divide-border">
            {sec.claims.map((c) => {
              const d = decisions[c.id];
              const e = effective(c, run.verdicts.find((v) => v.claimId === c.id), d, sources);
              const flagged = e.verdict.status !== "supported";
              const removed = d?.action === "remove";
              const verbatim = !flagged && isVerbatim(e.claim.text, e.verdict.evidence);
              const near = verbatim ? e.claim.cites.map((id) => ({ id, c: around(sources.find((s) => s.id === id)?.text ?? "", quote(e.verdict.evidence!)) })).find((x) => x.c) : undefined;
              return (
                <li key={c.id} id={`claim-${c.id}`} className={cn("claim grid grid-cols-[minmax(0,1fr)] gap-x-8 py-4 pl-3 xl:grid-cols-[minmax(0,1fr)_15rem] print:block", removed && "print:hidden", flagged && !removed && "claim-flagged")}>
                  <div className="min-w-0">
                  <p className={cn("max-w-[62ch] font-display text-lg leading-relaxed [overflow-wrap:anywhere]", removed && "text-muted-foreground line-through")}>
                    {e.claim.text}{" "}
                    {e.claim.cites.map((id) => <abbr key={id} title={title(id)} className="mr-1 whitespace-nowrap align-super font-mono text-[11px] font-medium text-primary no-underline">[{id}]</abbr>)}
                    {e.claim.kind === "hypothesis" && <span className="font-sans text-xs text-muted-foreground"> (your hypothesis)</span>}
                  </p>
                  {(flagged || e.edited) && !removed && (
                    <p className="print-only mt-1 text-xs font-semibold">
                      {flagged && `UNVERIFIED (${e.verdict.status}): ${e.verdict.reason}`}{flagged && e.edited && " · "}{e.edited && "edited by reviewer"}
                    </p>
                  )}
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
                  </div>
                  <aside aria-label={`Evidence for claim ${c.id}`} className="mt-2 min-w-0 border-border text-xs xl:mt-1 xl:border-l xl:pl-4 print:hidden">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={cn("badge", BADGE[e.verdict.status][1])}>{BADGE[e.verdict.status][0]}</span>
                      {e.edited && <span className="text-muted-foreground">edited by reviewer</span>}
                      {d && <span className="font-medium">Decision: {d.action === "keep" ? "kept, marked unverified" : d.action === "remove" ? "removed" : "edited"}</span>}
                    </div>
                    {e.claim.cites.length > 0 && <p className="mt-2 hidden text-muted-foreground xl:block">{e.claim.cites.map((id) => `[${id}] ${title(id)}`).join(" · ")}</p>}
                    {e.verdict.evidence && !verbatim && <p className="mt-1.5 hidden font-display text-sm italic leading-snug text-muted-foreground [overflow-wrap:anywhere] xl:line-clamp-4">“{quote(e.verdict.evidence)}”</p>}
                    {verbatim && <p className="mt-2 font-medium">Verbatim from {near?.id ?? e.claim.cites[0]}</p>}
                    {near?.c && (near.c.before || near.c.after) && <p className="mt-1 font-display text-sm leading-snug text-muted-foreground [overflow-wrap:anywhere]">{near.c.before} <mark className="rounded-sm bg-muted px-1 font-sans text-[11px] font-medium text-foreground">this claim</mark> {near.c.after}</p>}
                    <details>
                      <summary className="min-h-11 cursor-pointer py-3 text-muted-foreground">Critic&apos;s reasoning</summary>
                      <p>{e.verdict.reason}</p>
                      {e.verdict.evidence && <p className="mt-1 break-words text-muted-foreground xl:hidden">Closest evidence: {e.verdict.evidence}</p>}
                    </details>
                  </aside>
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
