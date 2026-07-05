---
name: deckify
description: Create or revise branded PowerPoint decks from prepared slide content and existing PPTX template packs. Use when a user asks to turn material into a polished presentation, rebuild a deck using a template, or improve deck-generation workflow.
---

# Deckify

Use this skill to produce an actual PPTX deck from existing content and an
existing template pack. This is a deck execution skill, not a brand-pack
creation skill.

## Contract

Deckify owns three things:

1. Turning prepared slide content into a slide sequence.
2. Selecting and instancing the best PPTX template for each slide.
3. Rendering, visually reviewing, and iterating each slide until it looks like
   it belongs in the provided template system.

Deckify does not create brand packs. If the brand pack is missing or
insufficient, pause and route that work to `$update-brand` or the user's
preferred brand-ingestion workflow.

## Presentation Execution Dependency

Use `$presentations:Presentations` for PowerPoint execution mechanics: workspace
setup, `@oai/artifact-tool` usage, template-following helpers, slide rendering,
montage/contact-sheet creation, overflow validation, and final PPTX citation
conventions.

`@oai/artifact-tool` can help use a PPTX template by importing the template or
starter deck, duplicating/copying slides, editing inherited shapes/text/images,
adding allowed content elements, rendering slide previews, inspecting layouts,
and exporting a final PPTX. It does not replace visual judgment: agents must
still select templates visually, preserve template geometry, review rendered
slides, and iterate when the output drifts from the selected template.

Use `$perfect-slide` for each delegated slide worker's render-review-iterate
loop. Deckify should orchestrate the deck; `$perfect-slide` should own the
per-slide perfection loop.

Rendering default: use `$presentations:Presentations` / `@oai/artifact-tool` for
template previews, per-slide previews, final previews, layout inspection, and
overflow checks. Do not ask slide workers to install, debug, or repeatedly
report missing optional Python helpers such as `pdf2image` unless the
presentation tooling cannot render the slide at all.

## Inputs

Use the user's supplied files and existing project artifacts in this order:

1. A comprehensive slide-content `.txt` file, if one already exists.
2. A storyboard, outline, analysis memo, source report, or data file that can be
   converted into a slide-content `.txt` file.
3. A PPTX template pack or reference PPTX approved by the user.
4. The relevant brand folder, if present.

If slide content has not been prepared, create it first. Following the
`$presentations:Presentations` workspace convention, generated intermediate prose
artifacts should be `.txt` files. The slide-content `.txt` file may use
markdown-like headings and bullets for structure, but it must contain only
content: everything that will be mentioned on each slide, including numbers,
labels, evidence, examples, caveats, and source notes. It must not describe
layout, visual treatment, icons, colors, or how the slide should be designed.

## Workflow

1. Prepare the slide-content file:
   - find an existing slide-content `.txt` file when available
   - if it does not exist, create one from the source material or delegate that
     work to the best content-analysis skill or agent
   - keep the file comprehensive enough that a slide worker can build one slide
     without rereading all source documents
   - do not include design instructions in this file
2. Set the deck structure:
   - decide where section breaks belong
   - decide whether a contents/table-of-contents slide is needed
   - decide the complete slide order before building individual slides
   - record the slide list and content-file anchors in a short build ledger
   - define deck-run global anti-patterns, covering alignment, Arabic or RTL
     ordering, overlap, overflow, template-surface discipline, font sizing,
     stale source text, and brand fidelity
   - define content-specific per-slide anti-patterns for slides with risks that
     come from this deck's content, such as unusually dense data, heatmaps,
     mixed Arabic/English labels, charts, or comparison tables
3. Create one worker per slide when slides can be worked independently:
   - give each worker only the relevant slide-content `.txt` section, the
     template-pack path, brand-pack path, and output requirements
   - give each worker the deck-run global anti-pattern list and any
     content-specific per-slide anti-patterns for its assigned slide
   - require each worker to build or revise just one slide
   - require each worker to use `$perfect-slide`
   - require each worker to display or link the starting template render before
     editing
   - require each worker to display or link the current rendered slide state
     before each review
   - require each worker to use `@oai/artifact-tool` as the default render path;
     Python/PDF/image fallback rendering is allowed only when presentation
     tooling cannot produce a usable preview
   - require each worker to append a grouped review block to
     `<slide output folder>/review-log.txt` after every iteration, including
     the current rendered PNG path, pass/fail checks, decision, and next action
   - monitor the review logs while workers run; intervene only when the log
     shows repeated failures, a blocker, or no convergence
   - require each worker to loop render-review-iterate until all checks pass
     before reporting the slide back to the master thread
4. For each slide, choose the template visually:
   - render or inspect previews/contact sheets of the PPTX template pack
   - choose the closest template by structure, density, chrome, and content job
   - default to the plain slide template when no specialized template fits
   - do not choose from filenames, metadata, or CSS alone
   - after choosing the template, load that template's metadata from the brand
     pack and pass any `template_anti_patterns` to the slide worker
5. Create the slide from the template instance:
   - copy, duplicate, or import the selected PPTX template slide as the starting
     point
   - preserve the template background, logo placement, ornaments, title
     treatment, footer, page number, table frame, section divider, image frame,
     and native spacing unless the content truly requires adaptation
   - remove or blank source/template text before adding final content
   - populate the template's existing content regions rather than covering them
     with new opaque cards or panels
6. Render and review the slide:
   - compare the rendered slide against the selected template render
   - check that it still looks like the provided template
   - check for spacing, overlap, alignment, and overflow issues
   - check that the result matches the brand guidelines beyond simple color and
     font matching
   - check that font sizes are appropriate for a large presentation slide; tiny
     body text is a failure unless the template is intentionally a dense table
   - check that the slide contains the correct content from the slide-content
     `.txt` file
   - after completing all review checks, report them together as one grouped
     slide review block before moving to iteration or marking the slide
     complete; include template match, spacing/overlap, brand fit, font sizing,
     and content completeness
7. Iterate when needed:
   - revise template choice, content density, typography, spacing, or
     primitives when the visual review fails
   - rerender after the revision
   - do not mark a slide complete until it passes visual review
   - when a slide is delegated, this step must happen inside the `$perfect-slide`
     worker and the worker must not return until all checks pass or it reports a
     concrete blocker
   - when a delegated slide appears stuck, inspect its review log before
     interrupting the worker; decide whether to let it continue, change the
     content contract, assign a different template, or declare a design blocker
8. Assemble and validate the full deck:
   - combine the completed slide instances into one PPTX
   - render a contact sheet for the full deck
   - inspect section dividers, contents slides, dense slides, and closing slides
     at full size
   - run available overflow/slide validation tools
   - fix failures before reporting completion

## Slide-Content Text Format

Use this format or a close equivalent:

```text
# Deck Content

## Slide 1: <slide title>

Purpose:
<what this slide must communicate>

Content:
- <claim, message, or talking point>
- <supporting detail, number, data point, or example>

Evidence:
- <source note or evidence caveat>

Must include:
- <required term, figure, label, or caveat>

Do not include:
- <optional omissions or sensitivity limits>
```

The slide-content `.txt` file is a content contract. It is not a design brief.

## Template Review Checklist

For each slide, record:

- selected template path
- selected template metadata path
- why it was the closest visual match
- whether the slide still looks like that template after content is added
- whether spacing, alignment, and text sizing pass
- whether any content was omitted, compressed, or moved
- whether another iteration was needed
- review log path
- reusable template anti-patterns checked
- deck-run global anti-patterns checked
- content-specific per-slide anti-patterns checked
- whether the worker converged, blocked, or required a master-thread decision

## Guardrails

- Do not build a deck from a blank canvas when a PPTX template pack exists.
- Do not use the original source/report deck as the template source unless the
  user explicitly approves that deck as the template pack.
- Do not choose templates solely from filenames, descriptions, CSS, or metadata.
  Visual preview drives selection.
- Do not create or restructure brand packs inside Deckify.
- Do not report brand-folder structure as if it is part of deck creation.
- Do not place new opaque cards, white boxes, table shells, or panels over
  template-provided cards, panels, table canvases, list surfaces, or
  image/content frames.
- Do not let slide workers redesign the deck system. They work inside the
  selected template and brand constraints.
- Do not shrink text until it becomes unreadable just to fit too much content.
  Reduce content, choose a denser template, split the slide, or ask for a
  content decision.
- Do not over-compress analytical source material into decorative summaries.
  The slide-content `.txt` file should preserve enough detail to build useful
  slides.
- Do not declare completion from file creation alone. Rendered visual review is
  required.
- Do not start iteration from scattered review notes. Complete the review first,
  report the checks together as one grouped block, then decide what to iterate.
- Do not leave slide-specific failure modes implicit. Tables, data rows,
  heatmaps, Arabic-heavy slides, contents slides, and section dividers need
  explicit per-slide anti-patterns in the worker prompt.
- Do not store reusable template-specific anti-patterns only in the deck run.
  If the issue belongs to a template's geometry, placeholders, row structure,
  chrome, underlines, or intended content surface, store it in that template's
  brand-pack metadata so future decks use it.
- Do not interrupt a slide worker just because it has not returned yet. Check
  the worker's `review-log.txt` to see whether it is converging, looping, or
  blocked.
- Do not let optional rendering-helper failures become review-loop noise. If
  `@oai/artifact-tool` can render and inspect the slide, missing Python helpers
  are not relevant to slide quality and should not be repeated in every review.

## Output

Report only what helps the user approve the result:

- final PPTX path
- slide-content `.txt` path
- slide worker outputs, review logs, and final rendered slide paths
- rendered contact sheet path
- validation checks run
- unresolved content or design decisions
