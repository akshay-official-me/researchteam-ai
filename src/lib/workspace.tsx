"use client";
/* eslint-disable react-hooks/set-state-in-effect -- hydrates localStorage state once on mount (static export, no SSR data) */
// One client-side workspace shared by every page: session, persisted dossiers, activity log, notifications and toasts.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DEFAULT_PREFS, DEMO_USER, seedActivity, seedKeys, seedMembers, seedNotes, type Activity, type ActivityKind, type ApiKey, type Member, type Note, type Prefs } from "./seed";
import { load as loadDossiers, persist as persistDossiers, seedDossiers, type Dossier } from "./dossiers";

export type Toast = { id: number; msg: string; kind: "ok" | "error" | "info"; undo?: () => void };
export type Session = { name: string; email: string; role: string; title: string };
const K = { session: "rt.session.v1", members: "rt.members.v1", activity: "rt.activity.v1", notes: "rt.notes.v1", keys: "rt.keys.v1", prefs: "rt.prefs.v1", onboarded: "rt.onboarded.v1" };

function read<T>(key: string, fallback: () => T): T {
  const f = fallback();
  try { const v = localStorage.getItem(key); if (v) { const p = JSON.parse(v) as T; if (!Array.isArray(f) || Array.isArray(p)) return p; } } catch { /* corrupt or private mode */ }
  write(key, f); return f;
}
function write(key: string, v: unknown) { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* quota */ } }

type Ctx = {
  ready: boolean; session: Session | null; signIn: (s?: Partial<Session>) => void; signOut: () => void;
  members: Member[]; setMembers: (m: Member[]) => void; activity: Activity[]; log: (kind: ActivityKind, target: string, extra?: Partial<Activity>) => void;
  notes: Note[]; notify: (title: string, body: string, href?: string) => void; markNotes: (read: boolean, id?: string) => void;
  keys: ApiKey[]; setKeys: (k: ApiKey[]) => void; prefs: Prefs; setPrefs: (p: Prefs) => void; onboarded: boolean; setOnboarded: (b: boolean) => void;
  dossiers: Dossier[]; saveDossier: (d: Dossier) => void; patchDossier: (id: string, p: Partial<Dossier>) => void; removeDossiers: (ids: string[]) => Dossier[];
  restoreDossiers: (d: Dossier[]) => void;
  toasts: Toast[]; toast: (msg: string, kind?: Toast["kind"], undo?: () => void) => void; dismiss: (id: number) => void; resetDemo: () => void;
};
const C = createContext<Ctx | null>(null);
export const useWorkspace = () => { const v = useContext(C); if (!v) throw new Error("useWorkspace outside provider"); return v; };

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [members, setM] = useState<Member[]>([]);
  const [activity, setA] = useState<Activity[]>([]);
  const [notes, setN] = useState<Note[]>([]);
  const [keys, setK] = useState<ApiKey[]>([]);
  const [prefs, setP] = useState<Prefs>(DEFAULT_PREFS);
  const [onboarded, setOb] = useState(true);
  const [dossiers, setD] = useState<Dossier[]>([]);
  const [toasts, setT] = useState<Toast[]>([]);
  const tid = useRef(1);

  useEffect(() => {
    const now = Date.now();
    const s = read<Session | null>(K.session, () => null as unknown as Session);
    setSession(s && s.name ? s : null);
    setM(read(K.members, () => seedMembers(now))); setA(read(K.activity, () => seedActivity(now))); setN(read(K.notes, () => seedNotes(now)));
    setK(read(K.keys, () => seedKeys(now))); setP(read(K.prefs, () => DEFAULT_PREFS)); setOb(read(K.onboarded, () => false));
    const have = loadDossiers();
    if (have) { setD(have); setReady(true); }
    else void seedDossiers(now).then((d) => { persistDossiers(d); setD(d); setReady(true); });
  }, []);

  const upd = <T,>(set: (v: T) => void, key: string) => (v: T) => { set(v); write(key, v); };
  const setMembers = upd(setM, K.members), setKeys = upd(setK, K.keys), setPrefs = upd(setP, K.prefs), setOnboarded = upd(setOb, K.onboarded);
  const setDossiers = (f: (d: Dossier[]) => Dossier[]) => setD((d) => { const n = f(d); persistDossiers(n); return n; });

  const toast = useCallback((msg: string, kind: Toast["kind"] = "ok", undo?: () => void) => {
    const id = tid.current++;
    setT((t) => [...t.slice(-3), { id, msg, kind, undo }]);
    setTimeout(() => setT((t) => t.filter((x) => x.id !== id)), undo ? 8000 : 4500);
  }, []);
  const dismiss = (id: number) => setT((t) => t.filter((x) => x.id !== id));
  const log = useCallback((kind: ActivityKind, target: string, extra: Partial<Activity> = {}) => {
    setA((a) => { const n = [{ id: `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, at: Date.now(), actor: session?.name ?? DEMO_USER.name, kind, target, ...extra }, ...a].slice(0, 600); write(K.activity, n); return n; });
  }, [session]);
  const notify = useCallback((title: string, body: string, href?: string) => {
    setN((n) => { const x = [{ id: `n${Date.now().toString(36)}`, at: Date.now(), title, body, href, read: false }, ...n].slice(0, 40); write(K.notes, x); return x; });
  }, []);
  const markNotes = (read_: boolean, id?: string) => setN((n) => { const x = n.map((m) => (!id || m.id === id ? { ...m, read: read_ } : m)); write(K.notes, x); return x; });

  const signIn = (s?: Partial<Session>) => { const v: Session = { ...DEMO_USER, ...s }; setSession(v); write(K.session, v); };
  const signOut = () => { setSession(null); try { localStorage.removeItem(K.session); } catch { /* ignore */ } };
  const resetDemo = () => {
    try { [...Object.values(K), "rt.dossiers.v1"].forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload re-seeds the demo
    window.location.href = "/";
  };

  const saveDossier = (d: Dossier) => setDossiers((l) => [d, ...l.filter((x) => x.id !== d.id)]);
  const patchDossier = (id: string, p: Partial<Dossier>) => setDossiers((l) => l.map((x) => (x.id === id ? { ...x, ...p, updatedAt: Date.now() } : x)));
  const removeDossiers = (ids: string[]) => { const gone = dossiers.filter((d) => ids.includes(d.id)); setDossiers((l) => l.filter((x) => !ids.includes(x.id))); return gone; };
  const restoreDossiers = (d: Dossier[]) => setDossiers((l) => [...d, ...l.filter((x) => !d.some((y) => y.id === x.id))]);

  const value = useMemo<Ctx>(() => ({
    ready, session, signIn, signOut, members, setMembers, activity, log, notes, notify, markNotes, keys, setKeys, prefs, setPrefs, onboarded, setOnboarded,
    dossiers, saveDossier, patchDossier, removeDossiers, restoreDossiers, toasts, toast, dismiss, resetDemo,
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [ready, session, members, activity, notes, keys, prefs, onboarded, dossiers, toasts, log, notify, toast]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
