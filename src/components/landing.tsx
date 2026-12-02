import Link from "next/link";
import { DemoButton } from "@/components/demo-button";
import { Logo } from "@/components/kit/icons";
import { Glyph, type GlyphName } from "@/components/kit/glyph";
import { ThemeToggle } from "@/components/kit/theme-toggle";
import { PLANS } from "@/lib/plans";
import { ShareRedirect } from "./share-redirect";

const FEATURES: { icon: GlyphName; t: string; d: string }[] = [
  { icon: "ask", t: "Four agents, in plain view", d: "A Planner, Researcher, Writer and Critic hand work over visibly. Open any step to see exactly what it received and produced." },
  { icon: "check", t: "A Critic that flags, not flatters", d: "Every claim gets a verdict (supported, weak or unsupported) with the matching evidence, and a confidence label you can read at a glance." },
  { icon: "lock", t: "Human review before export", d: "Nothing leaves until a named reviewer has decided on each flagged claim: keep as unverified, remove, or edit and re-check." },
  { icon: "library", t: "A library that remembers", d: "Dossiers with tags, stars, search, filters, sorting and bulk actions. Re-run any dossier after editing its brief; every run is logged in Run history." },
  { icon: "chart", t: "Analytics from your own work", d: "Runs per day, flagged-claim rate and review sign-offs, computed from the workspace's activity log and dossiers (the sample history is invented)." },
  { icon: "team", t: "Roles, audit log and API keys", d: "Owner, Admin, Analyst and Viewer roles, a searchable audit log with CSV export, and scoped keys that can be revoked." },
];
const STEPS = [["Brief the team", "Give a topic, your own source notes and any assumptions you want tested."], ["Watch the handoffs", "See each agent's input and output, with citations back to your sources."], ["Review and export", "Decide on flagged claims, name yourself as reviewer, then export Markdown, print or share."]];
const FAQ = [
  ["Do I need an API key?", "No. Demo mode is a rule-based engine in your browser: it quotes passages from your sources and checks claims by matching terms and figures. It does not write new prose. Add your own OpenAI, Anthropic or Gemini key for live model writing."],
  ["Is my text uploaded anywhere?", "Not in demo mode: everything stays in the tab. With your own key, your topic and source text go to the provider you chose."],
  ["Can the agents invent sources?", "Every finding must quote your sources verbatim; quotes the model cannot back are dropped. The Critic can only tighten a verdict."],
  ["Is this a real product?", "It is a working portfolio demo by Akshay Kumar. Teams, billing, connectors and invoices are sample screens: nothing is charged or sent."],
];
function Hero() {
  return (
    <section className="grid grid-cols-[minmax(0,1fr)] items-center gap-6 border-b border-border pb-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div>
        <p className="eyebrow">Multi-agent research · human-reviewed</p>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.1] sm:text-5xl">Research your team can <em className="not-italic text-accent underline decoration-1 underline-offset-4">audit</em>, line by line.</h1>
        <p className="mt-4 max-w-xl text-base text-muted-foreground">Hand the team a topic and your own source notes. A Planner, Researcher, Writer and Critic pass the work along in plain view, the Critic flags every claim your sources do not back up, and nothing is exported until a person has reviewed it.</p>
        <div className="mt-6 flex flex-wrap items-center gap-3"><DemoButton /><a href="#features" className="inline-flex min-h-11 items-center rounded-lg border border-foreground/25 bg-card px-4 text-sm font-medium hover:bg-muted">See what is inside</a></div>
      </div>
      <svg aria-hidden viewBox="0 0 320 180" className="hidden w-full max-w-sm justify-self-end lg:block">
        <rect x="8" y="8" width="304" height="164" rx="10" fill="var(--card)" stroke="var(--foreground)" strokeWidth="1.5" />
        <g fill="none" stroke="var(--muted-foreground)" strokeWidth="3" strokeLinecap="round"><path d="M24 36h110M24 54h150M24 72h90M24 90h130" /></g>
        <path className="draw" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" d="M70 130h40M150 130h40M230 130h30" />
        {[["P", 56], ["R", 130], ["W", 210], ["C", 280]].map(([l, x]) => (<g key={l as string}><circle cx={x as number} cy="130" r="16" fill={l === "C" ? "var(--accent)" : "var(--primary)"} /><text x={x as number} y="135" textAnchor="middle" fontSize="13" fill="var(--primary-foreground)" fontFamily="var(--font-sans-src)">{l}</text></g>))}
        <rect x="178" y="26" width="120" height="26" rx="13" fill="var(--bad-bg)" stroke="var(--bad-fg)" strokeWidth="1.5" /><text x="238" y="43" textAnchor="middle" fontSize="11" fill="var(--bad-fg)" fontFamily="var(--font-sans-src)">1 claim flagged</text>
      </svg>
    </section>
  );
}

export function Landing() {
  return (
    <>
      <ShareRedirect />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">Skip to content</a>
      <header className="border-b-2 border-foreground/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex min-h-11 items-center gap-3"><Logo /><span className="font-display text-xl font-semibold tracking-tight">ResearchTeam AI</span></Link>
          <nav aria-label="Site" className="flex items-center gap-1 sm:gap-2">
            <a href="#features" className="hidden min-h-11 items-center px-3 text-sm hover:underline md:inline-flex">Features</a>
            <a href="#pricing" className="hidden min-h-11 items-center px-3 text-sm hover:underline md:inline-flex">Pricing</a>
            <a href="#faq" className="hidden min-h-11 items-center px-3 text-sm hover:underline md:inline-flex">FAQ</a>
            <Link href="/signin/" className="inline-flex min-h-11 items-center px-3 text-sm font-medium hover:underline">Sign in</Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Hero />
        <section id="features" aria-labelledby="f-h" className="scroll-mt-4 py-10">
          <p className="kicker">What is inside</p><h2 id="f-h" className="mt-1 font-display text-3xl font-semibold tracking-tight">A full research workspace, not a chat box</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{FEATURES.map((f) => (
            <li key={f.t} className="folio rounded-lg border border-border bg-card p-5"><Glyph name={f.icon} size={22} className="text-signal" /><h3 className="mt-3 font-display text-lg font-semibold">{f.t}</h3><p className="mt-1 text-sm text-muted-foreground">{f.d}</p></li>))}</ul>
        </section>
        <section aria-labelledby="h-h" className="py-10">
          <h2 id="h-h" className="font-display text-3xl font-semibold tracking-tight">From brief to approved report in three steps</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">{STEPS.map(([t, d], i) => (<li key={t} className="rounded-lg border border-border p-5"><span className="font-mono text-sm text-signal">0{i + 1}</span><h3 className="mt-1 font-display text-lg font-semibold">{t}</h3><p className="mt-1 text-sm text-muted-foreground">{d}</p></li>))}</ol>
        </section>
        <section id="pricing" aria-labelledby="p-h" className="scroll-mt-4 py-10">
          <p className="kicker">Demo pricing · nothing is charged</p><h2 id="p-h" className="mt-1 font-display text-3xl font-semibold tracking-tight">Plans for one analyst or a whole team</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">{PLANS.map((p) => (
            <li key={p.id} className="folio flex flex-col rounded-lg border border-border bg-card p-5"><h3 className="font-display text-xl font-semibold">{p.id}</h3><p className="mt-1 font-display text-4xl font-semibold">{p.price}<span className="text-sm font-normal text-muted-foreground"> /seat/mo</span></p><p className="text-xs text-muted-foreground">{p.blurb}</p>
              <ul className="mt-3 flex-1 space-y-1 text-sm">{p.feats.map((x) => <li key={x}>✓ {x}</li>)}</ul></li>))}</ul>
        </section>
        <section id="faq" aria-labelledby="q-h" className="scroll-mt-4 py-10">
          <h2 id="q-h" className="font-display text-3xl font-semibold tracking-tight">Questions people ask</h2>
          <div className="mt-4 divide-y divide-border rounded-lg border border-border">{FAQ.map(([q, a]) => (<details key={q} className="group px-4"><summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 py-3 font-medium">{q}<Glyph name="down" className="shrink-0 transition-transform group-open:rotate-180" /></summary><p className="pb-4 text-sm text-muted-foreground">{a}</p></details>))}</div>
        </section>
        <section className="my-10 rounded-lg border-2 border-foreground/80 bg-card p-8 text-center"><h2 className="font-display text-3xl font-semibold tracking-tight">See it with a sample dossier</h2><p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">One click signs you in to a sample workspace with seeded dossiers, run history, a team and an audit log. No account, no card.</p><div className="mt-5 flex justify-center"><DemoButton /></div></section>
      </main>
      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">Built by Akshay Kumar — available for freelance AI &amp; full-stack projects. Open-source (MIT) portfolio demo. All data shown is sample data. <a className="inline-flex min-h-11 min-w-11 items-center underline" href="https://github.com/akshay-official-me/researchteam-ai" target="_blank" rel="noopener noreferrer">Source on GitHub</a></footer>
    </>
  );
}
