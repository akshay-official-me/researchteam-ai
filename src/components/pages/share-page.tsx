"use client";
/* eslint-disable react-hooks/set-state-in-effect -- reads the share hash once on the client (static export) */
import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/kit/icons";
import { ThemeToggle } from "@/components/kit/theme-toggle";
import { ErrorBox, Skeleton } from "@/components/kit/primitives";
import { ReportView } from "@/components/report-view";
import { decodeShare } from "@/lib/dossiers";
import { runPipeline } from "@/lib/pipeline";
import type { Brief, RunResult } from "@/lib/types";

/** Read-only public view: the link carries the brief only; this tab re-runs the demo engine, so no result is trusted from the link. */
export function SharePage() {
  const [state, setState] = useState<{ brief: Brief; run: RunResult } | null | undefined>(undefined);
  useEffect(() => {
    const brief = decodeShare(window.location.hash);
    if (!brief || !brief.sources.length) { setState(null); return; }
    runPipeline(brief, { engine: "demo" }).then((run) => setState({ brief, run }), () => setState(null));
  }, []);
  return (
    <>
      <header className="border-b-2 border-foreground/80"><div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3"><Link href="/" className="flex min-h-11 items-center gap-2"><Logo /><span className="font-display text-lg font-semibold">ResearchTeam</span></Link><div className="flex items-center gap-2"><Link href="/signin/" className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">Open the demo workspace</Link><ThemeToggle /></div></div></header>
      <main id="main" className="mx-auto max-w-4xl px-4 py-8">
        <p className="kicker">Shared brief · read-only</p>
        <h1 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">{state ? state.run.report.title : "Shared research"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">The link carries the brief only. This page re-runs the rule-based demo engine in your browser; claims here are not human-reviewed.</p>
        <div className="mt-6">
          {state === undefined && <Skeleton className="h-64 w-full" />}
          {state === null && <ErrorBox>This share link is empty or damaged. Ask the sender to copy it again.</ErrorBox>}
          {state && <ReportView run={state.run} sources={state.brief.sources} decisions={{}} setDecision={() => {}} />}
        </div>
      </main>
    </>
  );
}
