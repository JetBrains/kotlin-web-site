# Lovable input · turning a prototype into a site page

A Lovable prototype is a working web app: it is the reference for **layout and
interactions**, and — unlike a Figma design — you can click it. The deliverable is never a
port of the prototype's code; it is a kotlinlang.org page built to the site conventions
([conventions.md](conventions.md)) that reproduces the prototype's layout and behavior.

The prototype's stack (Vite, React Router or TanStack, Tailwind, shadcn/ui) is not this
site's stack (Next.js static export, CSS Modules, `@rescui`/`@webteam`/
`@jetbrains/kotlin-web-site-ui`). Do not copy its components, classes, or utility styling.

## Explore the prototype end to end

Before any code, click through every reachable state and write down:

- the section list, in order, with a role slug each (conventions R2);
- every interaction: what opens, what scrolls, what animates, what plays, what the
  controls do — and their hover/focus/disabled states where the prototype shows them;
- responsive behavior: the prototype at ~1190 / 1000 / 808 / 640 / 472 widths — where
  sections stack, what becomes a carousel;
- the copy, verbatim;
- the assets in use (images, video, logos) and which ones must be exported.

Treat the prototype's behavior as the requirement: **a control the prototype has must work
on the page** (conventions R7 — never inert). If an interaction cannot be reproduced with
the site's components, that is a question for `REVIEW.md`, not a silent simplification.

## Adapt to the site

- Map each prototype section to a block decision (`new`, or `keep`/`modify`/`replace` for
  a page that already exists — conventions R1a) and write the block plan into `REVIEW.md`
  before markup.
- Rebuild each section with the site's components and patterns: rescui typography roles
  and `Button`, the kit grid (`ktl-layout-v2`), CSS Modules with the `--ktl-*`
  breakpoints, `components/` shared components before new ones (conventions R7).
- Tailwind utility classes from the prototype translate to module css — they never appear
  in the output (conventions R9).
- Copy goes in verbatim, into the data file or top-of-block array (conventions R5).

## Assets

- Export the prototype's real asset files (from the Lovable project or the preview), never
  the `*.asset.json` Lovable-hosted URL references.
- Apply the image size budget: 2× largest displayed size, WebP, ~500 KB max (conventions R6).
  Lovable exports are routinely multi-megabyte PNGs — downscale and convert before
  committing.
- Self-hosted assets only, under `public/images/<slug>/` or co-located with the block.
- Check `public/images/companies/` before vendoring a logo.

## Verify the intended behavior works

The prototype defines behavior, so the e2e spec is where fidelity is proven:

- `test/e2e/<slug>.spec.ts` covers every interaction the prototype showed — each click
  path, carousels (prev/next, counter; no autoplay for long text), video play states,
  accordions, smooth-scroll anchors. Semantic selectors; testids decided with the blocks.
- Run the spec against the served static build, at the breakpoint projects, with
  screenshots (README step 6), and compare the screenshots to the prototype side by side.
- Anything the prototype does that the page does not, and anything the page does that the
  prototype does not, is listed in `REVIEW.md`.

## If the requester wants the prototype shipped as-is

Shipping a Lovable build unchanged, standalone at `kotlinlang.org/lp/<name>/`, is a
separate deployment pipeline (static `dist/` builds served from S3, registered in
`.teamcity/landings/`), not this workflow. If the requester explicitly asks for that
route instead of an integrated site page, say so and stop — the two tracks have different
build, metadata and analytics conventions.
