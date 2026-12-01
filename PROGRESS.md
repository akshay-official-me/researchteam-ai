# researchteam-ai PROGRESS
Done (1 Dec 2026): v2 product build. Research in research/COMPETITORS.md (Elicit, Undermind verified; Perplexity, Consensus, SciSpace unverified: 403/not rendered).
v2: landing + one-click demo sign-in, onboarding, multi-page shell (Overview, New research, Library, Run history, Analytics, Activity, Team, Integrations, Usage & billing, Settings), seeded dossiers (real demo engine on 3 fictional briefs), library search/filter/sort/star/tag/bulk delete+undo/CSV, run history, review gate + approve/export (Markdown, copy, print, share link), paced agent handoffs + streamed summary + confidence, retry and edit-and-rerun, analytics from app data, ⌘K, API keys/integrations/billing (simulated, labelled).
Gates: tsc, eslint, 24 unit, build, e2e chromium+firefox, axe + 44px over all pages at 360/1280 light/dark (chromium).
Known: live BYOK untested with real keys; axe skipped in Firefox; WebKit unavailable; team/billing/API/integrations simulated; demo engine extractive; share link carries brief only.
Deploy: npm run build && wrangler pages deploy out --project-name researchteam-ai
Next: QA PASS.
