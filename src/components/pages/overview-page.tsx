"use client";
import Link from "next/link";
import { Card, Badge } from "@/components/kit/ui";
import { Glyph } from "@/components/kit/glyph";
import { PageHeader, Stat, ago } from "@/components/kit/primitives";
import { claimCount, flaggedOf, pendingOf } from "@/lib/dossiers";
import { useWorkspace } from "@/lib/workspace";

export function OverviewPage() {
  const w = useWorkspace();
  const pend = w.dossiers.filter((d) => pendingOf(d) > 0);
  const claims = w.dossiers.reduce((n, d) => n + claimCount(d.run), 0), flagged = w.dossiers.reduce((n, d) => n + flaggedOf(d.run), 0);
  const approved = w.dossiers.filter((d) => d.status === "approved").length;
  return (
    <>
      <PageHeader title={`Good day, ${w.session?.name.split(" ")[0] ?? ""}`} lede={`${w.prefs.workspace} · sample workspace. What needs review, and what to research next.`} actions={<Link href="/app/new/" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"><Glyph name="plus" size={16} />New research</Link>} />
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Dossiers" value={w.dossiers.length} note={`${approved} approved`} /><Stat label="Waiting for review" value={pend.length} note="flagged claims need a decision" />
          <Stat label="Claims checked" value={claims} note="by the Critic agent" /><Stat label="Flagged rate" value={claims ? `${Math.round((100 * flagged) / claims)}%` : "n/a"} note="weak or unsupported" />
        </div>
        <Card>
          <h2 className="text-lg font-semibold">Needs your review</h2>
          {pend.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Nothing is waiting. Every flagged claim has a decision.</p> : (
            <ul className="mt-2 divide-y divide-border">{pend.map((d) => <li key={d.id}><Link href={`/app/dossier/?id=${d.id}`} className="flex min-h-11 flex-wrap items-center justify-between gap-2 py-2 text-sm hover:bg-muted"><span className="min-w-0 [overflow-wrap:anywhere]">{d.title}</span><Badge>{pendingOf(d)} to review</Badge></Link></li>)}</ul>)}
        </Card>
        <Card>
          <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Recent activity</h2><Link className="min-h-11 py-2.5 text-sm underline underline-offset-2" href="/app/activity/">All activity</Link></div>
          <ul className="mt-2 divide-y divide-border">{w.activity.slice(0, 5).map((a) => (
            <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-x-3 py-2 text-sm"><span className="min-w-0 [overflow-wrap:anywhere]"><strong className="font-medium">{a.actor.split(" ")[0]}</strong> · {a.target}</span><span className="kicker shrink-0">{ago(a.at)}</span></li>))}</ul>
        </Card>
      </div>
    </>
  );
}
