import type { SVGProps } from "react";
const base = (p: SVGProps<SVGSVGElement>) => ({ width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, focusable: false, ...p });
export const IconPlanner = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><circle cx="6" cy="6" r="2.2" /><circle cx="18" cy="9" r="2.2" /><circle cx="9" cy="18" r="2.2" /><path d="M8 7l8 1.5M7.6 16l-1-8M16.6 10.8L10.8 16.6" /></svg>);
export const IconResearcher = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5 5M8 10.5h5M10.5 8v5" /></svg>);
export const IconWriter = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M4 20l1-4L16.5 4.5a2 2 0 013 3L8 19l-4 1zM14 7l3 3" /></svg>);
export const IconCritic = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" /><path d="M9 12l2.2 2.2L15.5 10" /></svg>);
export const IconLock = (p: SVGProps<SVGSVGElement>) => (<svg {...base({ width: 14, height: 14, ...p })}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 118 0v3" /></svg>);
export const IconSun = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" /></svg>);
export const IconMoon = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" /></svg>);
export const IconGithub = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M9 19c-4 1.2-4-2-6-2.5M15 21v-3.2c0-1 .1-1.5-.5-2.3 2.8-.3 5.5-1.4 5.5-6a4.7 4.7 0 00-1.3-3.3 4.4 4.4 0 00-.1-3.3s-1-.3-3.4 1.3a11.6 11.6 0 00-6.2 0C6.6 2.8 5.6 3.1 5.6 3.1a4.4 4.4 0 00-.1 3.3A4.7 4.7 0 004.2 9.7c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2.3V21" /></svg>);
export const AGENT_ICONS = { planner: IconPlanner, researcher: IconResearcher, writer: IconWriter, critic: IconCritic } as const;

/** Brand mark: four nodes passing a thread. */
export const Logo = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden focusable="false">
    <rect width="32" height="32" rx="7" fill="var(--primary)" />
    <path d="M8 21l5-9 5 6 6-8" fill="none" stroke="var(--primary-foreground)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="8" cy="21" r="2.2" fill="var(--accent)" /><circle cx="13" cy="12" r="2.2" fill="var(--primary-foreground)" /><circle cx="18" cy="18" r="2.2" fill="var(--primary-foreground)" /><circle cx="24" cy="10" r="2.2" fill="var(--primary-foreground)" />
  </svg>
);
