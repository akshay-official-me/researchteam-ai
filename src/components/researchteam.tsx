"use client";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AIModePanel } from "@/components/kit/ai-mode-panel";
import { Button } from "@/components/kit/ui";
import { useAISettings } from "@/lib/ai-settings";
import { completeChat } from "@/lib/llm";
import { runPipeline, AGENTS } from "@/lib/pipeline";
import { SAMPLE_BRIEF } from "@/lib/samples";
import { parseHypotheses, validateBrief } from "@/lib/sources";
import { exportMarkdown, safeFileName } from "@/lib/exporter";
import { pendingClaims, type Decision, type Decisions } from "@/lib/review";
import type { RunResult, Source, Step } from "@/lib/types";
import { BriefPanel } from "./brief-panel";
import { FlowView } from "./flow-view";
import { StepsView } from "./steps-view";
import { ReportView } from "./report-view";

const ONB_KEY = "researchteam:onboarded";
const readOnb = () => { try { return localStorage.getItem(ONB_KEY) === "1"; } catch { return false; } };

export function ResearchTeam() {
  const ai = useAISettings();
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
  const seen = useSyncExternalStore(() => () => {}, readOnb, () => true);
  const [override, setGuide] = useState<boolean | null>(null);
  const guide = override ?? !seen;
  const abort = useRef<AbortController | null>(null);
  const [runSources, setRunSources] = useState<Source[]>([]);

  const dismiss = () => { setGuide(false); try { localStorage.setItem(ONB_KEY, "1"); } catch { /* private mode */ } };
  const live = ai.mode === "byok";
  const needsKey = live && !ai.config;

  const start = async (override?: { topic: string; sources: Source[]; hypotheses: string[] }) => {
    const brief = override ?? { topic: topic.trim(), sources, hypotheses: parseHypotheses(hyp) };
    const errs = validateBrief(brief);
    if (live && !ai.config) errs.push("Paste your API key in the AI mode panel, or switch to Demo mode.");
    setErrors(errs);
    if (errs.length) return;
    abort.current?.abort();
    const ac = new AbortController(); abort.current = ac;
    setBusy(true); setRun(null); setRunErr(""); setDecisions({}); setConfirmed(false); setNote("");
    const cfg = ai.config;
    try {
      const res = await runPipeline(brief, {
        engine: cfg ? "live" : "demo", model: cfg?.model, signal: ac.signal, onStep: setSteps,
        ask: cfg ? (msgs) => completeChat(cfg, msgs, ac.signal) : undefined,
      });
      setRunSources(brief.sources);
      setRun(res); setSteps(res.steps);
      setNote(`Run finished: ${res.verdicts.filter((v) => v.status !== "supported").length} of ${res.verdicts.length} claims flagged for your review.`);
      setTimeout(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch (e) {
      const st = (e as { steps?: Step[] }).steps; if (st) setSteps(st);
      setRunErr(e instanceof Error && e.name === "AbortError" ? "Run cancelled." : e instanceof Error ? e.message : "The run failed.");
    } finally { setBusy(false); }
  };

  const loadSample = (andRun: boolean) => {
    setTopic(SAMPLE_BRIEF.topic); setSources(SAMPLE_BRIEF.sources); setHyp(SAMPLE_BRIEF.hypotheses.join("\n")); setErrors([]);
    dismiss();
    if (andRun && !live) void start({ ...SAMPLE_BRIEF });
    else if (andRun) setNote("Sample loaded. Add your API key, then press Run.");
  };
  const clearAll = () => { abort.current?.abort(); setTopic(""); setSources([]); setHyp(""); setSteps(null); setRun(null); setRunErr(""); setDecisions({}); setErrors([]); setNote("Cleared."); };

  const pending = useMemo(() => (run ? pendingClaims(run.report, run.verdicts, decisions, runSources) : []), [run, decisions, runSources]);
  const canExport = !!run && pending.length === 0 && reviewer.trim().length >= 2 && confirmed;
  const setDecision = (id: string, d: Decision | null) => {
    setConfirmed(false);
    setDecisions((p) => { const n = { ...p }; if (d) n[id] = d; else delete n[id]; return n; });
  };
  const md = () => run ? exportMarkdown(run, { topic, sources: runSources, hypotheses: [] }, decisions, reviewer, new Date().toISOString()) : "";
  const download = () => {
    const url = URL.createObjectURL(new Blob([md()], { type: "text/markdown;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `${safeFileName(run?.report.title ?? "report")}.md`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNote("Markdown file downloaded.");
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(md()); setNote("Markdown copied to the clipboard."); }
    catch { setNote("Copy is blocked in this browser. Use Download instead."); }
  };

  const counts: Record<string, string> = run ? {
    planner: `${run.plan.questions.length} questions`, researcher: `${run.findings.length} cited findings`,
    writer: `${run.report.sections.reduce((n, s) => n + s.claims.length, 0)} claims`,
    critic: `${run.verdicts.filter((v) => v.status !== "supported").length} flagged`,
  } : {};
  const callCount = 1 + (run?.plan.questions.length ?? 4) + 1 + 1;

  return (
    <div className="space-y-6">
      <div className="no-print grid grid-cols-[minmax(0,1fr)] items-center gap-6 border-b border-border pb-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div>
          <p className="eyebrow">Multi-agent research · human-reviewed</p>
          <h1 className="mt-2 text-4xl font-semibold leading-[1.1] sm:text-5xl">Research your team can <em className="text-accent not-italic underline decoration-1 underline-offset-4">audit</em>, line by line.</h1>
          <p className="mt-4 max-w-xl text-base text-muted-foreground">Hand the team a topic and your own source notes. A Planner, Researcher, Writer and Critic pass the work along in plain view, the Critic flags every claim your sources don&apos;t back up, and nothing is exported until you sign it off.</p>
        </div>
        <svg aria-hidden viewBox="0 0 320 180" className="hidden w-full max-w-sm justify-self-end lg:block">
          <g fill="none" stroke="var(--foreground)" strokeWidth="1.5"><rect x="8" y="8" width="304" height="164" rx="10" fill="var(--card)" /></g><g fill="none" stroke="var(--muted-foreground)" strokeWidth="3" strokeLinecap="round"><path d="M24 36h110M24 54h150M24 72h96M24 90h70" /></g><path d="M24 108h120" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 6" />
          <g fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round"><path className="draw" d="M70 130h40M150 130h40M230 130h30" /></g>
          <g>{[["P", 56], ["R", 130], ["W", 210], ["C", 280]].map(([l, x]) => (<g key={l as string}><circle cx={x as number} cy="130" r="16" fill={l === "C" ? "var(--accent)" : "var(--primary)"} /><text x={x as number} y="135" textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--primary-foreground)" fontFamily="var(--font-mono-src)">{l}</text></g>))}</g>
          <rect x="178" y="26" width="120" height="26" rx="13" fill="var(--bad-bg)" stroke="var(--bad-fg)" strokeWidth="1.5" /><text x="238" y="43" textAnchor="middle" fontSize="11" fill="var(--bad-fg)" fontFamily="var(--font-sans-src)">1 claim flagged</text>
        </svg>
      </div>

      <a href="#results" className="no-print inline-flex min-h-11 items-center text-sm font-medium text-accent underline underline-offset-4 lg:hidden">Jump to results ↓</a>
      {guide && (
        <section aria-labelledby="guide-h" className="no-print rise rounded-lg border border-border bg-muted/60 p-5">
          <p className="eyebrow">Sample dossier · fictional</p>
          <h2 id="guide-h" className="mt-1 text-xl font-semibold">Northfield &amp; Pike: should the agency adopt AI client reporting?</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
            <li>Load the sample: four fictional internal documents from Northfield &amp; Pike, a 40-person marketing agency, plus two assumptions the partners want tested.</li>
            <li>Watch four agents hand work over. Open any step to see its inputs and outputs.</li>
            <li>Resolve the flagged claims, enter your name, then export Markdown or print.</li>
          </ol>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button onClick={() => loadSample(true)} disabled={busy} className="min-h-11">Run the sample dossier</Button>
            <Button variant="ghost" onClick={dismiss} className="min-h-11">Dismiss guide</Button>
          </div>
        </section>
      )}

      <p role="status" aria-live="polite" className="no-print min-h-5 text-sm text-muted-foreground">{note}</p>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="no-print space-y-4">
          <BriefPanel topic={topic} setTopic={setTopic} sources={sources} setSources={setSources} hyp={hyp} setHyp={setHyp} errors={errors} disabled={busy} />
          <AIModePanel
            demoText="Demo mode is a rule-based engine that runs in your browser: no LLM, no key, no cost. It finds and quotes passages in your sources and checks claims by matching terms and figures. It does not write new prose, and nothing is faked or pre-recorded."
            liveText={`Live mode makes about ${callCount} model calls per run on your account (cost depends on source size).`} />
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => start()} disabled={busy || needsKey} aria-describedby="run-hint" className="min-h-11">{busy ? "Running…" : "Run the research team"}</Button>
            {busy && <Button variant="outline" onClick={() => abort.current?.abort()} className="min-h-11">Cancel</Button>}
            <Button variant="outline" onClick={() => loadSample(false)} disabled={busy} className="min-h-11">Load sample</Button>
            <Button variant="ghost" onClick={clearAll} disabled={busy} className="min-h-11">Clear all</Button>
            {!guide && <Button variant="ghost" onClick={() => setGuide(true)} className="min-h-11">Show guide</Button>}
          </div>
          <p id="run-hint" className="text-xs text-muted-foreground">{needsKey ? "Enter your API key above to run in live mode." : "Everything stays in this tab. Nothing is stored or uploaded; reloading clears your brief."}</p>
        </div>

        <div id="results" className="space-y-4">
          {!steps && !runErr && (
            <section className="no-print rounded-lg border border-dashed border-border p-6 text-center" aria-label="Results placeholder">
              <p className="font-medium">No run yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Load the sample or add your own topic and sources, then run the team. The handoffs, each agent&apos;s inputs and outputs, and the cited report will appear here.</p>
            </section>
          )}
          {busy && <p role="status" className="no-print text-sm font-medium">The team is working…</p>}
          {runErr && <p role="alert" className="no-print rounded-lg border border-red-600 p-3 text-sm font-medium text-red-700 dark:text-red-300">{runErr}</p>}
          {steps && (
            <section aria-labelledby="flow-h" className="no-print space-y-3">
              <h2 id="flow-h" className="text-xl font-semibold">2. Team run</h2>
              <FlowView steps={steps} counts={counts} />
              <StepsView steps={steps} />
            </section>
          )}
          {run && (
            <>
              <h2 className="no-print text-xl font-semibold">3. Review the report</h2>
              <p className="no-print text-sm text-muted-foreground">
                {pending.length === 0 ? "Every flagged claim has a decision." : `${pending.length} flagged claim${pending.length > 1 ? "s need" : " needs"} your decision (keep as unverified, remove, or edit).`}
              </p>
              <ReportView run={run} sources={runSources} decisions={decisions} setDecision={setDecision} />
              <section aria-labelledby="exp-h" className="no-print space-y-3 rounded-lg border border-border bg-card p-4">
                <h2 id="exp-h" className="text-xl font-semibold">4. Approve and export</h2>
                <label htmlFor="reviewer" className="block text-sm font-medium">Reviewed by</label>
                <input id="reviewer" value={reviewer} onChange={(e) => { setReviewer(e.target.value.slice(0, 60)); setConfirmed(false); }} className="min-h-11 w-full rounded-md border border-border bg-background px-3 py-2 text-sm" placeholder="Your name" autoComplete="off" />
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input type="checkbox" checked={confirmed} disabled={pending.length > 0 || reviewer.trim().length < 2} onChange={(e) => setConfirmed(e.target.checked)} className="size-5" />
                  I have reviewed this report and approve it for export.
                </label>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={download} disabled={!canExport} aria-describedby="exp-hint" className="min-h-11">Download Markdown</Button>
                  <Button variant="outline" onClick={copy} disabled={!canExport} aria-describedby="exp-hint" className="min-h-11">Copy Markdown</Button>
                  <Button variant="outline" onClick={() => window.print()} disabled={!canExport} aria-describedby="exp-hint" className="min-h-11">Print / save as PDF</Button>
                </div>
                <p id="exp-hint" className="text-xs text-muted-foreground">
                  {canExport ? "Ready. Kept-but-unverified claims are labelled in the export." : "Export unlocks when every flagged claim has a decision, you enter your name and tick the approval box."}
                </p>
              </section>
            </>
          )}
        </div>
      </div>
      <p className="sr-only">{AGENTS.length} agents</p>
    </div>
  );
}
