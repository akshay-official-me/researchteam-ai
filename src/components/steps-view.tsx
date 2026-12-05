import { AGENTS } from "@/lib/pipeline";
import type { Step } from "@/lib/types";
import { cn } from "@/lib/cn";

const LABEL: Record<Step["status"], string> = { pending: "Waiting", running: "Working", done: "Done", error: "Failed" };
const Pane = ({ label, text }: { label: string; text: string }) => (
  <div>
    <p className="kicker">{label}</p>
    <pre tabIndex={0} aria-label={`${label} text`} className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap break-words rounded bg-muted p-2 font-mono text-[11px]">{text || "—"}</pre>
  </div>
);

/** The agent run as one compact thread. Each step opens to what that agent received and handed on. Status is always text. */
export function StepsView({ steps, counts }: { steps: Step[]; counts: Record<string, string> }) {
  return (
    <ol aria-label="Agent handoffs" className="border-l border-foreground/30 pl-3">
      {steps.map((s, i) => (
        <li key={s.agent} className="relative">
          <span aria-hidden="true" className={cn("absolute -left-[1.1rem] top-4 size-2.5 rounded-full border border-primary", s.status === "done" ? "bg-primary" : s.status === "running" ? "pulse-dot bg-accent" : "bg-card")} />
          <details open={s.status === "error"}>
            <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-x-2 py-1.5 text-sm">
              <span className="font-display text-base font-semibold">{AGENTS[i].name}</span>
              <span className="text-xs text-muted-foreground">{s.status === "done" ? counts[s.agent] ?? LABEL.done : LABEL[s.status]}</span>
              <span className="sr-only">: inputs and outputs</span>
            </summary>
            <div className="space-y-2 pb-3">
              <p className="text-xs text-muted-foreground">{AGENTS[i].role}</p>
              <Pane label="Input received" text={s.input} />
              <Pane label={`Handed to next step (${s.handoff})`} text={s.output} />
              {s.error && <p className="text-sm font-medium text-red-700 dark:text-red-300">Error: {s.error}</p>}
            </div>
          </details>
        </li>
      ))}
    </ol>
  );
}
