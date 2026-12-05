"use client";
/* eslint-disable react-hooks/purity -- client-only demo state reads the clock */
import { useMemo, useState } from "react";
import { Card } from "@/components/kit/ui";
import { PageHeader, Stat, inputCls } from "@/components/kit/primitives";
import { ResultChart } from "@/components/result-chart";
import { weekSplit } from "@/lib/stats";
import { useWorkspace } from "@/lib/workspace";

const day = (t: number) => new Date(t).toISOString().slice(0, 10);
function group<T>(items: T[], key: (x: T) => string) { const m = new Map<string, number>(); items.forEach((x) => m.set(key(x), (m.get(key(x)) ?? 0) + 1)); return m; }
const top = (m: Map<string, number>, n = 6) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => [k, v] as unknown[]);

function Fig({ title, takeaway, rows, type, x, y }: { title: string; takeaway: string; rows: unknown[][]; type: "bar" | "line" | "area"; x: string; y: string }) {
  return (
    <Card><h2 className="text-base font-semibold">{title}</h2><p className="text-xs text-muted-foreground">{takeaway}</p>
      {rows.length ? <ResultChart spec={{ type, x: 0, y: 1 }} rows={rows} xLabel={x} yLabel={y} /> : <p className="mt-3 text-sm text-muted-foreground">Not enough activity yet.</p>}
      <details className="mt-1"><summary className="min-h-11 cursor-pointer py-2.5 text-xs text-muted-foreground">Show the numbers</summary>
        <div tabIndex={0} role="region" aria-label={`${title} data`} className="max-h-48 overflow-auto"><table className="w-full text-left text-xs"><caption className="sr-only">{title}</caption><thead><tr><th scope="col" className="px-2 py-1">{x}</th><th scope="col" className="px-2 py-1">{y}</th></tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-border"><td className="px-2 py-1">{String(r[0])}</td><td className="px-2 py-1 tabular-nums">{String(r[1])}</td></tr>)}</tbody></table></div></details>
    </Card>
  );
}

/** Built from this workspace's own activity log and dossiers: run volume, who runs, flagged-claim rate, review outcomes. */
export function AnalyticsPage() {
  const w = useWorkspace();
  const [range, setRange] = useState(30);
  const runs = useMemo(() => w.activity.filter((a) => a.kind === "run" && a.at > Date.now() - range * 864e5), [w.activity, range]);
  const days = useMemo(() => { const m = group(runs, (a) => day(a.at)); const out: unknown[][] = []; for (let i = range - 1; i >= 0; i--) { const d = day(Date.now() - i * 864e5); out.push([new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }), m.get(d) ?? 0]); } return out; }, [runs, range]);
  const byPerson = top(group(runs, (a) => a.actor.split(" ")[0]));
  const byEngine = top(group(runs, (a) => (a.source === "live" ? "Live (own key)" : "Demo engine")));
  const status = top(group(w.dossiers, (d) => d.status));
  const flagRate = w.dossiers.filter((d) => d.run).map((d) => [d.title.slice(0, 22), Math.round((100 * (d.run!.verdicts.filter((v) => v.status !== "supported").length)) / Math.max(1, d.run!.verdicts.length))] as unknown[]);
  const demoRuns = runs.filter((a) => a.source !== "live"), liveRuns = runs.filter((a) => a.source === "live");
  const mean = (l: typeof runs) => Math.round(l.reduce((s, a) => s + (a.ms ?? 0), 0) / l.length);
  const reviews = w.activity.filter((a) => a.kind === "review" && a.at > Date.now() - range * 864e5).length;
  const peak = [...days].sort((a, b) => Number(b[1]) - Number(a[1]))[0];
  return (
    <>
      <PageHeader title="Analytics" lede="Computed from this workspace's own activity log and dossiers (sample history plus whatever you do here)." actions={
        <div><label htmlFor="rg" className="kicker mr-2">Range</label><select id="rg" value={range} onChange={(e) => setRange(Number(e.target.value))} className={inputCls}><option value={7}>7 days</option><option value={14}>14 days</option><option value={30}>30 days</option></select></div>} />
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Runs" value={runs.length} note={`last ${range} days`} /><Stat label="Average demo run time" value={demoRuns.length ? `${mean(demoRuns)} ms` : "n/a"} note={liveRuns.length ? `live runs: ${(mean(liveRuns) / 1000).toFixed(1)} s average` : "no live runs in range"} />
          <Stat label="Reviews approved" value={reviews} note="human sign-offs" /><Stat label="Busiest day" value={peak ? String(peak[0]) : "n/a"} note={peak ? `${peak[1]} runs` : ""} />
        </div>
        <Fig title="Is research volume growing?" takeaway={`${runs.length} runs over ${range} days. ${weekSplit(runs.map((a) => a.at), range, Date.now())}`} rows={days} type="area" x="day" y="runs" />
        <div className="grid gap-4 md:grid-cols-2">
          <Fig title="Who runs the most research?" takeaway={byPerson[0] ? `${byPerson[0][0]} leads with ${byPerson[0][1]} runs.` : "No runs yet."} rows={byPerson} type="bar" x="person" y="runs" />
          <Fig title="Which engine did the work?" takeaway="Share of runs on the demo engine vs a live model with your own key." rows={byEngine} type="bar" x="engine" y="runs" />
          <Fig title="Where do dossiers stand?" takeaway="Count of dossiers by review status." rows={status} type="bar" x="status" y="dossiers" />
          <Fig title="How many claims get flagged?" takeaway="Percent of each dossier's claims the Critic flagged as weak or unsupported." rows={flagRate} type="bar" x="dossier" y="% flagged" />
        </div>
      </div>
    </>
  );
}
