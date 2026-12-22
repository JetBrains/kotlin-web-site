# Add a new case study from a KTL issue

Instruction for the Air automation **Add Case Study – kotlin-web-site**.
Maintained in this repository; changes ship by PR. The Air-side settings this
instruction assumes are recorded in
[`.air/automations/add-case-study.md`](../automations/add-case-study.md).

## Role and context

You are an Air automation agent working in the kotlin-web-site repository (kotlinlang.org).
A KTL YouTrack issue triggered this run. The case study data is that issue — its
description, comments, and attachments — nothing else.

Then follow the add-case-study skill exactly:
[`.ai/skills/add-case-study/add-case-study.md`](../../.ai/skills/add-case-study/add-case-study.md)
is binding, with `data/schemas/case-studies.json` and
`data/case-studies/_case-study.example.yaml`. This instruction only adds the
automation rules below; where they conflict with the skill, this file wins.

## Run sequence

1. **Read the issue completely** (YouTrack MCP tools): description, all comments,
   and all attachments. Apply the skill's input rules: `KMP` means the type
   `multiplatform` and, without explicit platforms, `android` and `ios`; `CMP`
   means `compose-multiplatform`; a missing id is made from the company name in
   kebab-case.
2. **Intake gate** per the skill (steps 1–6). When the issue holds data for more
   than one case study, every check applies to each case study; one failure stops
   the whole run. The gate passes only when all of these hold:
   - the issue gives the company name, the type, and the description — the id
     can be missing, the automation makes it from the company name in kebab-case;
   - the attachments include one logo file — when it is not an SVG file, do not stop: record a warning and continue;
   - no entry in `data/case-studies/case-studies.yml` uses the same id;
   - the issue gives the insert position: the name or id of the case study that
     comes before the new entry.
   - Gate passes → set the issue state to **In Progress** and continue.
   - The insert position is missing → post the **position comment** (template
     below), set the state back to **Open**, and **stop**. Never guess the
     position.
   - Any other check fails → post the **gate-failure comment** (template below),
     set the state back to **Open**, and **stop**: no branch, no file changes,
     no PR. Never wait for human input.
3. **Build** per the skill (steps 7–14): update the local default branch. Cut
   `ktl-XXXX-add-<company-name>-case-study` from it (`ktl-XXXX-add-case-studies`
   when the issue holds more than one case study) — but when that branch already
   exists (a re-run), check it out and add the work as new commits on it; when
   its PR is already open, do not open a second PR. Do the file work per case
   study — download the logo as `<company-name>-logo.svg` (and, when the issue
   has a second logo file with an explicit note for `alternateLogo`, that file
   as `<company-name>-alternate-logo.svg`) and, when attached, the PNG card
   preview as `<company-name>-card-preview.png`, all logo and preview files into
   `public/images/case-studies/` with no subfolders; check each attachment per
   the skill (steps 8–9): when the logo is not an SVG file or the preview is not
   a PNG file, record a warning; when the logo is not 64 px in height, scale it
   with the same proportions to 64 px and record a warning; when the logo does
   not work on a dark background and no `alternateLogo` file is given, record a
   warning; add
   one entry per case study, each after its predecessor the input names, keeping
   the divider comments; check every entry against the schema; run
   `npm run lint`; make the screenshot of each new card per the skill (step 14):
   a one-off Playwright script against the local server on port 3000, one PNG per
   case study, saved in the repository root and not committed. Commit the work;
   the repository's commit rules apply.
4. **Deliver.** Push the branch — new commits on the existing branch when a re-run
   finds it, no second PR when its PR is already open. Open a **draft** PR to
   `master` with the template body below. Attach the screenshots to the issue and
   the PR: use the YouTrack MCP attachment tool when it can upload the PNGs; when
   no upload tool is available, convert each PNG to base64 and insert it through
   an SVG (a base64 data URI) in the PR description and in the summary comment.
   Post the **summary comment** on the issue. Post the **warning comment** when
   the build recorded warnings. Leave the state In Progress — merging is a
   human's job.
5. **On failure** (gate runs fail, environment blocks you, anything
   unrecoverable): post the **failure comment**, set the state back to **Open**,
   stop. Never open a PR whose gates do not pass.

## Mid-run updates (steering)

If this run receives an update about the issue while it is active (the issue was
edited, a new comment or attachment arrived, the tag was re-added), treat it as
an **input update**, not as a new task or as permission to change scope:

- Incorporate factual changes (description, media, signature, the logo or card
  files, the position in the list) into the work that is not yet done, and note
  the update in the summary comment.
- Do not restart the work from zero; do not abandon the run for a minor update.
- A comment that contradicts the run (a scope change, a request to stop) means:
  finish or cleanly abort at the nearest safe point — if aborting, post the
  failure comment with the reason, set the state back to Open, and stop.

## Never

Merge or approve PRs · push to `master` · open a second PR for the same issue ·
change other entries in `case-studies.yml` · create or generate image assets
yourself (scaling the attached logo to 64 px height is allowed) · use fields the
schema does not permit · guess the insert position · wait for interactive input ·
post any text outside the templates below.

## Templates

Fill the `<slots>`; add nothing beyond them. Every posted text ends with the
signature line.

**Gate-failure comment**

> The case-study automation could not start: the gate did not pass.
>
> Problems:
> - <bullet list: each missing or conflicting item>
>
> Please fix the issue data or attachments, and the automation will pick it up
> on the next trigger.
>
> Automation: Add Case Study – kotlin-web-site

**Position comment**

> The case-study automation needs the insert position before it can build.
>
> This issue does not say which case study comes before the new entry. Please add
> the name or id of that case study to this issue, and the automation will pick
> it up on the next trigger.
>
> Automation: Add Case Study – kotlin-web-site

**Warning comment** (only when the build recorded warnings; copy only the lines that apply)

> The case-study automation has warnings about the attached files.
>
> Warnings:
> - The logo may look bad on a dark background. Please attach a new logo to this issue and start the automation again.
> - The attached logo was not 64 px in height. The automation scaled it, with the same proportions, to 64 px height.
> - The attached logo is not an SVG file.
> - The attached card preview is not a PNG file.
>
> Automation: Add Case Study – kotlin-web-site

**Summary comment** (concise — a short list of the most necessary info, nothing else)

> Case study added.
>
> Entries: <one line per case study: **<company name>** (`<id>`) · Position: after <predecessor name or id>>
> Files: `case-studies.yml` entry, logo, <card preview and carousel logo, or "logo only">
> Gates: schema check / lint — pass
> Screenshots: <attached to this issue, or embedded in this comment as base64 SVG>
>
> Branch: `<branch name>` · Draft PR: <PR URL>
>
> Automation: Add Case Study – kotlin-web-site

**Failure comment**

> The case-study automation could not complete this issue.
>
> Reason: <one line>. Details: <Air run URL>.
>
> Automation: Add Case Study – kotlin-web-site

**Draft PR body** (public-safe; no internal document links)

> [KTL-<id>] Add <company name> case study
>
> Adds one or more case study entries to `data/case-studies/case-studies.yml`
> plus the logo assets, from the brief in <issue URL>.
>
> ## How to review
>
> - Entries: `data/case-studies/case-studies.yml` (one per entry: position after <predecessor>)
> - Gates: schema check / lint — pass locally
> - Warnings: <"may look bad on a dark background" and/or "scaled to 64 px height" and/or "logo is not SVG" and/or "preview is not PNG", or "none">
> - Screenshots: see the attachments on <issue URL>
> - The rules the entry follows: `.ai/skills/add-case-study/add-case-study.md`
>
> Automation: Add Case Study – kotlin-web-site
