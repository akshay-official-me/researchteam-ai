# researchteam-ai PROGRESS
Done (1 Dec 2026): v2 product build. Research in research/COMPETITORS.md (Elicit, Undermind verified; Perplexity, Consensus, SciSpace unverified: 403/not rendered).
v2: landing + one-click demo sign-in, multi-page shell (Overview, New research, Library, Run history, Analytics, Activity, Team, Integrations, Usage & billing, Settings), seeded dossiers (real demo engine on 3 fictional briefs), library search/filter/sort/star/tag/bulk delete+undo/CSV, run history, review gate + approve/export (Markdown, copy, print, share link), paced agent handoffs + streamed summary + confidence, retry and edit-and-rerun, analytics from app data, ⌘K, API keys/integrations/billing (simulated, labelled).
QA v2 fixes (2 Dec 2026): D1–D12 done. Print keeps UNVERIFIED/edited labels + reviewer header; share page read-only; cancel keeps report; competitor notes added (unread facts marked UNVERIFIED).
Gates: lint, tsc, 27 unit, build, e2e 30 passed 4 skipped (run with NODE_ENV unset), axe + 44px over all pages at 360/1280 light/dark (chromium).
Known: live BYOK untested with real keys; axe skipped in Firefox; WebKit unavailable; team/billing/API/integrations simulated; demo engine extractive; share link carries brief only.
Deploy: npm run build && wrangler pages deploy out --project-name researchteam-ai
QA minor notes N1, N2 fixed (2 Dec): edit survives keep/remove; approved dossier prints as approved after reload. Gates: lint, tsc, 28 unit, build, e2e 32 passed 4 skipped.
Next: nothing open; QA PASS at 654e384 (N1, N2 verified fixed on live).
5 Dec: editorial masthead redesign shipped; 360px header fix; e2e sign-in wait fixed for CI.
6 Dec: Design QA (7.6) fixes: verbatim claims show surrounding source text, flagged claims decidable at top on phones, stacked run history, 'Claim to decide'. lint, tsc, 28 unit, 32 e2e pass (4 skipped).
- 6 Dec: Design QA re-score of 8424271: 8.0 PASS. Polish left: claims copy sources, 'this claim' chip, run time wrap on phones, clipped report tabs.
