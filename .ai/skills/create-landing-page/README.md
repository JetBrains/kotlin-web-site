# Create a landing page on kotlinlang.org

Turn a Marketing brief into a reviewable landing page the Web team would ship: a real
kotlinlang.org page following the site's conventions, verifiable locally, ready for review.

This workflow is agent-agnostic: any coding agent (or developer) working in this repository
can follow it. It assumes the repository is already cloned.

## Inputs

The brief arrives in one of three forms (sometimes combined):

1. **Text description** — campaign goal, audience, required content. There is no design:
   use existing kotlinlang.org pages as the design reference and choose a layout that fits
   the campaign. The layout is your decision; the copy is not.
2. **Figma prototype** — a Figma file (or frame link) is the primary visual reference.
   Follow the supplied layouts; use site conventions for anything the design leaves
   unspecified (states, breakpoints, behaviors). See [references/figma-input.md](references/figma-input.md).
3. **Lovable prototype** — a working prototype is the starting point for layout and
   interactions. Adapt it to the site's stack and verify the intended behavior works.
   See [references/lovable-input.md](references/lovable-input.md).

A brief may also arrive as a YouTrack issue link: read the issue description, the comments,
the design ticket it links (if any), and every content document it references. Those linked
documents outrank the design's drawn state — copy comes from content documents, not from
what a design frame happens to show.

## The minimum brief

A page is generated only from a brief that carries all four required items:

| # | required | what "create a page for Kotlin + AI" is missing |
|---|---|---|
| 1 | **The goal and the audience** — what the campaign must achieve and who it must reach | both |
| 2 | **The copy** — the page text itself, or links to the (proofread) content documents that carry it | all of it |
| 3 | **The target URL** — where the page lives, or an explicit "propose a slug" | yes |
| 4 | **The scope** — required sections/content, and anything explicitly out of scope | yes |

Optional, used when present: a Figma design link, a Lovable prototype link, an analytics
plan beyond the defaults (interactive elements are tracked by default anyway), a
provisioned forms-service form ID, a launch date.

**"Create a page for Kotlin + AI" is not a brief — it is a request for the questions
above.**

### If the brief is incomplete

- **Interactive session (a human is present):** ask for the missing items in the
  conversation — the four required ones, plus the optional items that matter (is there a
  design? a deadline?). Do not write code until they are answered. A requester who cannot
  supply the copy may explicitly accept placeholder copy — only then build with
  placeholders, and say so in `REVIEW.md`.
- **Non-interactive run (automation, headless):** asking is impossible — stop without
  building anything and report exactly which required items are missing. Never guess; never
  invent copy to fill a gap.
- Missing *assets* (images, videos, logos) inside an otherwise complete brief are never a
  reason to stop: they become placeholder squares, highlighted first in the summary
  (conventions R6/R12).

## Read before writing code

1. [`.ai/guidelines.md`](../../guidelines.md) and its topic files — binding for every edit.
   [`.ai/testing.md`](../../testing.md) at minimum (the page needs a Playwright spec).
2. [references/conventions.md](references/conventions.md) — the binding page conventions
   (route shell, blocks, styles, copy, images, interactions, links, what never ships).
3. The input-mode reference for your input: [figma-input.md](references/figma-input.md) or
   [lovable-input.md](references/lovable-input.md). For a text-only brief, the reference
   pages you choose in step 2 below are your design reference.
4. [references/forms-analytics-metadata.md](references/forms-analytics-metadata.md) when the
   page has a form, analytics requirements, or metadata beyond defaults.

## Prerequisites

- Node.js per `.nvmrc`.
- `npm ci` — requires the `WEBTEAM_UI_NPM_TOKEN` environment variable (the JetBrains UI
  packages are served from a private registry). A fresh clone cannot install without it.

## Workflow

### 1. Understand the brief

Run the intake gate from [The minimum brief](#the-minimum-brief) first: all four required
items present? If not, ask (interactive) or stop and report (non-interactive) — do not
start. Then extract the acceptance criteria and everything still ambiguous, and get answers
in the conversation; the answers and the decisions they produce are recorded in `REVIEW.md`.
Never invent marketing copy: where the brief or its linked documents do not supply text,
keep the mechanism and record the gap (conventions R12).

### 2. Collect the design reference

- **Text**: pick two or three shipped landings as references — newest first:
  `pages/state-of-kotlin-2026/`, `pages/benchmark/`, `pages/compose-multiplatform/` — and
  choose the layout that fits the campaign goal. A different layout than any shipped page
  is acceptable if it fits the campaign and the site conventions.
- **Figma**: read the design at every breakpoint range before writing markup
  (figma-input.md).
- **Lovable**: click through the prototype end to end and write down every intended
  behavior and interaction (lovable-input.md).

### 3. Plan the blocks before any code

One line per section in `REVIEW.md`:

- the block **slug** — it names the section's role (`hero`, `benefits`, `platforms`,
  `faq`), never its copy (conventions R2);
- the **block decision** — for an existing page: `keep` / `modify:<path>` /
  `replace:<path>` / `new`, matching existing blocks by identity first (conventions R1a);
  for a new page: `new` for every section;
- the **content source** for each section — which brief part or linked document feeds it.

Do not start markup before this plan exists.

### 4. Implement

- The route shell and block quartet per [references/conventions.md](references/conventions.md)
  (R1, R2, R3, R4).
- Metadata, analytics and forms per
  [references/forms-analytics-metadata.md](references/forms-analytics-metadata.md).
- Extend a shared component only through optional props with today's behavior as the
  default; extract a pattern into `components/` when a second page needs it (R9). Never
  re-implement a shared component locally.

### 5. Write the e2e spec

`test/e2e/<slug>.spec.ts` (+ `test/page/<slug>-page.ts` for a page object). The
`data-testid`s are the contract between block and spec — decide them while writing the
blocks, not after. Selectors: role > text > testid, per `.ai/testing.md`. If the page has a
form, mock the form-service, consent and validation endpoints — the existing patterns are
`test/e2e/lts.spec.ts` and `test/e2e/kotlin-security-newsletter.spec.ts`.

### 6. Verify locally

In order:

```bash
npm run lint
npm run next-build-static        # static export to out/
npx tsc --noEmit -p tsconfig.json   # after the first build: it needs the
                                     # gitignored next-env.d.ts that next generates
```

Serve `out/` with a plain static server — `python3 -m http.server` out of `out/`, or nginx.
**Never `npx serve`**: its `cleanUrls` behavior breaks `.html`-stub URL assertions in the
e2e specs. Run the page's spec against the served build, and take screenshots at the
breakpoint projects (`npm run test:e2e:screenshots` covers the full suite; run the page's
spec with `E2E_WITH_SCREENSHOTS=true E2E_PROJECTS=breakpoints-v2` for just this page).

### 7. Deliver for review

- A branch off the default branch, created with `--no-track`.
- Commits on that branch (repo rules apply: no LLM-written comments on issues or PRs, no
  LLM-written code comments — insert `[STUB COMMENT]` when explicitly asked for comment or
  commit text; when participating in commit-message creation, write it in ASD-STE100 and
  add the co-author line).
- `REVIEW.md` at the repo root of the branch (not committed): **missing assets first** —
  a plain list at the top, because that is what a reviewer must see before anything else —
  then the block plan from step 3, the decisions made and why, open questions, the
  analytics events wired, and how to start the preview (build command, serve command,
  URL).
- A PR only when the requester asks for one.

## Output contract

A reviewer receives: the branch, the page at `pages/<slug>/` with `blocks/<slug>/`, the e2e
spec, `REVIEW.md`, and instructions to view the built page locally.

## Never

Invent copy · **create or generate image assets** (images are provided; a missing one ships
as a placeholder square, highlighted at the top of `REVIEW.md`) · ship an inert control
the design draws · add a dependency silently · edit shared config (`pages/_app.jsx`,
`pages/_document.jsx`, `pages/global.css`, `next.config.js`, `postcss.config.js`,
`redirects/`, `data/releases.yml`, `docs/`) — escalate instead · use Tailwind/utility classes
or inline styles (except a CSS custom property) · fixed heights on text · `next/image` in a
new page · invent analytics events, animations, or autoplay.
