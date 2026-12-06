"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Card, Badge } from "@/components/kit/ui";
import { Empty, PageHeader, dt, inputCls } from "@/components/kit/primitives";
import { useWorkspace } from "@/lib/workspace";

export function RunsPage() {
  const w = useWorkspace();
  const [eng, setEng] = useState("all");
  const rows = useMemo(() => w.dossiers.flatMap((d) => d.runs.map((r, i) => ({ ...r, d, i }))).filter((r) => eng === "all" || r.engine === eng).sort((a, b) => b.at - a.at), [w.dossiers, eng]);
  return (
    <>
      <PageHeader title="Run history" lede="Every run of the team, newest first. Re-running an edited brief adds a row here and keeps the dossier." actions={<div><label htmlFor="eg" className="kicker mr-2">Engine</label><select id="eg" value={eng} onChange={(e) => setEng(e.target.value)} className={inputCls}><option value="all">All</option><option value="demo">Demo</option><option value="live">Live</option></select></div>} />
      <Card>
        {rows.length === 0 ? <Empty title="No runs yet" body="Run the team on a brief and it is logged here." action={<Link href="/app/new/" className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">New research</Link>} /> : (
          <div role="region" aria-label="Run history table">
            <table className="w-full text-left text-sm max-md:block"><caption className="sr-only">Runs across all dossiers</caption>
              <thead className="max-md:sr-only"><tr className="kicker"><th scope="col" className="py-2 pr-3">When</th><th scope="col" className="pr-3">Dossier</th><th scope="col" className="pr-3">Engine</th><th scope="col" className="pr-3">Flagged</th><th scope="col">Time</th></tr></thead>
              <tbody className="max-md:block">{rows.map((r) => (
                <tr key={`${r.d.id}-${r.at}-${r.i}`} className="border-t border-border max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-x-3 max-md:py-2"><td className="whitespace-nowrap py-2 pr-3 max-md:py-0 max-md:text-xs max-md:text-muted-foreground">{dt(r.at)}</td>
                  <td className="pr-3 max-md:order-first max-md:w-full"><Link href={`/app/dossier/?id=${r.d.id}`} className="inline-flex min-h-11 items-center underline underline-offset-2">{r.d.title}</Link></td>
                  <td className="pr-3"><Badge>{r.engine}</Badge></td><td className="pr-3 tabular-nums max-md:text-xs">{r.flagged} of {r.total}<span className="md:hidden"> flagged</span></td><td className="tabular-nums max-md:text-xs">{r.ms} ms</td></tr>))}</tbody></table>
          </div>)}
      </Card>
    </>
  );
}
