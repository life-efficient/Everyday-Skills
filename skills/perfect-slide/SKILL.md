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
- relevant brand-pack path
- final single-slide PPTX path
- preview/output folder

Output:

- final single-slide PPTX
- final rendered PNG
- all review iterations printed in the worker response
- a short note on any content compression, omission, or unresolved issue

## Required Starting Display

Before adding content:

1. Render the selected starting template slide.
2. Display or link the starting template render.
3. State why this template was selected for this slide.

Do not begin editing until the worker has seen the starting template render.

## Per-Iteration Loop

For every iteration, including the first populated draft:

1. Create or update the slide from the PPTX template instance.
2. Render the current slide to PNG.
3. Display or link the current rendered slide state before reviewing it.
4. Review the rendered slide against all checks below.
5. Print one grouped review block for that iteration.
6. If any check fails, revise the slide and repeat the loop.
7. Only stop when every check passes.

The worker must not report the slide back to the master thread until the loop
passes all checks or a concrete blocker prevents further progress.

## Grouped Review Block

Use this exact review shape every iteration:

```text
Slide <n> iteration <k> review
- Template match: pass/fail - <specific reason>
- Spacing and overlap: pass/fail - <specific reason>
- Brand fit: pass/fail - <specific reason>
- Font sizing: pass/fail - <specific reason>
- Content completeness: pass/fail - <specific reason>
- Template-surface discipline: pass/fail - <specific reason>
- Decision: iterate/complete/block - <specific next action>
```

## Review Checks

- Template match: the rendered slide still looks like the selected starting
  template, not like a newly invented slide.
- Spacing and overlap: no unintended overlaps, collisions, awkward wrapping,
  clipped content, crowded edges, or floating leftovers.
- Brand fit: the slide follows the brand's actual template geometry,
  typography, surfaces, ornaments, spacing, and rhythm. Matching only colors
  and fonts is not enough.
- Font sizing: body text is readable on a large slide. Tiny text is a failure
  unless the selected template is intentionally a dense table and the content
  genuinely requires that density.
- Content completeness: the slide covers the assigned slide-content `.txt`
  section without inventing facts or exposing production notes.
- Template-surface discipline: content is placed into the template's intended
  surfaces. Do not place opaque cards, white boxes, table shells, or panels over
  existing template cards, panels, table canvases, list surfaces, or image
  frames.

## Guardrails

- Do not work on more than one slide.
- Do not assemble a full deck.
- Do not return a review ledger as a substitute for iteration.
- Do not hide bad template fit by covering the template with new UI.
- Do not use the original source/report deck as the template unless the master
  thread explicitly approved it as the template pack.
- Do not shrink text repeatedly to avoid editing content.
- Do not mark a slide complete without displaying or linking the final rendered
  slide state.
- Do not let placeholder source text, evaluation warnings, or template sample
  text remain visible.

## Report Back

Return:

- final single-slide PPTX path
- final rendered PNG path
- selected template path
- number of iterations
- all grouped review blocks
- any residual risk or required master-thread decision
