import Link from "next/link";
import { DemoButton } from "@/components/demo-button";
import { Logo } from "@/components/kit/icons";
import { Glyph } from "@/components/kit/glyph";
import { ThemeToggle } from "@/components/kit/theme-toggle";
import { PLANS } from "@/lib/plans";
import { runPipeline } from "@/lib/pipeline";
import { BRIEF_FOURDAY } from "@/lib/seed-briefs";
import type { Claim, Verdict } from "@/lib/types";
import { cn } from "@/lib/cn";
import { ShareRedirect } from "./share-redirect";

const RULES: [string, string][] = [
  ["Four hands, all visible", "A Planner splits the topic into questions, a Researcher quotes your sources, a Writer drafts claims with citations and a Critic checks each one. Open any step to read what it received and handed on."],
  ["The Critic can only tighten", "Every claim is marked supported, weak or unsupported, with the closest passage beside it. A flag is never quietly upgraded."],
  ["A named person signs", "Export stays locked until each flagged claim is kept as unverified, removed or rewritten, and a reviewer puts their name to the report."],
  ["The trail is kept", "Dossiers live in a searchable library; runs, reviews and exports are written to an audit log you can download."],
];
const FAQ = [
  ["Do I need an API key?", "No. Demo mode is a rule-based engine in your browser: it quotes passages from your sources and checks claims by matching terms and figures. It does not write new prose. Add your own OpenAI, Anthropic or Gemini key for live model writing."],
  ["Is my text uploaded anywhere?", "Not in demo mode: everything stays in the tab. With your own key, your topic and source text go to the provider you chose."],
  ["Can the agents invent sources?", "Every finding must quote your sources verbatim; quotes the model cannot back are dropped. The Critic can only tighten a verdict."],
  ["Is this a real product?", "It is a working portfolio demo by Akshay Kumar. Teams, billing, connectors and invoices are sample screens: nothing is charged or sent."],
];
const MARK = { supported: ["✓ Supported by source", "badge-ok"], weak: ["⚠ Weak evidence", "badge-warn"], unsupported: ["✕ Not supported by sources", "badge-bad"] } as const;
const quote = (e: string) => e.replace(/^S\d+:\s*/, "").replace(/^"+|"+$/g, "");

/** A real page of output: the demo engine audits a fictional brief when the site is built, so nothing here is hand-written. */
async function Excerpt() {
  const run = await runPipeline(BRIEF_FOURDAY, { engine: "demo" });
  const claims = run.report.sections.flatMap((s) => s.claims);
  const of = (c: Claim) => run.verdicts.find((v) => v.claimId === c.id) as Verdict;
  const pick = [claims.find((c) => of(c).status === "supported"), ...claims.filter((c) => of(c).status !== "supported").slice(0, 2)].filter(Boolean) as Claim[];
  const flagged = run.verdicts.filter((v) => v.status !== "supported").length;
  return (
    <figure className="mt-10">
      <div className="border border-border bg-card px-4 py-6 shadow-[0_24px_60px_-34px_rgb(0_0_0/0.45)] sm:px-10 sm:py-9">
        <div className="masthead-rule flex flex-wrap items-end justify-between gap-3 pb-4">
          <div><p className="kicker">Research brief · fictional sample</p><h2 className="mt-1 max-w-2xl font-display text-2xl font-semibold leading-tight [text-wrap:balance] sm:text-3xl">{run.report.title}</h2></div>
          <span className="stamp -rotate-2 text-signal">{flagged} to decide</span>
        </div>
        <ol>{pick.map((c, i) => { const v = of(c); return (
          <li key={c.id} className={cn("rise grid gap-x-8 gap-y-2 border-b border-border py-5 pl-3 last:border-0 md:grid-cols-[minmax(0,1fr)_17rem]", v.status !== "supported" && "claim-flagged")} style={{ animationDelay: `${120 + i * 110}ms` }}>
            <p className="max-w-[52ch] font-display text-xl leading-relaxed">{c.text}{"\u00a0"}<span className="align-super font-mono text-[11px] text-primary">{c.cites.map((x) => `[${x}]`).join(" ")}</span></p>
            <div className="min-w-0 pr-3 text-xs md:border-l md:border-border md:pl-4">
              <span className={cn("badge", MARK[v.status][1])}>{MARK[v.status][0]}</span>
              {v.evidence && <p className="mt-2 font-display text-sm italic leading-snug text-muted-foreground">{v.status !== "supported" && <span className="font-sans text-xs not-italic">Closest passage: </span>}“{quote(v.evidence)}”</p>}
            </div>
          </li>); })}</ol>
      </div>
      <figcaption className="mt-2 text-xs text-muted-foreground">{pick.length} of {claims.length} claims from one run of the demo engine on three invented documents.</figcaption>
    </figure>
  );
}

export function Landing() {
  return (
    <>
      <ShareRedirect />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">Skip to content</a>
      <header className="masthead-rule">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex min-h-11 items-center gap-3"><Logo /><span className="font-display text-xl font-semibold tracking-tight">ResearchTeam AI</span></Link>
          <nav aria-label="Site" className="flex items-center gap-1 sm:gap-2">
            <a href="#method" className="hidden min-h-11 items-center px-3 text-sm hover:underline md:inline-flex">Method</a>
            <a href="#pricing" className="hidden min-h-11 items-center px-3 text-sm hover:underline md:inline-flex">Pricing</a>
            <a href="#faq" className="hidden min-h-11 items-center px-3 text-sm hover:underline md:inline-flex">FAQ</a>
            <Link href="/signin/" className="inline-flex min-h-11 items-center px-3 text-sm font-medium hover:underline">Sign in</Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-display text-5xl font-medium leading-[1.04] tracking-tight [text-wrap:balance] sm:text-7xl">Research you can <em className="text-primary">audit</em>, line by line.</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground [text-wrap:pretty]">Give four agents your own sources. Every sentence they write comes back with its evidence in the margin, and the doubtful ones wait for you.</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2"><DemoButton /><span className="text-sm text-muted-foreground">No account, no key, nothing leaves your browser.</span></div>
        </div>
        <Excerpt />
        <section id="method" aria-labelledby="m-h" className="scroll-mt-4 py-16 md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
          <h2 id="m-h" className="font-display text-4xl font-medium leading-tight tracking-tight md:sticky md:top-8 md:self-start">Every claim keeps its paper trail</h2>
          <dl className="mt-6 border-t-2 border-foreground md:mt-0">{RULES.map(([t, d]) => (
            <div key={t} className="border-b border-border py-5"><dt className="font-display text-2xl">{t}</dt><dd className="mt-1.5 text-muted-foreground">{d}</dd></div>))}</dl>
        </section>
        <section id="pricing" aria-labelledby="p-h" className="scroll-mt-4 py-8">
          <h2 id="p-h" className="font-display text-4xl font-medium tracking-tight">Plans for one analyst or a whole team</h2>
          <p className="mt-1 text-sm text-muted-foreground">Demo pricing. Nothing is charged.</p>
          <ul className="mt-6 border-t-2 border-foreground">{PLANS.map((p) => (
            <li key={p.id} className="grid items-baseline gap-x-8 gap-y-1 border-b border-border py-5 sm:grid-cols-[7rem_9rem_minmax(0,1fr)]"><h3 className="font-display text-2xl">{p.id}</h3><p className="font-display text-3xl tabular-nums">{p.price}<span className="font-sans text-xs text-muted-foreground"> /seat/mo</span></p><p className="text-sm text-muted-foreground"><span className="block text-foreground">{p.blurb}</span>{p.feats.join(" · ")}</p></li>))}</ul>
        </section>
        <section id="faq" aria-labelledby="q-h" className="scroll-mt-4 py-8">
          <h2 id="q-h" className="font-display text-4xl font-medium tracking-tight">Questions people ask</h2>
          <div className="mt-6 border-t-2 border-foreground">{FAQ.map(([q, a]) => (<details key={q} className="group border-b border-border"><summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 py-4 font-display text-xl">{q}<Glyph name="down" className="shrink-0 transition-transform group-open:rotate-180" /></summary><p className="max-w-2xl pb-4 text-muted-foreground">{a}</p></details>))}</div>
        </section>
        <section aria-labelledby="c-h" className="py-12 text-center"><h2 id="c-h" className="font-display text-3xl font-medium tracking-tight sm:text-4xl">Two claims are waiting on the demo desk.</h2><div className="mt-6 flex justify-center"><DemoButton /></div></section>
      </main>
      <footer className="border-t border-border px-4 py-6 text-center text-xs text-muted-foreground">Built by Akshay Kumar, available for freelance AI &amp; full-stack projects. Open-source (MIT) portfolio demo. All data shown is sample data. <a className="inline-flex min-h-11 min-w-11 items-center underline" href="https://github.com/akshay-official-me/researchteam-ai" target="_blank" rel="noopener noreferrer">Source on GitHub</a></footer>
    </>
  );
}
