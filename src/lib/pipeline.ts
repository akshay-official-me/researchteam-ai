import type { Brief, Engine, RunResult, Step, AgentId } from "./types";
import { demoCritic, demoPlan, demoResearch, demoWrite } from "./heuristic";
import { liveCritic, livePlan, liveResearch, liveWrite, type Ask } from "./live";

export const AGENTS: { id: AgentId; name: string; role: string; handoffTo: string }[] = [
  { id: "planner", name: "Planner", role: "Turns the topic into research questions", handoffTo: "research questions" },
  { id: "researcher", name: "Researcher", role: "Finds evidence in your sources", handoffTo: "cited findings" },
  { id: "writer", name: "Writer", role: "Drafts the report from the findings only", handoffTo: "draft report" },
  { id: "critic", name: "Critic", role: "Checks every claim against its cited source", handoffTo: "verdicts for human review" },
];

const initial = (brief: Brief): Step[] => AGENTS.map((a, i) => ({
  agent: a.id, status: "pending", handoff: a.handoffTo, output: "",
  input: i === 0 ? `Topic: ${brief.topic}\n${brief.sources.length} source(s): ${brief.sources.map((s) => s.id).join(", ")}${brief.hypotheses.length ? `\n${brief.hypotheses.length} hypothesis(es) to test` : ""}` : "",
}));

export type RunOpts = { engine: Engine; ask?: Ask; model?: string; onStep?: (steps: Step[]) => void; signal?: AbortSignal; /** ms to pause between agents so the UI can show the handoffs (demo runs are otherwise instant) */ pace?: number };

export async function runPipeline(brief: Brief, o: RunOpts): Promise<RunResult> {
  const steps = initial(brief);
  const emit = () => o.onStep?.(steps.map((s) => ({ ...s })));
  const live = o.engine === "live";
  if (live && !o.ask) throw new Error("Live mode needs an API key");
  const check = () => { if (o.signal?.aborted) throw new DOMException("Run cancelled", "AbortError"); };
  const pause = () => (o.pace ? new Promise<void>((r) => setTimeout(r, o.pace)) : undefined);
  const begin = async (i: number, input?: string) => { if (input) steps[i].input = input; steps[i].status = "running"; emit(); await pause(); check(); };
  const finish = (i: number, output: string) => { steps[i].status = "done"; steps[i].output = output; emit(); };
  let i = 0;
  try {
    await begin(0);
    const plan = live ? await livePlan(o.ask!, brief.topic, brief.sources) : demoPlan(brief.topic, brief.sources);
    finish(0, plan.questions.map((q) => `${q.id}: ${q.question}`).join("\n"));

    i = 1;
    await begin(1, plan.questions.map((q) => `${q.id}: ${q.question}`).join("\n"));
    let findings, note = "";
    if (live) { const r = await liveResearch(o.ask!, plan, brief.sources); findings = r.findings; if (r.dropped) note = `\n(${r.dropped} model quote(s) dropped: not found verbatim in the sources)`; }
    else findings = demoResearch(plan, brief.topic, brief.sources);
    if (findings.length === 0) throw new Error("No relevant passages found in the sources for these questions. Add more detailed sources.");
    const fText = findings.map((f) => `${f.qid} [${f.sourceId}] "${f.quote}"`).join("\n");
    finish(1, fText + note);

    i = 2;
    await begin(2, fText);
    const report = live ? await liveWrite(o.ask!, brief.topic, plan, findings, brief.hypotheses, brief.sources) : demoWrite(brief.topic, plan, findings, brief.hypotheses, brief.sources);
    const rText = report.sections.map((s) => `## ${s.heading}\n${s.claims.map((c) => `- ${c.text} ${c.cites.map((x) => `[${x}]`).join("")}`).join("\n")}`).join("\n");
    finish(2, rText);

    i = 3;
    await begin(3, rText);
    const verdicts = live ? await liveCritic(o.ask!, report, brief.sources) : demoCritic(report, brief.sources);
    const cnt = (s: string) => verdicts.filter((v) => v.status === s).length;
    finish(3, `${cnt("supported")} supported, ${cnt("weak")} weak, ${cnt("unsupported")} unsupported of ${verdicts.length} claims\n` + verdicts.filter((v) => v.status !== "supported").map((v) => `${v.claimId} ${v.status}: ${v.reason}`).join("\n"));
    return { engine: o.engine, model: o.model, plan, findings, report, verdicts, steps: steps.map((s) => ({ ...s })) };
  } catch (e) {
    steps[i].status = "error";
    steps[i].error = e instanceof DOMException && e.name === "AbortError" ? "Run cancelled." : e instanceof Error ? e.message : "Unknown error";
    emit();
    throw Object.assign(e instanceof Error ? e : new Error("Run failed"), { steps: steps.map((s) => ({ ...s })) });
  }
}
