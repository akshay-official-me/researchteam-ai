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
