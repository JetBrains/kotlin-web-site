# Figma input · reading a design before writing markup

A Figma prototype is the primary visual reference: follow the supplied layouts exactly,
and use the site conventions ([conventions.md](conventions.md)) for anything the design
leaves unspecified — states, hover, focus, breakpoints beyond the frames given,
behavior of controls.

Reading the design well is most of the work. A single desktop frame is **not** the spec.

## Read it at every breakpoint range

The site has six grid ranges (conventions R4). Read the design separately for each one and
write down, per range, where the **structure changes**: which sections stack and in what
order, what becomes a carousel, column counts, button sizes, text that switches, image
sizes. Then write CSS only at the `--ktl-*` query where the structure actually changes —
never at every range reflexively.

| grid range | site custom media | frame to read |
|---|---|---|
| base (widest) | — | the desktop frame |
| ds | `--ktl-ds-down` (≤1190) | the ~1190 frame |
| tl | `--ktl-tl-down` (≤1000) | the 1000 frame |
| ts | `--ktl-ts-down` (≤808) | the 808 frame |
| ml | `--ktl-ml-down` (≤640) | the ~616/640 frame |
| ms | `--ktl-ms-down` (≤472) | the 360 frame |

If the design has no narrow frames, the desktop frame's structure collapses per the
shipped landings' patterns (`blocks/state-of-kotlin-2026/questions/questions.module.css`)
— and the absence is recorded as a question in `REVIEW.md`.

## Traps

- **Variable fallback sizes are not mobile sizes.** A design dump that shows
  `var(--typography/h1/font-size, 43px)` states the variable's **default-mode** fallback.
  A narrow frame renders the variable's mobile mode — a different, smaller value. Never
  pin a desktop size on mobile from a fallback; the frame's own line count and height are
  the evidence. Pages have failed review by +6–9 % on this alone.
- **A working copy is not the canonical file.** Build from the design file the ticket
  names; a copy (someone's draft space) is recorded as such, and every difference found in
  it is a deviation to flag.
- **A node named `*-h264`, `*.mp4` or "video" is a video** — the actual file has to come
  through the ticket (conventions R6/R12); it is not a static image to screenshot.
- **Annotations first.** A Dev Mode annotation on the node (`data-interaction-annotations`)
  or a comment in the design ticket outranks what the frame draws (conventions R13).

## How to read

With a Figma MCP / design-context tool: pull the design's structure per range — layout
(auto-layout direction, gaps, paddings), typography (role + size + weight), colors, copy
verbatim, assets, component instances. With exported frames instead: read the PNGs at each
range and take measurements from them. Either way, capture **verbatim copy** — never
re-type from memory.

## Before any markup

1. Segment the design into sections; give each a role slug (conventions R2).
2. Make a block decision per section (R1a) if the page already exists.
3. List each section's content source (R13) and every agreed deviation.
4. Note, per section: what is a placeholder, what asset is missing, what behavior is
   unspecified (R11) — these become `REVIEW.md` entries.

## Fidelity bar

- Structure, spacing, alignment, typography roles and color: as drawn.
- Values may be written literally (raw px/hex are the project norm), but a token is used
  where one exists (conventions R4).
- Anything unspecified falls back to the site conventions — never to a guess about what
  the designer "probably wanted"; say in `REVIEW.md` what you filled in and how.
