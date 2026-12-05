"use client";
import { useState } from "react";
import Link from "next/link";
import { Glyph } from "@/components/kit/glyph";
import { Empty } from "@/components/kit/primitives";
import { Workbench } from "@/components/workbench";
import { pendingOf } from "@/lib/dossiers";
import { useWorkspace } from "@/lib/workspace";
import { cn } from "@/lib/cn";

/** The reading desk: the dossier that most needs a person is open as a report; the others sit on the shelf above it. */
export function OverviewPage() {
  const w = useWorkspace();
  const [picked, setPicked] = useState<string | null>(null);
  // Order is fixed by age, so the shelf does not reshuffle while a decision is being made.
  const shelf = [...w.dossiers].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);
  const [first] = useState(() => (shelf.find((d) => pendingOf(d) > 0 && d.status === "in review") ?? shelf.find((d) => pendingOf(d) > 0) ?? shelf[0])?.id);
  const open = w.dossiers.find((d) => d.id === (picked ?? first)) ?? shelf[0];
  return (
    <>
      <h1 className="sr-only">Reading desk</h1>
      {!open ? <Empty title="Your desk is empty" body="Run the team on a topic and its report opens here." action={<Link href="/app/new/" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"><Glyph name="plus" size={16} />New brief</Link>} /> : (
        <>
          <div role="group" aria-label="Dossiers on your desk" className="no-print mb-6 flex snap-x gap-px overflow-x-auto border-y border-border bg-border">
            {shelf.map((d, i) => (
              <button key={d.id} aria-pressed={d.id === open.id} onClick={() => setPicked(d.id)}
                className={cn("flex min-h-16 w-56 shrink-0 snap-start flex-col items-start justify-between gap-1 px-3 py-2 text-left md:w-auto md:flex-1 md:shrink", d.id === open.id ? "bg-card shadow-[inset_0_3px_0_var(--primary)]" : "bg-background hover:bg-muted")}>
                <span className="line-clamp-2 font-display text-[15px] leading-snug">{d.topic}</span>
                <span className={cn("font-mono text-[11px]", pendingOf(d) ? "text-signal" : "text-muted-foreground")}>No. {String(shelf.length - i).padStart(2, "0")} · {pendingOf(d) ? `${pendingOf(d)} to decide` : d.status}</span>
              </button>))}
          </div>
          <Workbench key={open.id} dossierId={open.id} />
        </>
      )}
    </>
  );
}
