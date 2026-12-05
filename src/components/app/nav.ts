import type { GlyphName } from "@/components/kit/glyph";
export type NavItem = { href: string; label: string; icon: GlyphName; blurb: string };
export const NAV: { group: string; items: NavItem[] }[] = [
  { group: "Workspace", items: [
    { href: "/app/", label: "Reading desk", icon: "home", blurb: "The report that needs you, evidence in the margin" },
    { href: "/app/new/", label: "New brief", icon: "ask", blurb: "Brief the agent team and run it" },
    { href: "/app/library/", label: "Library", icon: "library", blurb: "Saved dossiers: search, filter, bulk" },
    { href: "/app/runs/", label: "Run history", icon: "clock", blurb: "Every run, engine and result" },
  ] },
  { group: "Insights", items: [
    { href: "/app/analytics/", label: "Analytics", icon: "chart", blurb: "How the team uses research" },
    { href: "/app/activity/", label: "Activity", icon: "watch", blurb: "Audit log" },
  ] },
  { group: "Admin", items: [
    { href: "/app/team/", label: "Team", icon: "team", blurb: "Members and review roles" },
    { href: "/app/integrations/", label: "Integrations", icon: "plug", blurb: "API keys and connectors" },
    { href: "/app/billing/", label: "Usage & billing", icon: "card", blurb: "Plan, limits, invoices" },
    { href: "/app/settings/", label: "Settings", icon: "gear", blurb: "Workspace, AI, appearance" },
  ] },
];
export const labelFor = (path: string) => NAV.flatMap((g) => g.items).find((n) => n.href === (path.endsWith("/") ? path : `${path}/`));
