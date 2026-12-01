import type { Prefs } from "./seed";
// `queries` = research runs per month, `ai` = live-model runs per month. Demo screens only: nothing is charged.
export const PLANS: { id: Prefs["plan"]; price: string; blurb: string; seats: number; queries: number; ai: number; feats: string[] }[] = [
  { id: "Free", price: "$0", blurb: "For one person trying it out", seats: 1, queries: 30, ai: 5, feats: ["1 seat", "30 research runs a month", "Demo engine + your own key", "Markdown export"] },
  { id: "Pro", price: "$29", blurb: "For a researcher who ships weekly", seats: 3, queries: 300, ai: 60, feats: ["Up to 3 seats", "300 runs a month", "Library, tags and bulk actions", "Share links"] },
  { id: "Team", price: "$89", blurb: "For a team with review roles", seats: 10, queries: 2000, ai: 400, feats: ["Up to 10 seats", "2,000 runs a month", "Reviewer roles and audit log", "API keys"] },
];
