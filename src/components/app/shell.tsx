"use client";
/* eslint-disable react-hooks/set-state-in-effect -- client-only demo state: time reads and effect-driven resets are intentional (static export, no SSR data) */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/kit/icons";
import { Glyph } from "@/components/kit/glyph";
import { ThemeToggle } from "@/components/kit/theme-toggle";
import { Button } from "@/components/kit/ui";
import { Modal, Skeleton, ago, useDialogFocus } from "@/components/kit/primitives";
import { CrumbContext } from "./crumb";
import { pendingOf } from "@/lib/dossiers";
import { useWorkspace } from "@/lib/workspace";
import { CommandPalette } from "./palette";
import { NAV, labelFor } from "./nav";

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const w = useWorkspace();
  return (
    <nav aria-label="Workspace" className="flex-1 overflow-y-auto px-2 pb-4">
      {NAV.map((g) => (
        <div key={g.group} className="mt-4 first:mt-0">
          <p className="kicker px-3 pb-1">{g.group}</p>
          <ul>{g.items.map((n) => (
            <li key={n.href}><Link href={n.href} onClick={onNavigate} aria-current={(n.href === "/app/" ? path === "/app/" || path === "/app" : path.startsWith(n.href.slice(0, -1))) ? "page" : undefined}
              className="nav-link flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-foreground hover:bg-muted"><Glyph name={n.icon} className="shrink-0" />{n.label}
              {n.href === "/app/library/" && w.dossiers.some((d) => pendingOf(d) > 0) && <span className="ml-auto rounded-sm bg-signal px-1.5 font-mono text-[10px] text-background" aria-label="Dossiers need review">REVIEW</span>}
            </Link></li>
          ))}</ul>
        </div>
      ))}
    </nav>
  );
}

function Bell() {
  const w = useWorkspace();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const unread = w.notes.filter((n) => !n.read).length;
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div ref={box} className="relative">
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="dialog" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-foreground/25 bg-card hover:bg-muted">
        <Glyph name="bell" />{unread > 0 && <span className="absolute right-1.5 top-1.5 min-w-4 rounded-full bg-signal px-1 text-center font-mono text-[10px] leading-4 text-background">{unread}</span>}
      </button>
      {open && (
        <div role="dialog" aria-label="Notifications" className="rise absolute right-0 z-40 mt-2 w-[min(22rem,calc(100vw-1.5rem))] rounded-lg border border-border border-t-2 border-t-signal bg-card shadow-xl">
          <div className="flex items-center justify-between border-b border-border px-3 py-2"><p className="font-display font-semibold">Notifications</p>
            <button className="min-h-11 px-2 text-xs underline-offset-2 hover:underline disabled:opacity-50" disabled={!unread} onClick={() => w.markNotes(true)}>Mark all read</button></div>
          <ul className="max-h-80 overflow-auto">
            {w.notes.length === 0 && <li className="p-6 text-center text-sm text-muted-foreground">You are all caught up.</li>}
            {w.notes.map((n) => (
              <li key={n.id} className="border-b border-border last:border-0">
                <Link href={n.href ?? "/app/"} onClick={() => { w.markNotes(true, n.id); setOpen(false); }} className="flex gap-2 px-3 py-2.5 hover:bg-muted">
                  <span aria-hidden="true" className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-signal"}`} />
                  <span className="min-w-0"><span className="block text-sm font-medium">{n.title}{!n.read && <span className="sr-only"> (unread)</span>}</span><span className="block text-xs text-muted-foreground">{n.body}</span><span className="kicker">{ago(n.at)}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Toasts() {
  const { toasts, dismiss } = useWorkspace();
  return (
    <div className="app-chrome pointer-events-none fixed bottom-4 left-1/2 z-[60] flex w-[min(26rem,calc(100vw-1.5rem))] -translate-x-1/2 flex-col gap-2" role="region" aria-label="Notifications toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} role={t.kind === "error" ? "alert" : "status"} className={`rise pointer-events-auto flex items-center gap-3 rounded-lg border bg-card px-3 py-2 text-sm shadow-lg ${t.kind === "error" ? "border-red-500/60" : "border-border"} border-l-4 ${t.kind === "error" ? "border-l-red-500" : "border-l-accent"}`}>
          <span className="min-w-0 flex-1">{t.msg}</span>
          {t.undo && <button className="min-h-11 px-2 font-medium underline" onClick={() => { t.undo?.(); dismiss(t.id); }}>Undo</button>}
          <button aria-label="Dismiss" onClick={() => dismiss(t.id)} className="inline-flex min-h-11 min-w-11 items-center justify-center"><Glyph name="close" size={14} /></button>
        </div>
      ))}
    </div>
  );
}

function Onboarding() {
  const w = useWorkspace();
  const r = useRouter();
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState("Test a business decision");
  const open = w.ready && !w.onboarded;
  const finish = (go: string) => { w.setOnboarded(true); w.log("settings", "Finished workspace setup", { detail: goal }); r.push(go); };
  const goals = ["Test a business decision", "Compare vendors or tools", "Summarise internal documents", "Just look around"];
  return (
    <Modal open={open} onClose={() => w.setOnboarded(true)} title={`Welcome to ResearchTeam, ${w.session?.name.split(" ")[0] ?? ""}`}>
      <p className="kicker">Step {step + 1} of 3</p>
      {step === 0 && (<>
        <p className="mt-2 text-sm">What will you research first? This only tailors the tips; you can change it any time.</p>
        <div role="radiogroup" aria-label="Goal" className="mt-3 grid gap-2">{goals.map((g) => (
          <button key={g} role="radio" aria-checked={goal === g} onClick={() => setGoal(g)} className={`min-h-11 rounded-lg border px-3 text-left text-sm ${goal === g ? "border-signal bg-muted font-medium" : "border-border hover:bg-muted"}`}>{g}</button>))}</div>
      </>)}
      {step === 1 && (<>
        <p className="mt-2 text-sm">Four agents work in plain view: a <strong>Planner</strong> splits your topic into questions, a <strong>Researcher</strong> quotes your sources, a <strong>Writer</strong> drafts claims with citations, and a <strong>Critic</strong> flags every claim your sources do not back up.</p>
        <p className="mt-2 text-xs text-muted-foreground">Nothing is exported until a named person has decided on each flagged claim.</p>
      </>)}
      {step === 2 && (<>
        <p className="mt-2 text-sm">Open the sample dossier: four fictional documents from Northfield &amp; Pike and two assumptions to test. It runs in demo mode with no key.</p>
        <p className="mt-3 rounded-lg border border-border bg-muted p-3 font-display text-lg">“Should Northfield &amp; Pike adopt AI-assisted client reporting?”</p>
      </>)}
      <div className="mt-5 flex flex-wrap justify-between gap-2">
        <Button variant="ghost" onClick={() => w.setOnboarded(true)}>Skip setup</Button>
        <div className="flex gap-2">
          {step > 0 && <Button variant="outline" onClick={() => setStep(step - 1)}>Back</Button>}
          {step < 2 ? <Button onClick={() => setStep(step + 1)}>Continue</Button>
            : <Button onClick={() => finish("/app/dossier/?id=seed1")}>Open the sample dossier</Button>}
        </div>
      </div>
    </Modal>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const w = useWorkspace();
  const r = useRouter();
  const path = usePathname();
  const [drawer, setDrawer] = useState(false);
  const [cmd, setCmd] = useState(false);
  const here = labelFor(path);
  const [crumb, setCrumb] = useState("");
  const inDossier = path.startsWith("/app/dossier");
  const label = inDossier ? crumb || "Dossier" : here?.label ?? "Workspace";
  const menu = useRef<HTMLDivElement>(null);
  const closeMenu = useCallback(() => setDrawer(false), []);
  useDialogFocus(menu, drawer, closeMenu);
  useEffect(() => { if (w.ready && !w.session) r.replace("/signin/"); }, [w.ready, w.session, r]);
  useEffect(() => { setDrawer(false); }, [path]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setCmd((c) => !c); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);
  useEffect(() => {
    // Next can mount its static <title> after this effect, so re-assert ours whenever the head changes.
    const t = `${inDossier ? `Library / ${label}` : label} · ResearchTeam AI`;
    const set = () => { if (document.title !== t) document.title = t; };
    set(); const o = new MutationObserver(set); o.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => o.disconnect();
  }, [label, inDossier, w.ready]);
  if (!w.ready || !w.session) return <div className="mx-auto max-w-5xl space-y-4 p-6" role="status" aria-label="Loading workspace"><Skeleton className="h-10 w-64" /><Skeleton className="h-40 w-full" /><Skeleton className="h-64 w-full" /></div>;
  const brand = (
    <Link href="/app/" className="flex min-h-11 items-center gap-2.5 px-3"><Logo /><span className="font-display text-lg font-semibold leading-none tracking-tight">ResearchTeam</span></Link>
  );
  return (
    <div className="flex min-h-screen print:block">
      <a href="#main" className="app-chrome sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[70] focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">Skip to content</a>
      <aside className="app-chrome sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r-2 border-foreground/80 bg-card lg:flex">
        <div className="border-b border-border py-3">{brand}</div>
        <div className="flex min-h-0 flex-1 flex-col pt-3"><Nav /></div>
        <div className="border-t border-border p-3 text-xs"><p className="kicker">Workspace</p><p className="mt-0.5 truncate font-medium">{w.prefs.workspace}</p><p className="text-muted-foreground">Sample data · demo plan</p></div>
      </aside>
      {drawer && (
        <div className="app-chrome fixed inset-0 z-50 lg:hidden" onMouseDown={(e) => { if (e.target === e.currentTarget) setDrawer(false); }}>
          <div className="absolute inset-0 bg-foreground/40" aria-hidden="true" />
          <div ref={menu} role="dialog" aria-modal="true" aria-label="Menu" className="slide-in relative flex h-full w-72 max-w-[85vw] flex-col border-r-2 border-foreground/80 bg-card">
            <div className="flex items-center justify-between border-b border-border py-3 pr-2">{brand}<button aria-label="Close menu" data-autofocus onClick={() => setDrawer(false)} className="inline-flex min-h-11 min-w-11 items-center justify-center"><Glyph name="close" /></button></div>
            <div className="flex min-h-0 flex-1 flex-col pt-3"><Nav onNavigate={closeMenu} /></div>
            <div className="flex items-center justify-between gap-2 border-t border-border p-3 text-xs sm:hidden">
              <span className="min-w-0 truncate"><span className="block font-medium">{w.session.name}</span><span className="text-muted-foreground">{w.session.role}</span></span>
              <Button variant="outline" onClick={() => { w.signOut(); r.push("/"); }} className="min-h-11"><Glyph name="out" size={16} />Sign out</Button>
            </div>
          </div>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="app-chrome sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-background/95 px-3 py-2 backdrop-blur sm:px-5">
          <button onClick={() => setDrawer(true)} aria-label="Open menu" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-foreground/25 bg-card hover:bg-muted lg:hidden"><Glyph name="menu" /></button>
          <nav aria-label="Breadcrumb" className="min-w-0 flex-1 text-sm"><ol className="flex items-center gap-1.5 truncate">
            <li className="hidden truncate text-muted-foreground sm:block"><Link href="/app/" className="inline-flex min-h-11 items-center hover:underline">{w.prefs.workspace}</Link></li>
            <li aria-hidden="true" className="hidden text-muted-foreground sm:block">/</li>
            {inDossier && <><li className="shrink-0"><Link href="/app/library/" className="inline-flex min-h-11 min-w-11 items-center justify-center hover:underline">Library</Link></li><li aria-hidden="true" className="text-muted-foreground">/</li></>}
            <li aria-current="page" className="min-w-0 truncate font-medium">{label}</li></ol></nav>
          <button onClick={() => setCmd(true)} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-foreground/25 bg-card px-3 text-sm text-muted-foreground hover:bg-muted" aria-label="Open command palette (Control or Command K)">
            <Glyph name="search" /><span className="hidden sm:inline">Search or jump to…</span><kbd className="hidden rounded-sm border border-border px-1.5 font-mono text-[11px] sm:inline">⌘K</kbd></button>
          <Bell />
          <ThemeToggle />
          <div className="hidden items-center gap-2 border-l border-border pl-3 sm:flex">
            <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-mono text-xs text-primary-foreground">{w.session.name.split(" ").map((x) => x[0]).join("")}</span>
            <span className="text-xs leading-tight"><span className="block font-medium">{w.session.name}</span><span className="text-muted-foreground">{w.session.role}</span></span>
            <button aria-label="Sign out" onClick={() => { w.signOut(); r.push("/"); }} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg hover:bg-muted"><Glyph name="out" /></button>
          </div>
        </header>
        <main id="main" className="app-main mx-auto w-full min-w-0 max-w-6xl flex-1 px-3 py-6 sm:px-5 sm:py-8"><CrumbContext.Provider value={setCrumb}>{children}</CrumbContext.Provider></main>
        <footer className="app-chrome border-t border-border py-4 text-center text-xs text-muted-foreground">Sample workspace · all data is invented for this demo · built by Akshay Kumar</footer>
      </div>
      <CommandPalette open={cmd} onClose={() => setCmd(false)} />
      <Onboarding />
      <Toasts />
    </div>
  );
}
