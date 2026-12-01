import { AGENTS } from "@/lib/pipeline";
import type { Step } from "@/lib/types";

const Pane = ({ label, text }: { label: string; text: string }) => (
  <div>
    <p className="eyebrow">{label}</p>
    <pre tabIndex={0} aria-label={`${label} text`} className="mt-1 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-muted p-2 font-mono text-xs">{text || "—"}</pre>
  </div>
);

export function StepsView({ steps }: { steps: Step[] }) {
  return (
    <div className="space-y-2">
      {steps.map((s, i) => (
        <details key={s.agent} className="rounded-lg border border-border bg-card" open={s.status === "error"}>
          <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm font-medium">
            <span>{i + 1}. {AGENTS[i].name}: inputs and outputs</span>
            <span className="text-xs text-muted-foreground">{s.status}</span>
          </summary>
          <div className="grid gap-3 border-t border-border p-3 md:grid-cols-2">
            <Pane label="Input received" text={s.input} />
            <Pane label={`Output handed to next step (${s.handoff})`} text={s.output} />
            {s.error && <p className="text-sm font-medium text-red-700 md:col-span-2 dark:text-red-300">Error: {s.error}</p>}
          </div>
        </details>
      ))}
    </div>
  );
}
