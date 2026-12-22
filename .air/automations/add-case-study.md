# Config record — Add Case Study – kotlin-web-site

A short snapshot of the Air-side configuration beside the prompt it belongs to, so the
Air settings and this repository's history can be related to each other: instructions
change by PR, and this file records what the Air side is expected to be set to.

Air automation:
<URL — to be filled in when the automation is created in Air>

| item | value |
|---|---|
| Purpose / ownership | Add one new case study to kotlinlang.org from a tagged KTL issue: gate-check the issue data, then branch + draft PR, left for human review. Maintainer: KED Websites team. Air configuration editable by the maintainer. |
| Repository / revision | JetBrains/kotlin-web-site, default branch. Instructions: `.air/prompts/add-case-study.md`, chaining into `.ai/skills/add-case-study/add-case-study.md`. |
| Trigger | YouTrack event: issue in project KTL tagged `air-add-case-study` — **exact casing; Air matches tag filters case-sensitively**. Tag-only filter, no state/subsystem conditions. The KTL project must be onboarded to the Air automations workflow, otherwise events do not arrive at all. |
| Runtime | Air cloud agent, non-interactive. Model: keep the current default; a change is a maintainer decision recorded here. |
| Access | MCP tools come from the automation's **connectors** (YouTrack) — the single source of MCP configuration; no repo-level `.mcp.json`. Secret in Air Settings → Environment: `WEBTEAM_UI_NPM_TOKEN` (private npm registry for `npm ci`; a connector does not cover this; the name is case-sensitive). The GitHub App must be installed for this repository. |
| Delivery | Git output: push enabled; the agent creates branch `ktl-XXXX-add-<company-name>-case-study` and opens a **draft PR** itself. On a re-run it reuses the existing branch and its open PR: new commits, no duplicate PR. Permitted external writes: YouTrack comments, state changes, issue attachments (card screenshots) — from the prompt's templates only (exempt from the no-LLM-comments rule per `AGENTS.md`). The automation never merges. |
| Limits / recovery | One run per trigger; **Prefer steering is ON** — new events on the same issue are forwarded to the active run (one active run per issue; prevents duplicate runs colliding on the deterministic branch name). Re-trigger after a completed gate-failure or failure run: re-add the tag once the issue is updated. No self-retries. A run stuck waiting for human input is a prompt bug — fix the prompt, not the issue. |
| Validation | The first live ticket must be validated end to end before the automation is relied on: an accepted configuration is not a successful run. A gate-failure run on an incomplete issue is the cheapest validation of the gate itself. |
