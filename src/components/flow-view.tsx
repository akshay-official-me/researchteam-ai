import { AGENTS } from "@/lib/pipeline";
import type { Step } from "@/lib/types";
import { AGENT_ICONS } from "@/components/kit/icons";
import { cn } from "@/lib/cn";

const LABEL: Record<Step["status"], string> = { pending: "Waiting", running: "Working", done: "Done", error: "Failed" };

/** Visible handoffs: who passed what to whom. Status is always text, never colour alone. */
export function FlowView({ steps, counts }: { steps: Step[]; counts: Record<string, string> }) {
  return (
    <ol aria-label="Agent handoffs" className="flex flex-col">
      {AGENTS.map((a, i) => {
        const s = steps[i];
        const Icon = AGENT_ICONS[a.id];
        return (
          <li key={a.id} className="rise flex flex-col items-stretch" style={{ animationDelay: `${i * 60}ms` }}>
            <div className={cn("rounded-lg border bg-card p-3 transition-colors duration-200", s.status === "running" ? "border-primary" : s.status === "error" ? "border-accent" : "border-border")}>
              <div className="flex items-center gap-2">
                <span className={cn("flex size-8 items-center justify-center rounded-md", s.status === "done" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground")}><Icon /></span>
                <div className="min-w-0">
                  <p className="font-display text-base font-semibold leading-tight">{a.name}</p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    {s.status === "running" && <span aria-hidden className="pulse-dot inline-block size-2 rounded-full bg-accent" />}
                    {s.status === "done" ? "✓ " : s.status === "error" ? "✕ " : ""}{LABEL[s.status]}
                  </p>
                </div>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{a.role}</p>
            </div>
            {i < AGENTS.length - 1 && (
              <p className="flex items-center gap-3 py-1 pl-6 text-xs text-muted-foreground" aria-label={`Handoff from ${a.name} to ${AGENTS[i + 1].name}: ${counts[a.id] ?? a.handoffTo}`}>
                <svg aria-hidden width="14" height="28" viewBox="0 0 14 28"><path className={s.status === "done" ? "draw" : ""} d="M7 1v23M2 19l5 5 5-5" fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={s.status === "done" ? undefined : "3 4"} /></svg>
                <span className="font-mono text-[11px]">{counts[a.id] ?? a.handoffTo}</span>
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
