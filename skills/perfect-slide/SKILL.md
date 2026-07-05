---
name: perfect-slide
description: Iterate one PowerPoint slide from a template and content contract until rendered visual review passes. Use inside deck-building workflows when a single slide must be perfected before returning it to a master deck.
---

# Perfect Slide

Use this skill to make one slide excellent before it is assembled into a deck.
This is a slide-worker skill, not a full-deck skill.

## Contract

Own exactly one slide.

Inputs:

- one slide-content `.txt` section
- one selected PPTX template or template candidate set
- selected template metadata path when available
- relevant brand-pack path
- final single-slide PPTX path
- preview/output folder
- reusable template anti-patterns loaded from the selected template metadata
- deck-run global anti-patterns or common-issue checks supplied by the master
  thread
- optional content-specific per-slide anti-patterns or checks supplied by the
  master thread
- review log path, defaulting to `<preview/output folder>/review-log.txt`
- optional brand component context from `scripts/get_brand_components.mjs`

Output:

- final single-slide PPTX
- final rendered PNG
- review log appended after every iteration
- each review iteration reported as it happens
- a short note on any content compression, omission, or unresolved issue

## Anti-Pattern Inputs

Use three layers of anti-pattern checks:

1. Reusable template anti-patterns come from the selected template's
   brand-pack metadata, usually
   `components/pptx/templates/<template>/metadata.json`.
2. Deck-run global anti-patterns apply to every slide in the current deck.
3. Content-specific per-slide anti-patterns apply only to the assigned slide
   and reflect risks created by the current content, such as an unusually dense
   heatmap, mixed-language labels, or a chart that stresses the template.

Reusable template anti-patterns should be loaded from metadata before editing
and checked in every iteration. These are issues tied to the template itself:
overflow-prone data rows, empty trailing underlines, placeholder artifacts,
fixed chrome, row rhythm, intended content surfaces, and other repeatable
template behaviors. Do not rely on a one-off deck folder for these; future decks
using the same template need the same checks.

If the master thread does not provide a deck-run global list, apply these
defaults:

- Alignment drift: elements, baselines, bullets, row labels, and dividers do not
  line up with the selected template or with each other.
- Broken surface edge alignment: related stacked surfaces, card groups, panels,
  bands, and repeated content blocks use inconsistent outer edges or column
  anchors, causing a central block to float inward/outward relative to the
  panels above or below it.
- Arabic or RTL misordering: rendered Arabic words, numbers, punctuation, or
  mixed Arabic/English labels appear reversed, split, or in an unnatural order.
- Overlap, collision, clipping, and overflow: any text or shape covers another
  element, exceeds its intended region, gets clipped, or crowds slide edges.
- Touching cards or panels: adjacent cards, panels, tiles, callouts, table
  shells, or grouped content surfaces visually touch or share an edge without a
  deliberate template-defined connected grid/table treatment. Repeated content
  surfaces need visible gutter space between them.
- Tiny text or repeated shrink-to-fit: text becomes too small for a presentation
  slide because the worker kept shrinking instead of editing density.
- Template-surface covering: new opaque cards, white panels, table shells, or
  boxes are placed on top of template-provided surfaces instead of using them.
- Stale text: placeholders, source/report wording not intended for the slide,
  template sample text, evaluation warnings, or production notes remain visible.
- Inconsistent rows or tables: row heights, column alignment, rules, labels, and
  numeric/data entries are not visually consistent.
- Leftover template artifacts: unused rows, lines, icons, image masks, bullets,
  page markers, or other template remnants remain visible.
- Shallow brand matching: the slide only copies colors and fonts while ignoring
  template geometry, spacing, ornaments, rhythm, and content surfaces.

Common workarounds:

- For Arabic or RTL issues, judge the rendered PNG, not the object text alone.
  Prefer native RTL alignment and separate text boxes for mixed-language labels.
  If the rendering tool requires a word-order workaround, document the residual
  PowerPoint risk in the review log.
- If Arabic words render in reverse order in `@oai/artifact-tool` previews,
  alignment changes alone are not enough. Apply a deliberate render-specific
  text-order workaround, rerender, and document the PowerPoint/source-text risk.
- For alignment drift, snap content to inherited template guides, repeated
  template edges, row baselines, and native content regions before adding new
  elements.
- For broken surface edge alignment, choose a small set of vertical/horizontal
  anchors and make related panels, card groups, and bands share those edges.
  Do not accept a card grid that starts or ends at visibly different x/y anchors
  from the major panels it is meant to align with.
- For overlap or clipping, shorten or split content, choose a denser template,
  or create a master-thread content decision. Do not solve it by making text
  unreadable.
- For touching cards or panels, add a clear gutter, reduce panel width/height,
  simplify content, or switch to a true table/grid template. Do not accept
  accidental edge-to-edge contact as adequate spacing merely because objects do
  not technically overlap.
- For tables and row-based layouts, delete unused template rows and rules,
  preserve consistent row height, and align labels and data to the same visual
  anchors across the slide.
- For template-surface issues, populate the surface that already exists in the
  template. If the selected template cannot hold the content without covering
  its own design, choose another template.

## Rendering Path

Use `$presentations:Presentations` and `@oai/artifact-tool` as the default
rendering path for starting template previews, per-iteration slide previews,
final slide previews, layout inspection, and overflow checks.

Do not spend review-loop time trying to satisfy optional Python render helpers
such as `pdf2image`. Do not repeatedly report that a Python render/test helper
is missing when `@oai/artifact-tool` can render or inspect the slide. Mention an
unavailable optional helper only once if it materially limits validation.

Use Python-based `PPTX -> PDF -> image` rendering only as a fallback when the
presentation tooling cannot produce a PNG or inspectable render. If fallback
rendering is used, record the fallback once in the review log and continue the
iteration loop.

Rendering anti-patterns:

- Final-only render: rendering only after the slide is finished. Every
  iteration needs a current rendered PNG before review.
- Dependency hunting: installing or debugging optional render dependencies
  inside the slide loop when the presentation tooling already works.
- Repeated helper-warning noise: restating the same missing helper warning in
  every review block.
- Review without a path: reviewing a slide without recording the exact rendered
  PNG path in the grouped review block and review log.
- Expected-state review: marking checks as pass from intended behavior rather
  than what is visible in the rendered PNG.

## Brand Components

When a slide requires custom cards, panels, labels, data rows, lists, or
typographic hierarchy beyond the inherited PPTX template placeholders, inspect
the brand component context before designing those elements.

Run:

```bash
node /Users/hq/projects/Everyday-Skills/skills/perfect-slide/scripts/get_brand_components.mjs \
  --brand-pack /path/to/brands/<brand-id> \
  --out-dir <preview/output folder>/brand-components \
  --sections typeset,cards,data-rows,lists,chips
```

The helper emits a deterministic `brand-component-context.md` and, when browser
automation is available, PNG captures of the relevant preview sections. Use
these as source evidence for cards and typography. Do not invent generic cards,
rounded SaaS panels, shadows, icon blocks, or dashboard-style surfaces merely
because the colors match.

For Batic and similar PPTX-derived brands, card fidelity means matching the
preview's actual shape language: restrained fills, brand-specific border and
corner rules, gold/green accent placement, formal Arabic type hierarchy, and
spacing density. If a generated card looks good but does not look like the
brand preview's cards, brand fit fails.

## Required Starting Display

Before adding content:

1. Render the selected starting template slide.
2. Display or link the starting template render.
3. State why this template was selected for this slide.
4. Record the starting template render path and selection reason in the review
   log before editing.

Do not begin editing until the worker has seen the starting template render.

## Per-Iteration Loop

For every iteration, including the first populated draft:

1. Create or update the slide from the PPTX template instance.
2. Render the current slide to PNG.
3. Display or link the current rendered slide state before reviewing it.
4. Review the rendered slide against all checks below.
5. Print one grouped review block for that iteration.
6. Append the same grouped review block to the review log, including the
   rendered PNG path and next action.
7. If any check fails, revise the slide and repeat the loop.
8. Only stop when every check passes.

The worker must not report the slide back to the master thread until the loop
passes all checks or a concrete blocker prevents further progress.

Use a convergence guard:

- If the same failure repeats for 3 consecutive iterations without visible
  improvement, stop and report `block` with the last rendered PNG path.
- If 8 iterations are reached, stop and report `block` unless every check has
  passed.
- A blocked slide should still leave a complete review log so the master thread
  can decide whether to change content, choose a different template, or assign a
  human design decision.

## Grouped Review Block

Use this exact review shape every iteration:

```text
Slide <n> iteration <k> review
- Rendered state: <absolute PNG path>
- Template match: pass/fail - <specific reason>
- Spacing and overlap: pass/fail - <specific reason>
- Brand fit: pass/fail - <specific reason>
- Font sizing: pass/fail - <specific reason>
- Content completeness: pass/fail - <specific reason>
- Template-surface discipline: pass/fail - <specific reason>
- Template anti-pattern checks: pass/fail/not supplied - <template metadata issues checked and result>
- Global anti-pattern checks: pass/fail - <specific issues checked and result>
- Content-specific per-slide anti-pattern checks: pass/fail/not supplied - <specific issues checked and result>
- Decision: iterate/complete/block - <specific next action>
```

## Review Checks

- Template match: the rendered slide still looks like the selected starting
  template, not like a newly invented slide.
- Spacing and overlap: no unintended overlaps, collisions, awkward wrapping,
  clipped content, crowded edges, touching cards/panels without a deliberate
  connected-table treatment, or floating leftovers.
- Brand fit: the slide follows the brand's actual template geometry,
  typography, surfaces, ornaments, spacing, and rhythm. Matching only colors
  and fonts is not enough.
- Edge alignment: related card groups, panels, bands, dividers, and repeated
  content surfaces share deliberate outer edges and column anchors unless the
  selected template clearly uses an intentional staggered composition.
- Component fit: when cards, data rows, chips, lists, or custom panels are
  created, they match the brand component context or preview captures,
  especially card shape language, typography hierarchy, and visible gutter
  spacing between adjacent surfaces.
- Font sizing: body text is readable on a large slide. Tiny text is a failure
  unless the selected template is intentionally a dense table and the content
  genuinely requires that density.
- Content completeness: the slide covers the assigned slide-content `.txt`
  section without inventing facts or exposing production notes.
- Template-surface discipline: content is placed into the template's intended
  surfaces. Do not place opaque cards, white boxes, table shells, or panels over
  existing template cards, panels, table canvases, list surfaces, or image
  frames.
- Chrome and corners: inspect title, logo, footer/page marker, and all four
  corners for visible placeholders, stale markers, clipping, or unwanted
  inherited artifacts.
- Visible stale text: fail any placeholder, source text, sample text, or
  production note that appears in the rendered PNG. Inherited master/layout
  strings found only in inspection metadata may be noted without failing if they
  are not visible in the rendered slide.

## Guardrails

- Do not work on more than one slide.
- Do not assemble a full deck.
- Do not return a review ledger as a substitute for iteration.
- Do not wait until the end of the thread to disclose review results. Report and
  append the grouped review block after every iteration.
- Do not keep iterating indefinitely after the same failure is repeating.
- Do not hide bad template fit by covering the template with new UI.
- Do not use the original source/report deck as the template unless the master
  thread explicitly approved it as the template pack.
- Do not shrink text repeatedly to avoid editing content.
- Do not mark a slide complete without displaying or linking the final rendered
  slide state.
- Do not let placeholder source text, evaluation warnings, or template sample
  text remain visible.
- Do not treat missing optional render helpers as slide-quality issues when the
  slide has already been rendered through `@oai/artifact-tool`.

## Report Back

Return:

- final single-slide PPTX path
- final rendered PNG path
- selected template path
- review log path
- number of iterations
- confirmation that each iteration was logged
- any residual risk or required master-thread decision
