# QA — researchteam-ai auto-deploy (2026-12-05) — **PASS**
Reviewer: QA & Security Engineer · commit `75d8680` · live https://researchteam-ai.pages.dev

| Check | Result |
|---|---|
| Action run | [push to main](https://github.com/akshay-official-me/researchteam-ai/actions/runs/47541632973): build + deploy succeeded, first attempt; 28 unit, 32 e2e (4 skipped) |
| Live | 200; CSP (matches public/_headers), nosniff, X-Frame-Options, Referrer-Policy; home page identical to this run's deployment; all home-page scripts 200 |
| Live smoke | demo → workspace with dossiers |
| Security | PR runs get no secrets (deploy gated to push on main); token permission read-only; no secret patterns or .env files in history; npm audit 0 |

Shared workflow findings: /data/portfolio/_qa/autodeploy-QA-2026-12-05.md

---

# QA: researchteam-ai

## N1/N2 re-check on live, 2026-12-02, commit 654e384: **PASS**
Tester: QA Engineer 2. Site: https://researchteam-ai.pages.dev. No app code changed.

- **Live = 654e384:** 68 of 71 files of a fresh build match (build ID masked); the other 3 are build-ID-named manifests.
- **N1 fixed:** an edited, still-unsupported claim keeps its text and "edited by reviewer" through Keep, Remove, Keep, Remove. Kept: it exports in Markdown with the edit and prints as UNVERIFIED (unsupported); the original text does not return. Removed: neither text exports and the claim does not print; counted as 1 removed.
- **N2 fixed:** after reload (tick box empty) an approved dossier prints "Reviewed and approved by Dana Reviewer", with the same counts and labels (`docs/design-review/qa-v2c-print-reload.png`). It also holds after navigating away and back, and after typing another name without ticking (saved approver stays).
- **No false approval:** changing a decision after approval prints "Draft, not approved", also after reload; a re-run does the same.
- **Gates:** clean clone lint, tsc, 28 unit tests, build, `npm audit` 0. Repo e2e on live: 32 passed, 4 skipped (axe in Firefox). Own script in Chromium and Firefox: all of the above, no page errors.
- **Not verified:** physical printer or browser print dialog (print media emulation and PDF only), WebKit/Safari, real devices, live provider keys. 360px light/dark covered only by the repo e2e (no layout code changed).

## v2 re-test on live, 2026-12-02, commit 23495f8: **PASS (D1–D12 fixed; 2 minor non-blocking notes)**
Tester: QA Engineer 2. Site: https://researchteam-ai.pages.dev. No app code changed.

**Live = 23495f8:** fresh build compared file by file: 68 of 71 files match (HTML with build ID masked, RSC .txt excluded); the other 3 are build-ID-named manifests.

### D1–D12, re-checked on live (Chromium, own script)
| # | Result | Evidence |
|---|---|---|
| D1 | Fixed | Reviewer-edited false claim ("save 99% of all time") prints with "UNVERIFIED (unsupported)… edited by reviewer"; header has reviewer, date, counts; app page title hidden. Print media + generated A4 PDF; `qa-v2b-D1-print.png`. Removed claims do not print. |
| D2 | Fixed | Share page: no buttons or inputs in the report; prints "Shared brief, not human-reviewed" with the label. `qa-v2b-D2-share.png` |
| D3 | Fixed | Meta+Enter runs; Ctrl+Enter ignored while ⌘K is open; "turnaround"/"compare runs" gone; weekday/weekend line (2.6 / 3.3) matches my own count. |
| D4 | Fixed | `researchteam-audit-log.csv`; research heading. |
| D5 | Fixed | New email joins as Admin with Invite and is listed; an existing Viewer keeps Viewer, no Invite. |
| D6 | Fixed | Cancel and stubbed-401 live re-run both keep the saved report, with a message. |
| D7 | Fixed | 360px title column 214px (was about 110), light and dark. |
| D8 | Fixed | Menu: 0 focus escapes, Escape closes, focus returns, axe 0, Sign out present and works. |
| D9 | Fixed | All hidden: Tag/Delete disabled; partly hidden: only the shown row exported, tagged, deleted. |
| D10 | Fixed | 8 damaged-storage variants load every page tried; breadcrumb and tab title name the dossier; "Invite a teammate" unticked until an invite. |
| D11 | Fixed | Demo and live run times separated; demo time excludes pacing (7ms); Print/Copy/Download logged one review event for the run. |
| D12 | Fixed | README Limits accurate; per-competitor table with links, unread facts marked UNVERIFIED. |

### Minor, non-blocking (both are conservative: nothing false is shown as verified)
- **N1.** "Keep, mark unverified" stays on an already edited, still-unsupported claim; pressing it drops the edit and restores the original text (seen on screen; also true at e151e73, missed last round). Fix: hide Keep while the decision is an edit, or keep the edited text.
- **N2.** After reload, an approved dossier printed from the browser menu is headed "Draft, not approved" (labels and counts stay correct). Fix: derive the header from the saved approval status and reviewer.

### Regression and security
- Clean clone: `npm ci --include=dev` (this machine sets NODE_ENV=production), lint, tsc, 27 unit tests, build, `npm audit` 0. Repo e2e on live: 30 passed, 4 skipped (axe in Firefox), Chromium + Firefox.
- Run, edit and re-check, approve, Markdown copy and download (labels present), share link: work.
- Headers present; `/.env`, `/.git/config` 404; no key patterns in the new commits; markup typed as reviewer name stayed inert; fake BYOK key not in storage, cookies or URL; the only external host contacted was the stubbed provider in the BYOK test. No page errors apart from that forced 401.
- 360px light and dark: no sideways scroll on 13 pages; 1280 spot check fine. Design review "no generic AI look": **PASS**. Screenshots: `docs/design-review/qa-v2b-*.png`.

### Not verified
Live BYOK with a real OpenAI, Anthropic or Gemini key; WebKit/Safari and real devices; Firefox beyond the repo e2e; a physical printer or the browser's print dialog; screen readers; Lighthouse; competitor links' content (6 of 7 sampled answered 200, Trustpilot refused the automated check with 403).

---

# Earlier rounds

## v2 verdict on live, 2026-12-02, commit e151e73: **FAIL (2 blockers, 10 other defects)**
Tester: QA Engineer 2. Site: https://researchteam-ai.pages.dev. Against PRODUCT-UPGRADE.md + DESIGN-BAR.md. Line numbers refer to e151e73. No app code changed.

**Live = e151e73:** fresh build compared file by file: 68 of 71 non-RSC-text files match (HTML compared with the build ID masked). The other 3 are build-ID-named manifests, so their paths differ per build.

### Blockers
- **D1. Print / Save as PDF drops every UNVERIFIED label.** Steps: load sample, run, "Edit and re-check" the flagged claim to "Clients will save 99% of all time forever.", enter name, approve, Print. The PDF shows the claim as normal text with only a thin coloured edge: no UNVERIFIED/unsupported label, no "edited by reviewer", no reviewer name, date or review summary, and the page title reads "New research". Evidence: `docs/design-review/qa-v2-D1-print.png`; the Markdown export of the same report does label it. Cause: the badge row is `print:hidden` (`components/report-view.tsx:48` area). Fix: print a text label "UNVERIFIED (status): reason" and "edited by reviewer" on every non-supported claim; add a print-only header with title, reviewer, date and counts; hide the app page header in print; add an e2e test under `emulateMedia({media:"print"})`.
- **D2. The read-only share page shows review buttons that do nothing.** Open a copied share link: "Keep, mark unverified", "Remove", "Edit and re-check" are shown; clicking Remove changes nothing (`components/pages/share-page.tsx:31`, `setDecision={() => {}}`). Evidence: `qa-v2-D2-share.png`. Fix: add a `readOnly` prop to ReportView that hides the decision buttons and the edit form; test it.

### Other defects (fix before PASS)
- **D3. Claims that are not true.** (a) Settings lists "⌘/Ctrl Enter: Run the research team" (`settings-page.tsx:9`); there is no handler, and pressing it does nothing: implement it or remove the row. (b) Landing says analytics show "review turnaround" (`landing.tsx:14`); Analytics has none. "compare runs" (`landing.tsx:13`): only a flat run list exists. (c) Analytics says "weekends are quiet" (`analytics-page.tsx:46`, hard-coded); the seeded data had Sat 14 and Sun 10 runs against Wed 4. Compute the sentence or drop it.
- **D4. Copy left over from InsightBoard.** Audit log downloads as `insightboard-audit-log.csv` (`activity-page.tsx:17`); landing heading "A full analytics workspace, not a chat box" (`landing.tsx:64`). Fix: `researchteam-audit-log.csv` and a research heading.
- **D5. Email sign-in says "Admin" but gets no admin rights.** Sign in as sam.lee@acme.example: header shows Admin, Team has no Invite, role or remove controls, and Sam is not in the member list (`signin-page.tsx:24`, `team-page.tsx:17-18`). Fix: add the signed-in user to members, or derive `canEdit` from the session role.
- **D6. Cancelling a re-run hides the saved report.** Open `?id=seed2`, "Run again", Cancel: summary, report and export gate disappear until reload (`workbench.tsx:68` clears run and decisions before the new run succeeds). Fix: keep or restore the previous run and decisions on cancel or error; add a test.
- **D7. 360px Library is squeezed.** Titles wrap in a column about 110px wide, 5 to 6 lines each (`qa-v2-360-light-3-library.png`; `library-page.tsx:47` area). Fix: below `sm`, move the status badge under the title.
- **D8. 360px menu and sign out.** The menu says `aria-modal` but focus leaves it on the 11th Tab, after which Escape no longer closes it (`shell.tsx:151` area); axe `aria-allowed-role` on that `aside`. There is no Sign out button below 640px (only inside ⌘K). Fix: use the Modal's focus trap and document-level Escape on a `div role="dialog"`; add Sign out to the menu.
- **D9. Bulk actions hit hidden rows.** Select a dossier, search "zzzz" (0 shown): "1 selected" and Delete stays enabled (`library-page.tsx`, `remove`, `tagSel`, `exportSel`). Fix: act only on selected AND shown, or say "n hidden selected" and confirm.
- **D10. Dead-ends in data.** (a) `localStorage["rt.dossiers.v1"]="{}"` gives "This page couldn't load" on every workspace page with no reset (`dossiers.ts:45`). Validate it is an array, else re-seed. (b) Dossier pages show breadcrumb and tab title "Workspace" (`nav.ts:21`): show "Library / dossier title". (c) "Get set up" has "Invite a teammate" already ticked on a new workspace because 5 members are seeded (`overview-page.tsx`).
- **D11. Analytics and audit accuracy.** "Average run time 3121 ms, demo runs are fast" mixes seeded 14s live runs with demo runs, and new demo runs include the 1.8s display pacing. Copy and Print approve a dossier but log no "review" event, so "Reviews approved" counts Download only (`workbench.tsx`, `download` vs `copy`/print).
- **D12. Docs.** README "Limits" still says nothing persists except a "guide dismissed" flag (false in v2). `research/COMPETITORS.md` lacks the per-product onboarding, UI pattern, praise/complaint notes and links PRODUCT-UPGRADE step 1 asks for; Perplexity, Consensus, SciSpace stay unverified (honestly labelled).

### What passed
- Clean clone: `npm ci`, lint, tsc, 24 unit tests, build, `npm audit` 0. Repo e2e against live: 20 passed, 4 skipped (axe in Firefox), Chromium + Firefox.
- All pages clicked: landing, one-click and email sign-in, 3-step onboarding, 10 workspace pages, dossier, share, 404, ⌘K, notifications, reset demo. Signed-out redirect works.
- Core flow: run, cancel, retry, edit-and-rerun (logged in history). Export locked until decisions + name (2+ chars) + tick. Markdown download and copy correct, with labels. Decisions, tags, roles, dossiers persist across reload. Library search, status filter, sort, tag, delete + undo, CSV (formula prefix in code).
- Security: CSP, XFO DENY, nosniff, referrer and permissions policy on 3 of 3 requests (CSP allows inline scripts); `/.env`, `/.git/config` 404; no key patterns in git history; HTML/script payloads in topic, source, claim, tag, workspace name and crafted share links did not execute; damaged share links show an error; BYOK key (stubbed 401) not in storage, cookies or URL; created demo API key not stored in full; no external requests in demo mode other than the stubbed provider call in the BYOK test.
- 360 and 1280, light and dark: no sideways scroll found; axe clean on onboarding, palette, notifications, invite, results and edit states (repo e2e covers all pages + 44px). Newsreader/IBM Plex load; reduced motion leaves no running animation. No page errors apart from the forced D10a case.

### Design review: no generic AI look: **PASS** (D1, D4, D7 still block shipping)
Own identity: Newsreader + IBM Plex, warm paper / deep navy, brass and vermilion, custom glyphs; both themes designed; specific fictional sample data; empty states present. Weak spots: 360 Library (D7), copied heading (D4), analytics y-axis ticks like 3.5 runs.
Screenshots: `docs/design-review/qa-v2-{1280,360}-{light,dark}-{1-overview,2b-review,3-library}.png`.

### Not verified
Live BYOK with a real OpenAI, Anthropic or Gemini key; WebKit/Safari and real devices; Firefox beyond the repo e2e; an actual printer/PDF dialog (print checked by media emulation); screen readers; Lighthouse.

---

## Rounds before v2 (v1)

## Round 1 on live, 2026-12-01, commit 4d23c0e: **FAIL (one small fix, then PASS)**
Tester: QA & Security Engineer. Site: https://researchteam-ai.pages.dev. Clean clone, `npm ci`.

### Blocking defect
1. **Dark mode never applies on load.** A saved choice (`localStorage.theme=dark`) and an OS dark preference are both lost after load: `<html>` ends with no `dark` class and the body is light (rgb 243,239,230). Only the toggle button works, and it resets on every reload. Cause: the head script adds the class, then React overwrites `<html className>` during hydration (this is also the cause of the React error #418 seen on every load, 4/4). Fix: stop React owning the `<html>` class. Move the three font-variable classes from `<html>` in `src/app/layout.tsx:20` to `<body>`, keep `suppressHydrationWarning` on `<html>`, then re-run with `colorScheme: dark` and with `theme=dark` + reload and check the console has no #418. Add an e2e test for both.

### Functional and security: PASS (except the defect above)
- Clean clone: lint clean, 20 unit tests, `next build` OK, `npm audit` 0 vulnerabilities. Note: with `NODE_ENV=production` set in the shell, `npm ci` skips dev deps and with `NODE_ENV=development` the build fails; use an unset NODE_ENV (a note for README, not a defect).
- Repo e2e against live: 11/11 (axe plus 44px targets, light and dark, 360 and 1280).
- Sample mode: result in about 0.1s after the click (target 30s). Planner, Researcher, Writer and Critic show Done with handoff labels and inputs/outputs per step.
- Critic: my own sources and claims. "Acme loses 40%..." (source says 4%) flagged, "growing 200%" flagged (figure not in source), "Onboarding is slow" supported. Reasons given. Too-thin topic gives an honest "No relevant passages" error.
- Review gate: Download and Copy Markdown disabled until every flagged claim is decided, a name is entered and approval is ticked. Download gives a .md with UNVERIFIED marks and the reviewer name. Print layout hides controls.
- Honesty: "Demo engine: quotes found in your sources, checked by rules. No LLM wrote this." Sample is labelled fictional. Matches the code.
- BYOK: key never in local or session storage (a 401 from a stubbed provider shows an error alert).
- XSS: `<script>` and `<img onerror>` in topic and source title render as text.
- Headers on 3 repeated curls: 200 each time, CSP, XFO DENY, nosniff, referrer policy and permissions policy present.
- No sideways scroll at 360 or 1280, light and dark.

### Design review: no generic AI look: **PASS** (with the dark-mode fix above as a condition)
Screenshots in `docs/design-review/` (1280 and 360, light and dark, home, run, review).
- Own identity: Newsreader serif headings with IBM Plex, warm paper, navy ink, brass and vermilion accents. Not the default shadcn look, no purple gradient, no emoji icons (custom SVG agent icons and logo).
- Dark is a designed palette (deep navy with brass buttons), not an inverted light theme, once the toggle is used.
- The review view has clear hierarchy: the flagged claim has a vermilion edge and decision buttons; supported claims stay quiet.
- Polish suggestions, not blockers: the hero card illustration is faint (three grey lines and four circles) and could show a real flagged claim; at 360px the run result sits below the long brief form, so scroll to the result after Run.

### Not verified
Live BYOK with a real OpenAI, Anthropic or Gemini key; Firefox and WebKit on the live site; Lighthouse not run; reduced-motion behaviour not checked.

## Round 2 on live, 2026-12-01, commit 06e9311: **FAIL (design regression, one-line fix)**
Clean clone: lint clean, 20 unit tests, build OK, audit 0. CSP and headers present on 3 of 3 curls (200). Repo e2e against live: 13/13 (axe, 44px, 360 and 1280, light and dark, new theme tests).

### Fixed since round 1
- Dark mode: saved choice and OS dark preference both apply on load (2 runs each). No console errors and no React #418 on any run. The hydration mismatch in the onboarding guide state was the real cause.
- 360px "Jump to results" link: visible only below the desktop breakpoint, 44px high, scrolls to the results. No sideways scroll at 360 or 1280.
- Handoffs and export gate regression: Download Markdown disabled until flagged claims are decided plus a name plus the approval box; enabled after.

### Blocking defect: web fonts no longer load, so the identity is gone
Computed `h1` font-family on live is the system stack (-apple-system, Segoe UI, Roboto), not Newsreader; body is not IBM Plex. Light and dark. Screenshots `docs/design-review/qa2-*` show Arial-like text with odd word spacing, and digits in the placeholder text render with wide gaps. Cause: commit 06e9311 moved the three `next/font` variable classes from `<html>` to `<body>` in `src/app/layout.tsx`. The tokens `--font-sans`, `--font-display` and `--font-mono` are defined at `:root` in `globals.css:48-50` and reference `--font-*-src`, which now exists only on `<body>`, so they resolve to nothing. This follows my round 1 suggestion; that suggestion was wrong, and the hydration fix by the developer already removed #418, so the move is not needed.
**Fix:** restore `className={`${sans.variable} ${mono.variable} ${display.variable} h-full antialiased`}` on `<html>` (keep `suppressHydrationWarning`) and keep everything else from 06e9311. Verified in a scratch copy: serif heading font returns, saved dark and OS dark both still apply, 0 console errors. Then add an e2e check that `getComputedStyle(h1).fontFamily` starts with the display font.

### Design review: no generic AI look: **FAIL as deployed** (becomes PASS with the fix above)
- With fonts working (round 1 screenshots `docs/design-review/{1280,360}-*`): own "dossier" identity, designed dark palette, custom SVG. The new hero (flagged claim card with a dotted handoff line and P/R/W/C markers) is stronger than round 1.
- As deployed, the serif and Plex pairing is lost, which removes the main identity carrier. The page then looks like a default system-font template.
- Screenshots for this round: `docs/design-review/qa2-{1280,360}-{light,dark}-{1-home,2-run,3-review}.png`.
Not verified: live BYOK with a real key; Firefox and WebKit on live; Lighthouse; reduced motion; the screenshots after the fix (only the scratch copy was checked, by computed style, not visually).

## Round 3 on live, 2026-12-01, commit aba7f0b: **PASS**
Clean clone: lint clean, 20 unit tests, build OK, audit 0. CSP, XFO DENY and nosniff present on 3 of 3 curls (200). Repo e2e against live: 13/13 (axe, 44px, 360 and 1280, light and dark, theme tests).
- Fonts: computed `h1` font-family is Newsreader in all 4 viewport and theme runs (waited 2s). Plex Sans and Mono are in use for body and labels.
- Dark: a saved dark choice and an OS dark preference both apply on load (2 runs each). 0 console errors, no React #418, in all 8 runs.
- 360px: "Jump to results" link visible below the desktop breakpoint and scrolls to the results; no sideways scroll at 360 or 1280.
- Regression: handoffs visible; export disabled until flagged claims are decided plus a name plus the approval box; enabled after.
### Design review: no generic AI look: **PASS**
Screenshots: `docs/design-review/qa3-{1280,360}-{light,dark}-{1-home,2-run,3-review}.png` (earlier `qa2-*` files show the font regression and can be deleted). Serif headings, brass and vermilion on ink-navy dark, paper light, a flagged-claim hero card with a dotted handoff line and P/R/W/C markers, no emoji, no purple. It reads as a dossier tool, and it is distinct from flowpilot-ai and insightboard-ai.
Not verified: live BYOK with a real key; Firefox and WebKit on live; Lighthouse; reduced motion.
