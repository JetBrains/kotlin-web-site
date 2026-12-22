---
name: add-case-study
description: Add one new case study to kotlinlang.org from a YouTrack issue. First a gate
  checks the issue data (company name, id, type, description, SVG logo attachment, unique id);
  if the gate passes, add the entry to data/case-studies/case-studies.yml, put the logo and
  the optional card preview image into public/images/case-studies/, run lint, then
  commit and open a PR. Use when asked to add, publish or wire in a new case study, or when
  given a YouTrack issue that adds one.
---

# Add a new case study

The full workflow lives in [`.ai/skills/add-case-study/add-case-study.md`](../../../.ai/skills/add-case-study/add-case-study.md).
That file is the source of truth and is agent-agnostic, so every agent running this
workflow behaves identically.

**Read that file now and follow it exactly.** Do not paraphrase it from memory. Its
binding references are:

- `data/schemas/case-studies.json` — the schema the entry must satisfy;
- `data/case-studies/_case-study.example.yaml` — the field example.

Claude-specific notes:

- Read the YouTrack issue with the YouTrack MCP tools: the issue, every comment, and the
  attachments. Download the SVG logo (and the PNG card preview, when it is attached) from
  the issue attachments. Do not create or redraw an image yourself — the workflow forbids
  it, with one exception: scaling the attached logo to 64 px height.
- Apply the input rules from the workflow: `KMP` in the issue means the type `multiplatform`
  and, without explicit platforms, `android` and `ios`; `CMP` means `compose-multiplatform`;
  when the issue does not give the id, make it from the company name in kebab-case.
- One issue can hold data for several case studies. Apply the gate and the build to each
  of them, with one branch, one commit, and one PR for the issue.
- The screenshot step: make the PNG with a Playwright script per the workflow. To attach
  it, use an upload tool when one is available (the YouTrack MCP); when it is not, convert
  the PNG to base64 and insert it through an SVG (a base64 data URI) in the PR description
  and in the issue comment.
- The workflow says "Do not wait for interactive input": if a gate check fails, report the
  problem and stop. Do not make a branch and do not change any file. When the issue does
  not give the insert position, post a comment on the issue (YouTrack MCP) and ask for it.
- The branch and its PR can already exist (a re-run): check out the branch, add new
  commits, and do not open a second PR.
- When the logo does not work on a dark background (and no `alternateLogo` file is given),
  or the workflow scaled it to 64 px height, or the logo is not SVG, or the preview is not
  PNG, put the warning into the PR description and post it as a comment on the issue
  (YouTrack MCP). The dark-background comment asks for a new logo and a re-run. Add
  `alternateLogo` only when the issue has a second logo file with an explicit note for it.
- At the commit step, follow the repository rules from `CLAUDE.md` for LLM-written commit
  messages and PR text, and add the Claude co-author line the session rules require.
