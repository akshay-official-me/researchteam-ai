# QA: researchteam-ai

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
