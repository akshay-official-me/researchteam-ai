"use client";
/* eslint-disable react-hooks/set-state-in-effect -- loads the chosen dossier into editor state once the workspace is ready */
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AIModePanel } from "@/components/kit/ai-mode-panel";
import { Button } from "@/components/kit/ui";
import { Glyph } from "@/components/kit/glyph";
import { Streamed } from "@/components/app/stream";
import { useAISettings } from "@/lib/ai-settings";
import { completeChat } from "@/lib/llm";
import { AGENTS, runPipeline } from "@/lib/pipeline";
import { useCrumb } from "@/components/app/crumb";
import { SAMPLE_BRIEF } from "@/lib/samples";
import { parseHypotheses, validateBrief } from "@/lib/sources";
import { exportMarkdown, safeFileName } from "@/lib/exporter";
import { pendingClaims, type Decision, type Decisions } from "@/lib/review";
import { encodeShare, fromRun, SHARE_MAX } from "@/lib/dossiers";
import { useWorkspace } from "@/lib/workspace";
import type { RunResult, Source, Step } from "@/lib/types";
import { BriefPanel } from "./brief-panel";
import { StepsView } from "./steps-view";
import { EvidenceStrip } from "./evidence-strip";
import { ReportView } from "./report-view";

const PACE = 450;

/** The research workbench: brief, agent run, review gate, approval and export. `dossierId` loads a saved dossier for editing and re-running. */
export function Workbench({ dossierId }: { dossierId?: string }) {
  const ai = useAISettings();
  const w = useWorkspace();
  const [loaded, setLoaded] = useState<string | null>(null);
  const [topic, setTopic] = useState("");
  const [sources, setSources] = useState<Source[]>([]);
  const [hyp, setHyp] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [steps, setSteps] = useState<Step[] | null>(null);
  const [run, setRun] = useState<RunResult | null>(null);
  const [runErr, setRunErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [decisions, setDecisions] = useState<Decisions>({});
  const [reviewer, setReviewer] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [note, setNote] = useState("");
  const [briefOpen, setBriefOpen] = useState(false);
  const [runSources, setRunSources] = useState<Source[]>([]);
  const [runBrief, setRunBrief] = useState("");
  const [id, setId] = useState<string | undefined>(dossierId);
  const abort = useRef<AbortController | null>(null);
  const live = ai.mode === "byok";
  const needsKey = live && !ai.config;
  const current = id ? w.dossiers.find((d) => d.id === id) : undefined;
  useCrumb(current?.topic);
  const sig = (t: string, s: Source[], h: string) => JSON.stringify([t.trim(), s.map((x) => x.text), parseHypotheses(h)]);

  useEffect(() => {
    if (!w.ready || !dossierId || loaded === dossierId) return;
    const d = w.dossiers.find((x) => x.id === dossierId);
    if (!d) { setLoaded(dossierId); return; }
    setTopic(d.topic); setSources(d.sources); setHyp(d.hypotheses.join("\n")); setRun(d.run ?? null); setSteps(d.run?.steps ?? null);
    setRunSources(d.runSources); setDecisions(d.decisions); setReviewer(d.reviewer); setId(d.id); setLoaded(dossierId);
    setRunBrief(sig(d.topic, d.sources, d.hypotheses.join("\n")));
  }, [w.ready, dossierId, w.dossiers, loaded]);

  const edited = !!run && sig(topic, sources, hyp) !== runBrief;
  const start = async (override?: { topic: string; sources: Source[]; hypotheses: string[] }) => {
    const brief = override ?? { topic: topic.trim(), sources, hypotheses: parseHypotheses(hyp) };
    const errs = validateBrief(brief);
    if (live && !ai.config) errs.push("Paste your API key in the AI mode panel, or switch to Demo mode.");
    setErrors(errs);
    if (errs.length) { setBriefOpen(true); return; }
    setBriefOpen(false);
    abort.current?.abort();
    const ac = new AbortController(); abort.current = ac;
    const prevSteps = run?.steps; // the saved report stays until the new run succeeds
    setBusy(true); setRunErr(""); setConfirmed(false); setNote("");
    const cfg = ai.config, t0 = performance.now();
    try {
      const res = await runPipeline(brief, { engine: cfg ? "live" : "demo", model: cfg?.model, signal: ac.signal, onStep: setSteps, pace: cfg ? 0 : PACE, ask: cfg ? (msgs) => completeChat(cfg, msgs, ac.signal) : undefined });
      const d = fromRun(brief, res, Math.max(1, Math.round(performance.now() - t0 - (cfg ? 0 : PACE * AGENTS.length))), current); // run time excludes the display pacing
      w.saveDossier(d); setDecisions({}); setId(d.id); setLoaded(d.id);
      w.log("run", brief.topic, { source: res.engine, ms: d.runs[0].ms, detail: `${d.runs[0].flagged} of ${d.runs[0].total} claims flagged` });
      if (d.runs[0].flagged) w.notify("Dossier ready for review", `“${d.title.slice(0, 70)}” has ${d.runs[0].flagged} flagged claim${d.runs[0].flagged > 1 ? "s" : ""}.`, `/app/dossier/?id=${d.id}`);
      setRunSources(brief.sources); setRun(res); setSteps(res.steps); setRunBrief(sig(brief.topic, brief.sources, brief.hypotheses.join("\n")));
      setNote(`Run finished and saved to the library: ${d.runs[0].flagged} of ${d.runs[0].total} claims flagged for your review.`);
      window.history.replaceState(null, "", `/app/dossier/?id=${d.id}`);
      setTimeout(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch (e) {
      const st = (e as { steps?: Step[] }).steps; if (prevSteps) setSteps(prevSteps); else if (st) setSteps(st);
      const why = e instanceof Error && e.name === "AbortError" ? "Run cancelled." : e instanceof Error ? e.message : "The run failed.";
      setRunErr(prevSteps ? `${why} The previous report is unchanged.` : why);
    } finally { setBusy(false); }
  };
  const shortcut = useRef<() => void>(() => {});
  useEffect(() => { shortcut.current = () => { if (!busy && !needsKey) void start(); }; });
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey) || e.repeat) return;
      if (document.querySelector('[aria-modal="true"]') || (e.target as HTMLElement).closest?.("#report")) return;
      e.preventDefault(); shortcut.current();
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);
  const loadSample = () => { setTopic(SAMPLE_BRIEF.topic); setSources(SAMPLE_BRIEF.sources); setHyp(SAMPLE_BRIEF.hypotheses.join("\n")); setErrors([]); setNote("Sample loaded. Press Run, or edit it first."); };
  const clearAll = () => { abort.current?.abort(); setTopic(""); setSources([]); setHyp(""); setSteps(null); setRun(null); setRunErr(""); setDecisions({}); setErrors([]); setId(undefined); setLoaded(null); setNote("Cleared."); };

  const pending = useMemo(() => (run ? pendingClaims(run.report, run.verdicts, decisions, runSources) : []), [run, decisions, runSources]);
  const canExport = !!run && pending.length === 0 && reviewer.trim().length >= 2 && confirmed;
  // After a reload the tick box is empty, but a dossier saved as approved still prints as approved.
  const savedApproval = !!run && pending.length === 0 && current?.status === "approved" && current.reviewer.trim() ? current.reviewer : "";
  const setDecision = (cid: string, d: Decision | null) => {
    setConfirmed(false);
    setDecisions((p) => { const n = { ...p }; if (d) n[cid] = d; else delete n[cid]; if (id) w.patchDossier(id, { decisions: n, status: "in review" }); return n; });
  };
  const brief = { topic: current?.topic ?? topic, sources: runSources, hypotheses: [] as string[] };
  const md = () => run ? exportMarkdown(run, brief, decisions, reviewer, new Date().toISOString()) : "";
  const approve = (what: string) => { if (id) { w.patchDossier(id, { status: "approved", reviewer: reviewer.trim(), decisions }); } w.log("export", `${what}: ${run?.report.title ?? ""}`, { detail: `Reviewed by ${reviewer.trim()}` }); if (current?.status !== "approved") w.log("review", `Approved “${(run?.report.title ?? "").slice(0, 80)}”`, { detail: `by ${reviewer.trim()}` }); };
  const download = () => {
    const url = URL.createObjectURL(new Blob([md()], { type: "text/markdown;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `${safeFileName(run?.report.title ?? "report")}.md`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    approve("Exported Markdown"); setNote("Approved. Markdown file downloaded."); w.toast("Dossier approved and exported.");
  };
  const copy = async () => { try { await navigator.clipboard.writeText(md()); approve("Copied Markdown"); setNote("Markdown copied to the clipboard."); } catch { setNote("Copy is blocked in this browser. Use Download instead."); } };
  const share = async () => {
    const code = encodeShare({ topic: current?.topic ?? topic, sources: runSources, hypotheses: parseHypotheses(hyp) });
    if (code.length > SHARE_MAX) { w.toast("Brief is too large for a link. Download the Markdown instead.", "error"); return; }
    const url = `${window.location.origin}/share/#d=${code}`;
    try { await navigator.clipboard.writeText(url); w.toast("Share link copied. It holds the brief only; the viewer re-runs the demo engine."); } catch { setNote(url); }
    w.log("share", `Created share link: ${(current?.title ?? topic).slice(0, 70)}`);
  };

  const counts: Record<string, string> = run ? {
    planner: `${run.plan.questions.length} questions`, researcher: `${run.findings.length} cited findings`,
    writer: `${run.report.sections.reduce((n, s) => n + s.claims.length, 0)} claims`, critic: `${run.verdicts.filter((v) => v.status !== "supported").length} flagged`,
  } : {};
  const callCount = 1 + (run?.plan.questions.length ?? 4) + 1 + 1;
  const supported = run ? run.verdicts.filter((v) => v.status === "supported").length : 0;
  const pct = run && run.verdicts.length ? Math.round((supported / run.verdicts.length) * 100) : 0;
  const level = pct >= 80 ? "High" : pct >= 50 ? "Medium" : "Low";
  const summary = run ? `${run.verdicts.length} claims in ${run.report.sections.length} sections, ${supported} backed by your sources and ${run.verdicts.length - supported} flagged by the Critic.` : "";

  const briefForm = (
    <div className="space-y-4">
      <BriefPanel topic={topic} setTopic={setTopic} sources={sources} setSources={setSources} hyp={hyp} setHyp={setHyp} errors={errors} disabled={busy} />
      <AIModePanel
        demoText="Demo mode is a rule-based engine that runs in your browser: no LLM, no key, no cost. It finds and quotes passages in your sources and checks claims by matching terms and figures. It does not write new prose. Agent steps are paced so you can watch the handoffs."
        liveText={`Live mode makes about ${callCount} model calls per run on your account (cost depends on source size).`} />
    </div>
  );
  const actions = (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => start()} disabled={busy || needsKey} className="min-h-11" data-testid="run">{busy ? "Running…" : edited ? "Re-run with my edits" : run ? "Run again" : "Run the research team"}</Button>
        {busy && <Button variant="outline" onClick={() => abort.current?.abort()} className="min-h-11">Cancel</Button>}
        {!run && !busy && <Button variant="outline" onClick={loadSample} className="min-h-11">Load sample</Button>}
        <Button variant="ghost" onClick={clearAll} disabled={busy} className="min-h-11">Start over</Button>
      </div>
      <p className="text-xs text-muted-foreground">{needsKey ? "Enter your API key in the AI mode panel to run in live mode." : "Runs are saved to your Library in this browser and logged in Run history."}</p>
    </div>
  );
  const progress = (
    <>
      {busy && <p role="status" className="no-print text-sm font-medium">The team is working…</p>}
      {runErr && <div role="alert" className="no-print flex flex-wrap items-center gap-3 rounded border border-red-600 p-3 text-sm font-medium text-red-700 dark:text-red-300"><span className="min-w-0 flex-1">{runErr}</span><Button variant="outline" onClick={() => start()} data-testid="retry"><Glyph name="refresh" size={16} /> Retry</Button></div>}
    </>
  );
  const status = <p role="status" aria-live="polite" className="no-print text-sm text-muted-foreground empty:sr-only">{note}</p>;

  if (!run) return (
    <div className="space-y-4">
      {status}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="no-print space-y-4">{briefForm}{actions}</div>
        <div id="results" className="space-y-4">
          {progress}
          {!steps && !runErr && (
            <section className="no-print border-t-2 border-foreground pt-3" aria-label="Results placeholder">
              <h2 className="font-display text-2xl font-semibold">No run yet</h2>
              <p className="mt-1 text-sm text-muted-foreground">Add a topic and at least one source, then run the team. Four agents hand the work on:</p>
              <ol className="mt-4 border-l border-foreground/30 pl-4">{AGENTS.map((a) => (
                <li key={a.id} className="relative pb-4 last:pb-0"><span aria-hidden="true" className="absolute -left-[1.4rem] top-1.5 size-2.5 rounded-full border border-primary bg-card" /><span className="font-display text-lg font-semibold">{a.name}</span><span className="block text-sm text-muted-foreground">{a.role}</span></li>))}</ol>
            </section>
          )}
          {steps && <section aria-labelledby="flow-h" className="no-print space-y-2"><h2 id="flow-h" className="font-display text-xl font-semibold">Team run</h2><StepsView steps={steps} counts={counts} /></section>}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {status}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] print:block">
        <div id="results" className="min-w-0 space-y-4 lg:order-2">
          <section className="no-print flex flex-wrap items-center gap-x-3 gap-y-2" aria-label="Run summary" data-testid="summary">
            <span className={`stamp ${current?.status === "approved" ? "text-primary" : "text-signal"}`}>{current?.status ?? "in review"}</span>
            <p className="text-sm font-medium">Confidence: {level} · {pct}% of claims supported</p>
            <p className="text-xs text-muted-foreground">{run.engine === "live" ? `Live · ${run.model ?? "model"}` : "Demo engine"}</p>
            <a href="#exp" className="ml-auto inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4">{pending.length ? `${pending.length} claim${pending.length > 1 ? "s" : ""} to decide` : "Approve and export"}</a>
            <div className="w-full"><EvidenceStrip run={run} sources={runSources} decisions={decisions} /></div>
            <p className="w-full text-xs text-muted-foreground"><Streamed key={summary} text={summary} /> Confidence is a rule-based check, not a guarantee.</p>
          </section>
          {pending.length > 0 && (
            <section aria-label="Claims waiting for you" className="no-print space-y-3 border-l-4 border-signal bg-card p-3 lg:hidden">
              {run.report.sections.flatMap((s) => s.claims).filter((c) => pending.includes(c.id)).map((c) => (
                <div key={c.id}>
                  <p className="font-display text-base leading-snug [overflow-wrap:anywhere]">{c.text}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{run.verdicts.find((v) => v.claimId === c.id)?.reason}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button variant="outline" className="min-h-11" onClick={() => setDecision(c.id, { action: "keep" })}>Keep as unverified</Button>
                    <Button variant="outline" className="min-h-11" onClick={() => setDecision(c.id, { action: "remove" })}>Drop claim</Button>
                    <a href={`#claim-${c.id}`} className="inline-flex min-h-11 items-center px-1 text-sm underline underline-offset-4">Edit in report</a>
                  </div>
                </div>
              ))}
            </section>
          )}
          {progress}
          <ReportView run={run} sources={runSources} decisions={decisions} setDecision={setDecision} reviewer={canExport ? reviewer : savedApproval} approved={canExport || !!savedApproval} />
          <section id="exp" aria-labelledby="exp-h" className="no-print scroll-mt-24 space-y-3 border-t-2 border-foreground pt-4">
            <h2 id="exp-h" className="font-display text-2xl font-semibold">Approve and export</h2>
            <p className="text-sm text-muted-foreground">{pending.length === 0 ? "Every flagged claim has a decision." : `${pending.length} flagged claim${pending.length > 1 ? "s need" : " needs"} your decision (keep as unverified, remove, or edit).`}</p>
            <div className="max-w-sm">
              <label htmlFor="reviewer" className="block text-sm font-medium">Reviewed by</label>
              <input id="reviewer" value={reviewer} onChange={(e) => { setReviewer(e.target.value.slice(0, 60)); setConfirmed(false); }} className="mt-1 min-h-11 w-full rounded-md border border-border bg-card px-3 py-2 text-sm" placeholder="Your name" autoComplete="name" />
            </div>
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" checked={confirmed} disabled={pending.length > 0 || reviewer.trim().length < 2} onChange={(e) => setConfirmed(e.target.checked)} className="size-5 shrink-0" />
              I have reviewed this report and approve it for export.
            </label>
            <div className="flex flex-wrap gap-2">
              <Button onClick={download} disabled={!canExport} aria-describedby="exp-hint" className="min-h-11">Download Markdown</Button>
              <Button variant="outline" onClick={copy} disabled={!canExport} aria-describedby="exp-hint" className="min-h-11">Copy Markdown</Button>
              <Button variant="outline" onClick={() => { approve("Printed"); window.print(); }} disabled={!canExport} aria-describedby="exp-hint" className="min-h-11">Print / save as PDF</Button>
            </div>
            <p id="exp-hint" className="text-xs text-muted-foreground">{canExport ? "Ready. Kept-but-unverified claims are labelled in the export." : "Export unlocks when every flagged claim has a decision, you enter your name and tick the approval box."}</p>
          </section>
        </div>
        <section aria-labelledby="case-h" className="no-print min-w-0 space-y-4 lg:sticky lg:top-24 lg:order-1 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto lg:border-r lg:border-border lg:pb-2 lg:pl-1 lg:pr-5">
          <h2 id="case-h" className="kicker border-b border-foreground pb-2">Case file</h2>
          {steps && <StepsView steps={steps} counts={counts} />}
          {actions}
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={share}><Glyph name="share" size={16} /> Copy share link</Button>
            {current && <Link href="/app/library/" className="inline-flex min-h-11 items-center rounded-lg border border-border px-3 text-sm hover:bg-muted">Back to library</Link>}
          </div>
          <details className="border-t border-border" open={briefOpen} onToggle={(e) => setBriefOpen((e.target as HTMLDetailsElement).open)}>
            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium">Edit the brief · {sources.length} source{sources.length === 1 ? "" : "s"}</summary>
            <div className="pt-2">{briefForm}</div>
          </details>
        </section>
      </div>
    </div>
  );
}
