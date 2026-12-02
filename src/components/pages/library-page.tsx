"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Button, Card, Badge } from "@/components/kit/ui";
import { Glyph } from "@/components/kit/glyph";
import { Empty, PageHeader, ago, inputCls } from "@/components/kit/primitives";
import { toCSV } from "@/lib/csv";
import { claimCount, flaggedOf, pendingOf, search } from "@/lib/dossiers";
import { useWorkspace } from "@/lib/workspace";

const dl = (name: string, text: string, type = "text/csv") => { const u = URL.createObjectURL(new Blob([text], { type })); const a = document.createElement("a"); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };

export function LibraryPage() {
  const w = useWorkspace();
  const [q, setQ] = useState(""); const [status, setStatus] = useState("all"); const [tag, setTag] = useState("all"); const [sort, setSort] = useState("new"); const [starOnly, setStarOnly] = useState(false);
  const [sel, setSel] = useState<string[]>([]);
  const tags = useMemo(() => [...new Set(w.dossiers.flatMap((d) => d.tags))].sort(), [w.dossiers]);
  const shown = useMemo(() => {
    const f = search(w.dossiers, q).filter((d) => (status === "all" || d.status === status) && (tag === "all" || d.tags.includes(tag)) && (!starOnly || d.starred));
    return [...f].sort((a, b) => sort === "az" ? a.title.localeCompare(b.title) : sort === "old" ? a.updatedAt - b.updatedAt : sort === "flag" ? flaggedOf(b.run) - flaggedOf(a.run) : b.updatedAt - a.updatedAt);
  }, [w.dossiers, q, status, tag, sort, starOnly]);
  const ids = shown.map((d) => d.id); const allOn = ids.length > 0 && ids.every((i) => sel.includes(i));
  const act = sel.filter((i) => ids.includes(i)); const hidden = sel.length - act.length; // bulk actions never touch rows you cannot see
  const remove = () => { const gone = w.removeDossiers(act); w.log("dossier", `Deleted ${gone.length} dossier${gone.length === 1 ? "" : "s"}`); w.toast(`Deleted ${gone.length} dossier${gone.length === 1 ? "" : "s"}.`, "ok", () => w.restoreDossiers(gone)); setSel(sel.filter((i) => !act.includes(i))); };
  const exportSel = () => { const list = act.length ? shown.filter((d) => act.includes(d.id)) : shown; dl("researchteam-library.csv", toCSV(["title", "status", "tags", "sources", "claims", "flagged", "reviewer", "updated"], list.map((d) => [d.title, d.status, d.tags.join("; "), d.sources.length, claimCount(d.run), flaggedOf(d.run), d.reviewer, new Date(d.updatedAt).toISOString()]))); w.log("export", `Exported ${list.length} dossiers as CSV`); w.toast(`Exported ${list.length} rows.`); };
  const tagSel = () => { const t = window.prompt("Tag to add to the selected dossiers"); if (!t?.trim()) return; const tg = t.trim().slice(0, 24).toLowerCase(); act.forEach((id) => { const d = w.dossiers.find((x) => x.id === id); if (d && !d.tags.includes(tg)) w.patchDossier(id, { tags: [...d.tags, tg] }); }); w.toast(`Tagged ${act.length} with “${tg}”.`); };
  return (
    <>
      <PageHeader title="Library" lede="Every dossier your team has run, kept in this browser. Search, filter, sort and act on many at once." actions={<Link href="/app/new/" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"><Glyph name="plus" size={16} />New research</Link>} />
      <Card>
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-48 flex-1"><label htmlFor="lq" className="kicker">Search</label><input id="lq" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, topic, tag, source…" className={`${inputCls} mt-1 w-full`} /></div>
          <div><label htmlFor="ls" className="kicker">Status</label><select id="ls" value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputCls} mt-1 block`}><option value="all">All</option><option value="draft">Draft</option><option value="in review">In review</option><option value="approved">Approved</option></select></div>
          <div><label htmlFor="lt" className="kicker">Tag</label><select id="lt" value={tag} onChange={(e) => setTag(e.target.value)} className={`${inputCls} mt-1 block`}><option value="all">All tags</option>{tags.map((t) => <option key={t}>{t}</option>)}</select></div>
          <div><label htmlFor="lo" className="kicker">Sort</label><select id="lo" value={sort} onChange={(e) => setSort(e.target.value)} className={`${inputCls} mt-1 block`}><option value="new">Recently updated</option><option value="old">Oldest</option><option value="az">A to Z</option><option value="flag">Most flagged</option></select></div>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={starOnly} onChange={(e) => setStarOnly(e.target.checked)} />Starred only</label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3" role="toolbar" aria-label="Bulk actions">
          <label className="inline-flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={allOn} onChange={() => setSel(allOn ? [] : ids)} aria-label="Select all shown" />{act.length ? `${act.length} selected` : `${shown.length} shown`}{hidden > 0 && ` (${hidden} hidden by filters, not affected)`}</label>
          <Button variant="outline" onClick={exportSel} disabled={!shown.length}><Glyph name="download" size={16} />Export CSV</Button>
          <Button variant="outline" onClick={tagSel} disabled={!act.length}>Add tag</Button>
          <Button variant="outline" onClick={remove} disabled={!act.length}><Glyph name="trash" size={16} />Delete</Button>
        </div>
        {shown.length === 0 ? (
          <div className="mt-4"><Empty title={w.dossiers.length ? "Nothing matches those filters" : "No dossiers yet"} body={w.dossiers.length ? "Clear the search or pick another status." : "Run the team on a topic and its dossier is saved here."} action={w.dossiers.length ? <Button variant="outline" onClick={() => { setQ(""); setStatus("all"); setTag("all"); setStarOnly(false); }}>Clear filters</Button> : <Link href="/app/new/" className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">Start research</Link>} /></div>
        ) : (
          <ul className="mt-2 divide-y divide-border" data-testid="library-list">{shown.map((d) => (
            <li key={d.id} className="flex items-center gap-2">
              <input type="checkbox" className="size-5 shrink-0" checked={sel.includes(d.id)} onChange={() => setSel(sel.includes(d.id) ? sel.filter((i) => i !== d.id) : [...sel, d.id])} aria-label={`Select: ${d.title.slice(0, 60)}`} />
              <button onClick={() => w.patchDossier(d.id, { starred: !d.starred })} aria-pressed={d.starred} aria-label={`${d.starred ? "Unstar" : "Star"} ${d.title.slice(0, 40)}`} className={`inline-flex size-11 shrink-0 items-center justify-center ${d.starred ? "text-accent" : "text-muted-foreground"}`}><Glyph name="star" size={18} /></button>
              <Link href={`/app/dossier/?id=${d.id}`} className="min-h-11 min-w-0 flex-1 py-2"><span className="block text-sm font-medium [overflow-wrap:anywhere]">{d.title}</span>
                <span className="kicker">{d.sample ? "Sample · " : ""}{d.sources.length} sources · {claimCount(d.run)} claims · {flaggedOf(d.run)} flagged · {ago(d.updatedAt)}{d.tags.length ? ` · ${d.tags.join(", ")}` : ""}</span>
                <span className="mt-1 block sm:hidden"><Badge>{pendingOf(d) > 0 ? `${pendingOf(d)} to review` : d.status}</Badge></span></Link>
              <span className="hidden sm:block"><Badge>{pendingOf(d) > 0 ? `${pendingOf(d)} to review` : d.status}</Badge></span>
            </li>))}</ul>
        )}
      </Card>
    </>
  );
}
