# ResearchTeam AI: competitor research (1 Dec 2026)

Method: product pages fetched 1 Dec 2026. **Verified** = read on the vendor page (URL given). **UNVERIFIED** = pages blocked (HTTP 403) or not rendered, so the claim is from general knowledge and must be re-checked before it is used in marketing.

## Matrix

| Capability | Perplexity | Elicit | Consensus | Undermind | ResearchTeam v2 |
|---|---|---|---|---|---|
| Cited answers | UNVERIFIED (page 403) | Verified: "View sources for answers" | UNVERIFIED (pricing page did not render) | Verified: "Every citation is verified" | Yes, every claim links to a passage in *your* sources |
| Works on your own documents | UNVERIFIED | Verified: Zotero import, chat with papers | UNVERIFIED | Verified: full-text paper library | Yes, paste sources; nothing is searched |
| Evidence / confidence signal | UNVERIFIED | Not on pricing page; "explanations for AI answers" is Pro | UNVERIFIED | Verified: "Evidence quality review" panel | Per-claim Critic verdict plus run-level confidence |
| Human review gate before export | UNVERIFIED | Not stated | Not stated | Not stated | **Yes: export locks until each flagged claim has a keep/remove/edit decision and a named approver** |
| Saved library | UNVERIFIED | Verified: Library in nav | UNVERIFIED | Verified: paper libraries | Search, filter, sort, tags, star, bulk actions |
| Team + roles | UNVERIFIED | Verified: Scale = real-time collab, admin panel | Verified: "Team and Enterprise" plan group exists | Verified: shared workspaces, team plan | Sample team, roles (simulated) |
| API | UNVERIFIED | Verified: API on Pro | UNVERIFIED | MCP link only | API keys screen (simulated) |
| Bring your own key | UNVERIFIED | Not stated | UNVERIFIED | Not stated | Yes (OpenAI, Anthropic, Gemini), key stays in the browser |
| Free tier | UNVERIFIED | Verified: limited agent, unlimited search | UNVERIFIED | Verified: $0, standard limits | Free, no key needed in demo mode |
| Price | UNVERIFIED | Verified: Pro $49/user/mo (annual $588), Scale $229/user/mo | UNVERIFIED | Verified: Pro $16/mo annual, Team $15/person/mo annual | Demo plans only; nothing is charged |

Sources: elicit.com/pricing, undermind.ai, consensus.app/pricing (rendered no prices), perplexity.ai/pro and scispace.com/pricing (403).
Undermind's "73% recall at 10 min" is the vendor's own benchmark, not independent.

## Features adopted
1. Per-claim evidence quality (Undermind) → Critic verdicts with confidence.
2. Library, saved work, teams, usage admin (Elicit Scale) → library, roles, usage and billing.
3. Cited sources everywhere (all) → each claim carries its source passage.
4. API and agent connectivity (Elicit, Undermind MCP) → API keys and integrations screens (simulated).
5. Re-run and retry → edit the brief and "Re-run with my edits"; each run is logged.

## Our edge (3)
1. **Review gate**: nothing exports until a named human has decided every flagged claim. None of the pages read states this.
2. **Your sources only**: it answers from the documents you give it, so no claim can come from an unseen paper; the Critic flags what your sources do not support.
3. **No key, no cost, shareable**: demo engine runs in the browser; a share link carries the brief only and re-runs, so no result is trusted from a link.

## Where we are weaker (honest)
No paper search or index (they search 138M+ papers per Elicit's page); the demo engine is extractive, not generative; team, billing, API and integrations are simulated; live BYOK mode is untested against real providers.
