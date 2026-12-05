"use client";
/* eslint-disable react-hooks/set-state-in-effect -- client-only demo state: time reads and effect-driven resets are intentional (static export, no SSR data) */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/kit/icons";
import { Glyph } from "@/components/kit/glyph";
import { ThemeToggle } from "@/components/kit/theme-toggle";
import { Button } from "@/components/kit/ui";
import { Skeleton, ago, useDialogFocus } from "@/components/kit/primitives";
import { CrumbContext } from "./crumb";
import { pendingOf } from "@/lib/dossiers";
import { useWorkspace } from "@/lib/workspace";
import { CommandPalette } from "./palette";
import { NAV, labelFor } from "./nav";

const PRIMARY = ["/app/", "/app/library/", "/app/new/", "/app/runs/"];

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

/** Secondary pages live behind one masthead menu, so the top line stays about reading and writing reports. */
function MoreMenu() {
  const w = useWorkspace();
  const r = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div ref={box} className="relative hidden lg:block">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium hover:bg-muted">
        <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-full bg-primary font-mono text-[11px] text-primary-foreground">{w.session?.name.split(" ").map((x) => x[0]).join("")}</span>
        Workspace<Glyph name="down" size={14} />
      </button>
      {open && (
        <div className="rise absolute right-0 z-40 mt-2 w-64 border border-border border-t-2 border-t-foreground bg-card p-2 shadow-xl">
          <p className="px-3 py-1 text-xs text-muted-foreground"><span className="block text-sm font-medium text-foreground">{w.session?.name}</span>{w.session?.role} · {w.prefs.workspace}</p>
          <nav aria-label="Workspace pages"><ul className="mt-1 border-t border-border pt-1">{NAV.flatMap((g) => g.items).filter((n) => !PRIMARY.includes(n.href)).map((n) => (
            <li key={n.href}><Link href={n.href} aria-current={path.startsWith(n.href.slice(0, -1)) ? "page" : undefined} className="flex min-h-11 items-center gap-3 px-3 text-sm hover:bg-muted aria-[current=page]:font-semibold"><Glyph name={n.icon} className="shrink-0" />{n.label}</Link></li>))}</ul></nav>
          <button onClick={() => { w.signOut(); r.push("/"); }} className="mt-1 flex min-h-11 w-full items-center gap-3 border-t border-border px-3 text-sm hover:bg-muted"><Glyph name="out" />Sign out</button>
        </div>
      )}
    </div>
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
    <Link href="/app/" className="flex min-h-11 items-center gap-2.5 px-1"><Logo /><span className="font-display text-lg font-semibold leading-none tracking-tight sm:text-2xl max-[339px]:sr-only">ResearchTeam</span></Link>
  );
  const pendingAny = w.dossiers.some((d) => pendingOf(d) > 0);
  return (
    <div className="flex min-h-screen flex-col print:block">
      <a href="#main" className="app-chrome sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[70] focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">Skip to content</a>
      {drawer && (
        <div className="app-chrome fixed inset-0 z-50 lg:hidden" onMouseDown={(e) => { if (e.target === e.currentTarget) setDrawer(false); }}>
          <div className="absolute inset-0 bg-foreground/40" aria-hidden="true" />
          <div ref={menu} role="dialog" aria-modal="true" aria-label="Menu" className="slide-in relative flex h-full w-72 max-w-[85vw] flex-col border-r-2 border-foreground/80 bg-card">
            <div className="flex items-center justify-between border-b border-border py-3 pl-2 pr-2">{brand}<button aria-label="Close menu" data-autofocus onClick={() => setDrawer(false)} className="inline-flex min-h-11 min-w-11 items-center justify-center"><Glyph name="close" /></button></div>
            <div className="flex min-h-0 flex-1 flex-col pt-3"><Nav onNavigate={closeMenu} /></div>
            <div className="flex items-center justify-between gap-2 border-t border-border p-3 text-xs">
              <span className="min-w-0 truncate"><span className="block font-medium">{w.session.name}</span><span className="text-muted-foreground">{w.session.role}</span></span>
              <Button variant="outline" onClick={() => { w.signOut(); r.push("/"); }} className="min-h-11"><Glyph name="out" size={16} />Sign out</Button>
            </div>
          </div>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="app-chrome masthead-rule sticky top-0 z-30 bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2 sm:px-6">
            <button onClick={() => setDrawer(true)} aria-label="Open menu" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-foreground/25 bg-card hover:bg-muted lg:hidden"><Glyph name="menu" /></button>
            {brand}
            <nav aria-label="Main" className="ml-6 hidden self-stretch lg:block"><ul className="flex h-full gap-1">{PRIMARY.map((href) => labelFor(href)!).map((n) => (
              <li key={n.href} className="flex"><Link href={n.href} aria-current={(n.href === "/app/" ? path === "/app/" || path === "/app" : path.startsWith(n.href.slice(0, -1)) || (n.href === "/app/library/" && inDossier)) ? "page" : undefined} className="nav-link flex min-h-11 items-center gap-2 px-3 text-sm">{n.label}
                {n.href === "/app/library/" && pendingAny && <span className="size-2 rounded-full bg-signal"><span className="sr-only">Dossiers need review</span></span>}</Link></li>))}</ul></nav>
            <span className="flex-1" />
            <button onClick={() => setCmd(true)} className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 max-sm:hidden rounded-lg px-2 text-sm text-muted-foreground hover:bg-muted" aria-label="Open command palette (Control or Command K)">
              <Glyph name="search" /><kbd className="hidden rounded-sm border border-border px-1.5 font-mono text-[11px] xl:inline">⌘K</kbd></button>
            <Bell />
            <ThemeToggle />
            <MoreMenu />
          </div>
        </header>
        {inDossier && (
          <nav aria-label="Breadcrumb" className="app-chrome mx-auto w-full max-w-7xl px-3 text-xs sm:px-6"><ol className="flex items-center gap-1.5 border-b border-border">
            <li className="shrink-0"><Link href="/app/library/" className="inline-flex min-h-11 min-w-11 items-center hover:underline">Library</Link></li><li aria-hidden="true" className="text-muted-foreground">/</li>
            <li aria-current="page" className="line-clamp-2 min-w-0 py-1 text-muted-foreground">{label}</li></ol></nav>
        )}
        <main id="main" className="app-main mx-auto w-full min-w-0 max-w-7xl flex-1 px-3 py-6 sm:px-6 sm:py-8"><CrumbContext.Provider value={setCrumb}>{children}</CrumbContext.Provider></main>
        <footer className="app-chrome border-t border-border py-4 text-center text-xs text-muted-foreground">Sample workspace for the fictional Northfield &amp; Pike agency · all data is invented · built by Akshay Kumar</footer>
      </div>
      <CommandPalette open={cmd} onClose={() => setCmd(false)} />
      <Toasts />
    </div>
  );
}
