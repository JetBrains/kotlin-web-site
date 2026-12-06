# Landing-page conventions · kotlinlang.org

The conventions the Web team applies to landing pages today. Binding for every page built
with the [create-landing-page](../README.md) workflow.

Precedence when sources disagree:

0. The brief's ticket, the comments of the design ticket it links, and the content
   documents it links — they outrank any design's drawn state.
1. [`.ai/guidelines.md`](../../../guidelines.md) and its topic files.
2. The site's shipped landings, **newest first**: `pages/state-of-kotlin-2026/`,
   `pages/benchmark/`, then `pages/compose-multiplatform/`, `pages/multiplatform/`. When
   prose and a shipped page disagree, the page wins; when two pages disagree, the newer
   wins. **Except when the work changes a shipped page** (R1a): then that page's own blocks
   are the convention.
3. This file.

## R1 — the route shell

- A page is `pages/<slug>/index.tsx` with a **default export**; the folder name is the URL
  (`/<slug>/`, trailing slash). Nothing registers it.
- The body is `<LandingLayout>` (`components/landing-layout/landing-layout.tsx`) with
  `title`, `description`, `theme`, `hideTopMenu`, `currentTitle`, `currentUrl`,
  `ogImageName`, `dataTestId="<slug>-page"`; then one wrapper `div.wrapper`
  (`overflow-x: clip; position: relative` in `pages/<slug>/index.module.css`) →
  `div.ktl-layout-v2.ktl-layout--center` → the blocks.
  Reference: `pages/state-of-kotlin-2026/index.tsx`.
- `export const <X>_TITLE` and `<X>_URL` live in the route module.
- `ogImageName` is a file name in `assets/images/open-graph/`; the URL is
  `/assets/images/open-graph/<name>`. If there is no share image, leave the prop out
  (falls back to `general.png`) and record it as an open question. Never point at a file
  that does not exist.
- Nothing at render time may touch `window`/`document` (static export): DOM access in
  `useEffect` and handlers only.
- Title and description never ship as a placeholder, a ticket id, or a working title.

## R1a — changing a shipped page

A redesign of a page that already exists changes that page **in place**; it is not a new
page next to it.

- The route module is edited, not rewritten: keep its shell props as they are
  (`pages/compose-multiplatform/index.tsx` keeps its top-menu props, not the newest
  landing's `hideTopMenu`).
- Every target section gets a **block decision** before markup: `keep` (the shipped block
  already matches), `modify:<path>`, `replace:<path>` (a new block takes an old block's
  place), or `new`. Match by identity first — the same route's blocks under
  `blocks/<slug>/` — and by pixels only for the rest.
- Dead code goes in the same change: a block no section maps to is deleted with its images
  and its e2e tests.
- The page's conventions win over the newest landing inside its blocks: file shape,
  container classes, text helper, image handling, testids. Read two of the page's blocks
  before writing the first line.

## R2 — composition

- Blocks are listed in order in the route module, nothing between them. Every block is a
  `<section>` at its root.
- Rhythm is the block's own padding: `.wrapper { padding: 72px 0 }` is the newest convention
  (`blocks/state-of-kotlin-2026/questions/questions.module.css`). Write the number the
  design shows, never rounded. No external vertical margins on the block root.
- Block root: `<section className={styles.wrapper} data-testid="<page>-<slug>" id="<slug>">`.
  `id` is the anchor the page links to. No **nested** `<section>` carrying a `data-testid`
  — inner groups are `div` (the e2e specs count `section[data-testid]`).
- The slug names the section's **role**, never its copy: `hero`, `benefits`, `platforms`,
  `faq`, `cta`. Not a heading's first words, not a person's name, not one card's title. The
  slug becomes the folder, the `id`, and every testid.
- A full-width background plate goes on an inner element, not the route wrapper. Page-level
  decor lives on the page wrapper (`pages/state-of-kotlin-2026/index.module.css`).
- Chrome (header, footer, top menu) is `LandingLayout`; it is never generated.

## R3 — grid and cards

- The container is `ktl-layout-v2 ktl-layout--center`: content width 1144 / 952 / 760 /
  568 / 424 / 312. A block never sets its own `max-width`/`margin: auto` to fake the
  container. `@webteam/layout` is **not** this project's grid — do not import it.
- Section grids are CSS grid/flex in the block's module css; write the collapse where the
  design's frames collapse (`questions.module.css`:
  `grid-template-columns: repeat(2, minmax(0, 1fr))`, stacked `minmax(0, 1fr)` under
  `--ktl-tl-down`).
- Cards are mostly plain `div` + module css (`.card` in `questions.module.css`:
  padding 24, radius 8, `#fff`). `@rescui/card` `cardCn` only where a rescui card is meant.
  A card that is a link is an `<a>` or has one inside — never a click-only `div`.
- No design-derived fixed card height — `min-height` only, and only when the design keeps
  a card taller than its content at every width; rows equalize with `grid-auto-rows: 1fr` /
  `align-items: stretch`. Bottom-pinned card contents use `justify-content: space-between`;
  the pin is dropped at the stacked width.

## R4 — styles

- One `<block>.module.css` per block, imported as `styles`. Classes are camelCase
  (`styles.downloadButton`). No global selectors except `:global(...)` for a third-party
  node.
- Line 1 of every module that uses a breakpoint:
  `@import "@jetbrains/kotlin-web-site-ui/out/components/breakpoints-v2/media.pcss";` —
  an unknown `--ktl-*` custom media fails the build.
- Breakpoints, **desktop-first, wide → narrow**: base rules = the widest frame, then
  `@media (--ktl-ds-down)` 1190, `--ktl-tl-down` 1000, `--ktl-ts-down` 808,
  `--ktl-ml-down` 640, `--ktl-ms-down` 472. Write a rule only at the query where the
  design's structure actually changes.
- Raw px and hex are this project's norm, but use a token where one exists:
  `var(--ktl-box-section-s|m|l)` = 24/32/48, `var(--ktl-box-page-s|m|l)` = 64/72/96,
  `var(--ktl-box-block-s|m|l)` = 4/8/16.
- Typography is the rescui role, never a hand-set `font-size`/`line-height` for system
  text: `useTextStyles()` → `textCn('rs-h1')`, `rs-text-1` (option `{ hardness: 'hard' }`),
  `rs-link`, `rs-super-hero` on the hero h1. A size that must differ at a narrow width goes
  through the role's own variable (`--rs-h1-font-size-mobile`), recorded as a deviation.
- Text-bearing blocks: `min-height`, never `height` + `overflow: hidden`.
- Gradients/backgrounds exactly as the design draws them; the brand gradient is not invented.
- CSS nesting is allowed (`&:hover`). The `ktl-*` global utility classes exist but the
  newest landing writes padding in the module.

## R5 — copy

- Copy verbatim from the brief's content sources (or the design when no document exists):
  never reworded, never re-cased. Plain strings in JSX, in an array at the top of the block
  file, or in `<slug>-data.tsx`.
- Non-breaking spaces: `&nbsp;` in JSX text. In a string constant, prefer a `ReactNode`
  entry so no `dangerouslySetInnerHTML` is needed.
- Long rich text (FAQ answers) is Markdown through `Markdown` from `@/utils/mdToHtml`
  with link overrides (`blocks/state-of-kotlin-2026/faq/faq.tsx`).
- Page `<title>` and description are the `LandingLayout` props, from the brief. If the
  brief has none, record the gap — never invent marketing copy.
- Numbers, product names, years exactly as supplied.

## R6 — images, logos, icons, video

- **Images are never created.** Every image asset is *provided* — by the brief, the design,
  or the ticket — or already in the project. Never generate, draw, or hand-vendor an image
  the project does not have; a missing asset ships as a placeholder square (R12) and is
  highlighted at the top of the summary.
- Raster in a page: `<img src="/images/<slug>/<name>.webp" alt width height>` with the file
  under `public/images/<slug>/` (`blocks/state-of-kotlin-2026/numbers/numbers.tsx`). Plain
  `<img>` — **no `next/image` in a new page** (`no-img-element` is off). A page being
  changed keeps its own image convention (R1a).
- **Reuse before vendoring**: an image the page already ships is imported from where it is;
  company logos live in `public/images/companies/` and `public/images/case-studies/`, with
  lists in `components/customer-logo-marquee`. Check before adding a new file.
- **Size budget**: a raster is exported at 2× its largest displayed size, WebP (PNG only
  for a cut-out), about 500 KB at most. Decor never ships at the design-tool original.
  A file over budget is named in `REVIEW.md`.
- SVG: a `/images/…` URL via `<img>`, or an inline `<svg>` for small marks. A static import
  gives an object — render `x.src`.
- Icons: `@rescui/icons`. An icon the installed version lacks is looked up in the package's
  newer versions first (a version bump is proposed, never made silently); a library icon is
  never vendored as an svg.
- Decor is `<img>` + absolutely positioned module css, `aria-hidden` or `alt=""`
  (`blocks/state-of-kotlin-2026/shared/floating-shape/`). Parallax only when stated.
- Video: YouTube via `@jetbrains/kotlin-web-site-ui/out/components/youtube-player`. A short
  product clip is a self-hosted muted `<video>` that plays in view, pauses off-screen,
  respects `prefers-reduced-motion`, keeps a user pause, and labels its play/pause control
  (`blocks/compose-multiplatform/platform-benefits-block/phone-video.tsx`). A design node
  that is a video needs the actual file (get it through the ticket); it is never faked.

## R7 — interactive patterns

Prefer what the project has (`components/`, the kit) before building new:

| design shows | use | example |
|---|---|---|
| FAQ / accordion | `Accordion` + `Collapse title borderBottom` from `@rescui/collapse`; in columns: `components/columned-faq` | `blocks/state-of-kotlin-2026/faq/faq.tsx` |
| logo strip (moving) | `components/marquee`; shipped lists: `components/customer-logo-marquee` | `blocks/state-of-kotlin-2026/organizations/organizations.tsx` |
| mobile carousel / quote gallery | `components/snap-carousel` (no autoplay for long text) | `blocks/compose-multiplatform/quote-section/quote-section.tsx` |
| sticky section nav | `components/sticky-header` + `@rescui/switcher` | `blocks/state-of-kotlin-2026/section-nav/section-nav.tsx` |
| tabs | `@rescui/tab-list` | `pages/education/index.tsx` |
| code sample | `components/code-highlight` (static) / `components/code-block` (Playground, client only) | `blocks/server-side/how-to-start/how-to-start.tsx` |
| code card with Run/Open | a live Kotlin Playground, never a screenshot (`import('kotlin-playground')`, Run → `execute()`, open → `generateCrosslink`) | `blocks/compose-multiplatform/playground-block/index.tsx` |
| share buttons | `components/social-share` | `blocks/state-of-kotlin-2026/hero/hero.tsx` |
| floating shapes with depth | `FloatingShape` + `useParallax`, page-local shared pieces | `blocks/state-of-kotlin-2026/shared/floating-shape/` |

- **A control the design draws is never shipped inert.** A button with no handler and no
  `href` is not a deliverable: build the behavior it implies, or leave the control out and
  ask.
- Carousels of long text (quotes, testimonials) have **no autoplay** — prev/next and the
  counter only (project decision).
- Smooth in-page scroll is `scrollIntoView({ behavior: 'smooth' })` in an `onClick` with
  `preventDefault` on a real `<a href="#id">` (`blocks/state-of-kotlin-2026/questions/questions.tsx`).
- Analytics: interactive elements fire `trackEvent` **by default** — video play/pause,
  form submit, tabs, switchers, carousels, and any other state-changing control; Marketing
  does not need to ask. Plain links and CTA buttons are the exception: GTM already tracks
  every link click, so they get no event of their own. Naming and examples:
  [forms-analytics-metadata.md](forms-analytics-metadata.md).
- State/motion beyond the above is a question for `REVIEW.md`, not a guess.

## R8 — accessibility and links

- One `h1` per page — the hero (`textCn('rs-super-hero')`); section titles are `h2` with
  `textCn('rs-h1')`; lower levels `h3`/`h4`. The e2e spec counts `h1` = 1.
- Links: `<a className={textCn('rs-link')} href>`. CTAs are `@rescui/button`
  `<Button href mode="rock" size="l">`; a narrow-width switch is `useMS() ? 'm' : 'l'`.
- External links: `target="_blank" rel="noopener noreferrer"`. A `kotlinlang.org` URL is
  **internal**: write the path (`/case-studies/…`), same tab, no `target="_blank"`.
  `/docs/…` is internal too. Keep the trailing slash.
- Decorative images `alt=""`; interactive things reachable by keyboard.
- Test hooks: `data-testid="<page>-<slug>"` on the block root, and `<page>-<slug>-<part>`
  ids only for what the spec will query. They are the e2e contract, written **before** the
  spec.

## R9 — what never goes into a page

- No `@webteam/layout` (`Row`/`colCn`/`Section`/`Container`), no `wt-*` classes.
- No edits to `pages/_app.jsx`, `pages/_document.jsx`, `pages/global.css`,
  `next.config.js`, `postcss.config.js`, `redirects/`, `data/releases.yml`, `docs/` —
  shared or code-owned. A need there is an escalation.
- No new dependency in `package.json`; a version bump is proposed with the reason.
- Shared components are **extended, not re-implemented**: a behavior a component almost
  covers gets an optional prop whose default keeps today's behavior
  (`components/snap-carousel`: `navigationAlign`, `adaptiveHeight`, `fadeSlides`); a
  pattern a second page needs is extracted into `components/` (`components/columned-faq`).
  Never a local copy of what `components/` already provides.
- No Tailwind or utility classes; inline `style={{}}` only for a CSS custom property
  (`--sok-heading-title-max-width`). No GTM/analytics snippets beyond `trackEvent`. No
  `dangerouslySetInnerHTML` for anything but a static copy string with `&nbsp;`. No fixed
  heights on text, no `!important`, no lorem.

## R10 — theme

- One theme per landing: `theme="light"` on `LandingLayout` for a light design
  (`pages/state-of-kotlin-2026/index.tsx`), default `'dark'` otherwise
  (`pages/compose-multiplatform/index.tsx`). Colors are written for that theme directly.
- An island of the other theme is wrapped in `ThemeProvider` from `@rescui/ui-contexts`.
- No theme switcher. Do not build one.

## R11 — behavior the design leaves open

Sources, in order: an annotation on the design node; the behavior of the library component
the design instance implies; a project convention (this file). If none applies and the
element looks animated or stateful, it is a question for `REVIEW.md` — never a guess.

## R12 — missing content

Content is missing only after R13's sources were read. Then:

- A repeated block the design draws one item of (a slider with one slide, an accordion with
  one answer) is **built with the full mechanism and the available content repeated**, so a
  reviewer can operate it. Never a cut-down mechanism, never invented copy.
- An asset the project has no file for (a product screenshot, a video, a photo, a missing
  logo) is **recorded, never created and never faked**: ship a plain placeholder square at
  the design's dimensions (`min-height`/`aspect-ratio`) on the design's ground with
  *nothing drawn inside* — no imitation, no generated stand-in. **Missing assets are the
  first section of `REVIEW.md`** — a reviewer sees what is missing before anything else.
  When the file arrives it replaces the placeholder and nothing else changes.

## R13 — sources of truth beyond the design

A page is built from, in order of precedence:

1. **Agreed deviations** — the ticket, its subtasks, and the comments of the design ticket
   it links. Copy changed in a comment beats the design; a control removed in a comment is
   removed.
2. **Content documents the ticket links** — copy docs, FAQ docs, sample code. The FAQ comes
   from its document, not from however many items the design happens to show.
3. **The canonical design file** the ticket names — not a working copy of it.
4. **The design's drawn state.**

Write (1) and (2) into the block plan before any code. A question the ticket already
answers is not asked.

## R14 — the e2e spec

Every page ships with `test/e2e/<slug>.spec.ts`; a changed page updates its affected specs.
Semantic selectors (role > text > testid), no hashed CSS-module classes, a spec per user-facing
feature — the details are binding in [`.ai/testing.md`](../../../testing.md). A change with
no corresponding test coverage is incomplete.

## Lint and types

`npm run lint` (ESLint over `blocks components pages`) and
`npx tsc --noEmit -p tsconfig.json` must pass. Prettier: 4 spaces, width 120, single
quotes. Hooks rules and `jsx-key` are enforced; `alt` on every `<img>`; declared prop types.
Not machine-checked but enforced by review: the CSS rules in R4, the spec conventions in
`.ai/testing.md`.
