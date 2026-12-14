# Config record — Create Landing Page – kotlin-web-site

A short snapshot of the Air-side configuration beside the prompt it belongs to, so the
Air settings and this repository's history can be related to each other: instructions
change by PR, and this file records what the Air side is expected to be set to.

Air automation:
https://air.jetbrains.cloud/org/05cf1a7f-6ab5-713b-abd3-29d0c8a05e2d/automations/1879fc6f-9771-4953-9ea4-c953871010c7

| item | value |
|---|---|
| Purpose / ownership | Generate a reviewable kotlinlang.org landing page from a tagged KTL brief: branch + draft PR + preview, left for human review. Maintainer: KED Websites team. Air configuration editable by the maintainer. |
| Repository / revision | JetBrains/kotlin-web-site, default branch. Instructions: `.air/prompts/create-landing-page.md`, chaining into `.ai/skills/create-landing-page/`. |
| Trigger | YouTrack event: issue in project KTL tagged `air-create-landing-page` — **exact casing; Air matches tag filters case-sensitively**. Tag-only filter, no state/subsystem conditions. The KTL project must be onboarded to the Air automations workflow, otherwise events do not arrive at all. |
| Runtime | Air cloud agent, non-interactive. Model: keep the current default; a change is a maintainer decision recorded here. |
| Access | MCP tools come from the automation's **connectors** (YouTrack, Figma) — the single source of MCP configuration; no repo-level `.mcp.json`. Secret in Air Settings → Environment: `WEBTEAM_UI_NPM_TOKEN` (private npm registry for `npm ci` — a connector does not cover this; the name is case-sensitive). The GitHub App must be installed for this repository. |
| Delivery | Git output: push enabled; the agent creates branch `ktl-<id>-<slug>` and opens a **draft PR** itself. Permitted external writes: YouTrack comments, state changes, Stage URL — from the prompt's templates only (exempt from the no-LLM-comments rule per `AGENTS.md`). The automation never merges. |
| Limits / recovery | One run per trigger; **Prefer steering is ON** — new events on the same issue are forwarded to the active run (one active run per issue; prevents duplicate runs colliding on the deterministic branch name). Re-trigger after a completed missing-info or failure run: re-add the tag once the issue is updated. No self-retries. A run stuck waiting for human input is a prompt bug — fix the prompt, not the issue. |
| Validation | The first live ticket must be validated end to end before the automation is relied on: an accepted configuration is not a successful run. The first live ticket also makes a good benchmark case for the landing-page skill. |
