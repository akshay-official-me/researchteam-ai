// Seeded sample workspace for the fictional "Northfield & Pike" agency. Everything here is invented sample data, labelled as such in the UI.
export type Role = "Owner" | "Admin" | "Analyst" | "Viewer";
export type Member = { id: string; name: string; email: string; role: Role; status: "active" | "invited"; lastSeen: number };
export type ActivityKind = "run" | "review" | "export" | "share" | "dossier" | "member" | "role" | "apikey" | "login" | "settings";
export type Activity = { id: string; at: number; actor: string; kind: ActivityKind; target: string; detail?: string; ms?: number; source?: "demo" | "live" };
export type Note = { id: string; at: number; title: string; body: string; href?: string; read: boolean };
export type ApiKey = { id: string; name: string; prefix: string; created: number; lastUsed?: number; scope: "read" | "read-write" };
export type Prefs = { plan: "Free" | "Pro" | "Team"; workspace: string; digest: boolean; alertEmails: boolean; weekStart: "Mon" | "Sun"; currency: "USD" };

export const DEMO_USER = { name: "Hannah Lindqvist", email: "hannah@northfield.example", role: "Owner" as Role, title: "Head of Strategy" };
export const DEFAULT_PREFS: Prefs = { plan: "Team", workspace: "Northfield & Pike", digest: true, alertEmails: false, weekStart: "Mon", currency: "USD" };
const D = 86_400_000, H = 3_600_000;

export const seedMembers = (now: number): Member[] => [
  { id: "m1", name: "Hannah Lindqvist", email: "hannah@northfield.example", role: "Owner", status: "active", lastSeen: now },
  { id: "m2", name: "Marcus Webb", email: "marcus@northfield.example", role: "Admin", status: "active", lastSeen: now - 3 * H },
  { id: "m3", name: "Elena Sorokina", email: "elena@northfield.example", role: "Analyst", status: "active", lastSeen: now - 1 * D },
  { id: "m4", name: "Tom Ashby", email: "tom@northfield.example", role: "Analyst", status: "active", lastSeen: now - 2 * D },
  { id: "m5", name: "Jo Okafor", email: "jo@northfield.example", role: "Viewer", status: "invited", lastSeen: 0 },
];
function rng(seed: number) { let x = seed; return () => ((x = (x * 1664525 + 1013904223) % 4294967296) / 4294967296); }
const TOPICS = ["Should we adopt AI-assisted client reporting?", "Is a four-day week worth piloting?", "WhatsApp or SMS for reminders?", "Which CRM fits a 40-person agency?", "Vendor risk review: reporting tools", "Q4 pricing benchmark"];
export function seedActivity(now: number): Activity[] {
  const r = rng(11), out: Activity[] = [], names = ["Hannah Lindqvist", "Marcus Webb", "Elena Sorokina", "Tom Ashby"];
  for (let d = 29; d >= 0; d--) {
    const n = Math.max(1, 1 + Math.floor(r() * 4) + (d % 7 === 0 || d % 7 === 6 ? -1 : 1));
    for (let i = 0; i < n; i++) {
      const live = r() < 0.2, at = now - d * D - Math.floor(r() * 9 * H) - 30 * 60_000;
      out.push({ id: `s${d}-${i}`, at, actor: names[Math.floor(r() * names.length)], kind: "run", target: TOPICS[Math.floor(r() * TOPICS.length)], source: live ? "live" : "demo", ms: Math.round(180 + r() * 900) + (live ? 14000 : 0) });
    }
  }
  out.push(
    { id: "e2", at: now - 21 * D, actor: "Marcus Webb", kind: "member", target: "Invited elena@northfield.example", detail: "as Analyst" },
    { id: "e3", at: now - 12 * D, actor: "Hannah Lindqvist", kind: "review", target: "Approved “Should Northfield & Pike adopt AI-assisted client reporting?”", detail: "3 flagged claims decided" },
    { id: "e4", at: now - 12 * D, actor: "Hannah Lindqvist", kind: "export", target: "Exported Markdown", detail: "AI-assisted client reporting" },
    { id: "e5", at: now - 9 * D, actor: "Hannah Lindqvist", kind: "apikey", target: "Created API key “Notion sync”" },
    { id: "e6", at: now - 6 * D, actor: "Marcus Webb", kind: "role", target: "Changed Tom Ashby", detail: "Viewer → Analyst" },
    { id: "e7", at: now - 4 * D, actor: "Elena Sorokina", kind: "share", target: "Created share link for the four-day week brief" },
    { id: "e9", at: now - 5 * H, actor: "Marcus Webb", kind: "member", target: "Invited jo@northfield.example", detail: "as Viewer" },
  );
  return out.sort((a, b) => b.at - a.at);
}
export const seedNotes = (now: number): Note[] => [
  { id: "n1", at: now - 2 * H, title: "A dossier is waiting for review", body: "“Is a four-day week worth piloting?” has flagged claims that need a decision.", href: "/app/library/", read: false },
  { id: "n2", at: now - 5 * H, title: "Jo Okafor was invited", body: "Marcus Webb invited jo@northfield.example as Viewer.", href: "/app/team/", read: false },
  { id: "n3", at: now - 1 * D, title: "Weekly digest is ready", body: "9 research runs this week; 2 dossiers approved.", href: "/app/", read: true },
];
export const seedKeys = (now: number): ApiKey[] => [{ id: "k1", name: "Notion sync", prefix: "rt_live_4f9a", created: now - 9 * D, lastUsed: now - 2 * H, scope: "read" }];
