---
name: create-landing-page
description: Turn a Marketing brief (text description, Figma prototype, or Lovable prototype)
  into a reviewable kotlinlang.org landing page following the Web team's conventions. Use when
  asked to create or redesign a campaign/landing page on kotlinlang.org, adapt a Lovable or
  Figma prototype into the site, or generate a landing page from a brief or YouTrack ticket.
  Covers the block conventions, metadata, analytics, forms, e2e spec, local preview and
  REVIEW.md handoff. Not for the standalone /lp/ static landing pipeline.
---

# Create a landing page

The full workflow lives in [`.ai/skills/create-landing-page/README.md`](../../../.ai/skills/create-landing-page/README.md).
That file and its references are the source of truth and are agent-agnostic, so every agent
running this workflow behaves identically.

**Read that file now and follow it exactly.** Do not paraphrase it from memory. Its binding
references are:

- `.ai/skills/create-landing-page/references/conventions.md` — the page conventions;
- `.ai/skills/create-landing-page/references/figma-input.md` — for a Figma input;
- `.ai/skills/create-landing-page/references/lovable-input.md` — for a Lovable input;
- `.ai/skills/create-landing-page/references/forms-analytics-metadata.md` — forms,
  analytics, metadata.

Claude-specific notes:

- **Figma inputs**: read the design live through the Figma MCP (`get_design_context`) if
  it is available and authenticated — walking the file at every breakpoint range as
  `references/figma-input.md` requires. If the MCP is unavailable, fall back to the
  exported frames/screenshots the requester supplied; say in `REVIEW.md` which path was
  used, because it changes the fidelity you can promise.
- **YouTrack-linked briefs**: fetch the issue (and the linked design/content tickets) with
  the YouTrack MCP if available; otherwise ask the requester to paste the brief text.
- The three failure modes the workflow exists to prevent: inventing copy, shipping inert
  controls, and starting markup before the block plan exists (`REVIEW.md` step 3).
