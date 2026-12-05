"use client";
import { effective, type Decisions } from "@/lib/review";
import type { RunResult, Source } from "@/lib/types";
import { cn } from "@/lib/cn";

const TONE = { supported: "bg-[var(--chart-2)]", weak: "hatch-warn", unsupported: "bg-signal" } as const;
const WORD = { supported: "supported", weak: "weak evidence", unsupported: "not supported" } as const;

/** The report at a glance: one bar per claim in reading order. A bar jumps to its claim; decided claims are outlined. */
export function EvidenceStrip({ run, sources, decisions }: { run: RunResult; sources: Source[]; decisions: Decisions }) {
  const claims = run.report.sections.flatMap((s) => s.claims);
  return (
    <ol aria-label="Claims at a glance" className="flex w-full flex-wrap gap-1">
      {claims.map((c, i) => {
        const d = decisions[c.id];
        const e = effective(c, run.verdicts.find((v) => v.claimId === c.id), d, sources);
        const name = `Claim ${i + 1}: ${WORD[e.verdict.status]}${d ? ", decided" : ""}`;
        return (
          <li key={c.id} className="min-w-11 flex-1">
            <a href={`#claim-${c.id}`} aria-label={name} title={name} className="group flex h-11 items-center">
              <span className={cn("grow-in block h-2.5 w-full rounded-[2px] transition-[height,opacity] duration-200 group-hover:h-5 group-focus-visible:h-5", TONE[e.verdict.status], d && "opacity-45 outline outline-1 outline-offset-1 outline-foreground", d?.action === "remove" && "!bg-border")} style={{ animationDelay: `${i * 45}ms` }} />
            </a>
          </li>
        );
      })}
    </ol>
  );
}
