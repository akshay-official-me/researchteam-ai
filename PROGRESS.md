# researchteam-ai PROGRESS
Done (1 Dec 2026): v1 built from _template. Agents: Planner/Researcher/Writer/Critic (demo = rule-based, live = BYOK LLM with validation), visible handoff flow + per-step inputs/outputs, critic verdicts, human review gate (keep/remove/edit-and-recheck, name + approval), Markdown/copy/print export, validation, sample dossier (Northfield & Pike, fictional), onboarding guide.
Design (DESIGN-BAR): "dossier" identity: Newsreader + IBM Plex Sans/Mono (self-hosted via next/font), warm paper/ink-navy/brass/vermilion tokens with designed dark palette, custom SVG icons/logo/hero, 150-250ms motion with reduced-motion off-switch.
Gates: lint, 20 unit, build, e2e chromium+firefox (axe + 44px + no sideways scroll in chromium light/dark 360/1280).
Decisions: demo engine is extractive and says so; live critic can only tighten verdicts; key in memory only; no persistence of brief.
Known: live BYOK untested with a real key; axe skipped in Firefox; WebKit unavailable; demo critic is lexical.
Deploy: npm run build && wrangler pages deploy out --project-name researchteam-ai
Next: QA PASS (incl. design review screenshots in docs/design-review/).
