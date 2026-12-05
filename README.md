# ResearchTeam AI

**A multi-agent research and report team that shows its work.** Give it a topic and your own source notes; a Planner, Researcher, Writer and Critic hand work to each other in plain view, the Critic flags every claim your sources don't support, and a human signs off before anything is exported. A built portfolio demo of agentic AI by Akshay Kumar (AI engineer). It is a demo project, not a paid client deployment.

**Live demo:** https://researchteam-ai.pages.dev · **Source:** https://github.com/akshay-official-me/researchteam-ai

![ResearchTeam AI screenshot](docs/screenshot.png)

## v2: product shell (1 Dec 2026)
Multi-page workspace behind a one-click demo sign-in: Reading desk, New brief, Library (search, filter, sort, tags, bulk actions), Run history, Analytics (from app data), Activity, Team roles, Integrations/API keys, Usage & billing, Settings, and a ⌘K palette. State is stored in this browser (localStorage). **Simulated and labelled in the UI:** sample team, invoices, API keys, integrations, billing. Competitor notes and unverified claims: `research/COMPETITORS.md`.

## The problem
Agencies and consultancies spend hours turning scattered notes into a cited brief, then worry whether every claim is actually backed by a source. This demo shows the pattern for fixing that: specialised agents, visible handoffs, an adversarial checker, and a mandatory human review gate.

## What it does
- **Brief:** topic + up to 8 sources (paste, or upload .txt/.md/.csv; read in the browser, never uploaded) + optional "claims to test" such as a client's assumptions. No web crawling.
- **Four agents, visible handoffs:** Planner (research questions) → Researcher (cited findings) → Writer (draft report) → Critic (verdict per claim). Each step shows the exact input it received and the output it handed on.
- **Critic:** every claim is checked against its cited source: key-term coverage plus a strict figure check (a number that isn't in the source is flagged). Verdicts: supported / weak / unsupported, with the closest evidence shown.
- **Human review gate:** flagged claims must be kept (labelled unverified), removed, or edited (edits are re-checked). Export unlocks only after every flagged claim has a decision, a reviewer name and an explicit approval.
- **Export:** Markdown (download or copy) with citations, a source list, a review summary and UNVERIFIED labels; print / save as PDF.
- **Sample dossier:** "Northfield & Pike", a fictional 40-person agency, four fictional internal documents and two assumptions to test. One assumption (an 80% time saving) is not in the sources, so the Critic flags it.

## Honest AI modes
- **Demo mode (default, no key):** a deterministic, rule-based engine runs locally in your browser. It is **not an LLM**: it finds and quotes the sentences in your sources that fit each question, and checks claims by term and figure matching. It does not write new prose, and nothing is recorded or faked. Quality is limited accordingly.
- **Use my own key (OpenAI / Anthropic / Gemini):** the same four agents run as real LLM calls from your browser (about 3 + number-of-questions calls per run, billed to your account). Safeguards: researcher quotes must exist verbatim in a source or they are dropped; the Writer may only cite known sources; the deterministic check always runs and the LLM judge can only make a verdict stricter. The key lives in memory only, is never stored or logged, and goes only to the provider you choose. **Live mode has not been tested against a real provider key** (provider calls are covered by mocked tests).

## Architecture
```mermaid
flowchart LR
  B[Brief: topic, sources, claims to test] --> P[Planner]
  P -- questions --> R[Researcher]
  R -- cited findings --> W[Writer]
  W -- draft report --> C[Critic]
  C -- verdicts --> H{Human review gate}
  H -- approved --> E[Markdown / Print]
  subgraph Engine
    D[Demo: rules, local]
    L[Live: your LLM key, browser to provider]
  end
```
Static Next.js export (no server). `src/lib`: `heuristic.ts` (demo agents + claim verification), `live.ts` (LLM agents with validation), `pipeline.ts` (orchestration, step trace, cancel), `review.ts`, `exporter.ts`, `sources.ts` (validation), `llm.ts` (provider client).

## Quality
Unit tests (engine, critic, review gate, export, validation, mocked live engine) and Playwright e2e (one-click sign-in, handoffs, review gate, edit/re-check, validation, XSS, BYOK key never persisted, print) in Chromium and Firefox. axe-core: 0 violations (WCAG 2.1 AA + best practice) with 44px touch targets and no sideways scroll, light and dark, at 360px and 1280px, on the empty, results, editing and BYOK states (Chromium). Strict CSP in `public/_headers`. React escapes all content; the app never uses `dangerouslySetInnerHTML` for user text.

## Run it
```bash
npm ci
npm run dev        # http://localhost:3000
npm run lint && npm test && npm run build && npm run e2e
```
Deploy: `npm run build` then `wrangler pages deploy out --project-name researchteam-ai` (Cloudflare Pages free tier).

## Limits
Sources are capped (8 sources, 60k characters each, 200k total). The demo critic is lexical: it catches missing or altered figures and weak matches, but can miss subtle meaning changes. Dossiers, review decisions, activity, notifications, team changes, demo API key records and preferences persist in this browser's localStorage (an AI key you paste is kept in memory only). There is no server or sync; Settings can export or reset the workspace. Team roles, billing, integrations and API keys are simulated.

Built by Akshay Kumar, available for freelance agentic-AI projects. MIT licensed.

## Auto-deploy

Every push to `main` runs lint, tests, build and browser tests in [GitHub Actions](https://github.com/akshay-official-me/researchteam-ai/actions). If all pass, the build is deployed to https://researchteam-ai.pages.dev (Cloudflare Pages).
