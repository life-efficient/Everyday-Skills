---
name: deckify
description: Create or revise branded PowerPoint decks from prepared slide content and existing PPTX template packs. Use when a user asks to turn material into a polished presentation, rebuild a deck using a template, or improve deck-generation workflow.
---

# Deckify

Use this skill to produce an actual PPTX deck from existing content and an
existing template pack. This is a deck execution skill, not a brand-pack
creation skill.

## Contract

Deckify owns four things:

1. Finding the relevant brand pack and passing it down to slide workers.
2. Selecting and instancing the most appropriate PPTX template for each slide.
3. Delegating each slide to `$perfect-slide`.
4. Combining the completed single-slide PPTX outputs and validating the final
   deck.

Deckify does not create brand packs. If the brand pack is missing or
insufficient, pause and route that work to `$update-brand` or the user's
preferred brand-ingestion workflow.

Deckify also should not perform deep source analysis inline. When prepared
slide content is missing, route the upstream content work through:

1. `$source-synthesis` for the comprehensive source-grounded analysis
2. `$deck-structure` for sections, contents-page entries, and section-divider
   placement
3. `$slide-content-planner` for comprehensive content-only mini reports for
   each slide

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

For each slide, delegate to a subagent and tell it to perform
[$perfect-slide](/Users/hq/projects/Everyday-Skills/skills/perfect-slide/SKILL.md).
Provide the selected template path, selected template metadata path, slide
content, brand-pack path, output paths, and any deck-run or content-specific
anti-patterns. Deckify should orchestrate the deck; `$perfect-slide` should own
the per-slide perfection loop.

## Inputs

Use the user's supplied files and existing project artifacts in this order:

1. A comprehensive slide-content `.txt` file, if one already exists.
2. A storyboard, outline, analysis memo, source report, or data file that can
   feed `$source-synthesis`, `$deck-structure`, or
   `$slide-content-planner`.
3. The relevant brand folder, which should contain template PPTX files for
   various slide types.

If slide content has not been prepared, route the upstream content work through
the hierarchy above before slide generation. Following the
`$presentations:Presentations` workspace convention, generated intermediate
prose artifacts should be `.txt` files. The slide-content `.txt` file may use
markdown-like headings and bullets for structure, but it must contain only
content: everything that will be mentioned on each slide, including numbers,
labels, evidence, examples, caveats, and source notes. It must not describe
layout, visual treatment, icons, colors, or how the slide should be designed.

## Workflow

1. If research needs conducting, source files need synthesizing, or no
   source-grounded synthesis exists, run or delegate `$source-synthesis`.
2. If an overview plan for the deck does not already exist, run or delegate
   `$deck-structure` to define the section architecture, contents-page entries,
   section-divider placement, and section overviews.
3. If slide-by-slide content breakdown files do not already exist, run or
   delegate `$slide-content-planner` to create comprehensive content-only mini
   reports for each slide.
   - keep these files comprehensive enough that a slide worker can build one
     slide without rereading all source documents
   - do not include design instructions in slide-content files
4. Set the deck build ledger:
   - record the slide list, section breaks, content-file anchors, and chosen
     brand pack
   - define deck-run global anti-patterns, covering alignment, Arabic or RTL
     ordering, overlap, overflow, template-surface discipline, font sizing,
     stale source text, brand fidelity, inconsistent edge anchors across
     related panels/card groups, and cards/panels touching without visible
     gutter space
   - define content-specific per-slide anti-patterns for slides with risks that
     come from this deck's content, such as unusually dense data, heatmaps,
     mixed Arabic/English labels, charts, or comparison tables
5. For each slide, choose the template visually:
   - render or inspect previews/contact sheets of the PPTX template pack
   - choose the closest template by structure, density, chrome, and content job
   - default to the plain slide template when no specialized template fits
   - do not choose from folder names, filenames, descriptions, CSS, or metadata
     alone; template folders may be historical misnomers
   - load the selected template's metadata from the brand pack
6. Delegate each slide to a subagent running
   [$perfect-slide](/Users/hq/projects/Everyday-Skills/skills/perfect-slide/SKILL.md):
   - first run `scripts/build_slide_delegation_context.py` with the brand pack,
     selected template metadata, slide id, and project anti-pattern files to
     generate the anti-pattern context block deterministically
   - provide only the assigned slide-content `.txt` section
   - provide the selected template path and selected template metadata path
   - provide the brand-pack path, final single-slide PPTX path, preview/output
     folder, and review-log path
   - provide the generated anti-pattern context block
   - tell the worker to return the final single-slide PPTX, final PNG, review
     log, iteration count, and any blocker or residual risk
   - when a delegated slide appears stuck, inspect its review log before
     interrupting the worker; decide whether to let it continue, change the
     content contract, assign a different template, or declare a design blocker
7. Assemble and validate the full deck:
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

## Delegation Context Helper

Use the helper to generate the anti-pattern block for each slide worker:

```bash
python3 skills/deckify/scripts/build_slide_delegation_context.py \
  --brand-pack /path/to/brands/batic \
  --template-metadata /path/to/brands/batic/components/pptx/templates/<template>/metadata.json \
  --slide-id 03 \
  --project-root /path/to/deck/project
```

Optional project files are loaded deterministically when present:

- `anti-patterns/global.txt`
- `anti-patterns/project.txt`
- `anti-patterns/slide-03.txt`
- `anti-patterns/slides/slide-03.txt`
- `work/anti-patterns/global.txt`
- `work/anti-patterns/project.txt`
- `work/anti-patterns/slide-03.txt`
- `work/anti-patterns/slides/slide-03.txt`

Explicit `--deck-global`, `--project-antipatterns`, and
`--slide-antipatterns` paths override the defaults. The generated text should be
pasted into the subagent prompt unchanged.

## Guardrails

- Do not build a deck from a blank canvas when a PPTX template pack exists.
- Do not use the original source/report deck as the template source unless the
  user explicitly approves that deck as the template pack.
- Do not choose templates solely from filenames, descriptions, CSS, or metadata.
  Folder names can be historical misnomers; visual preview and template
  metadata together drive selection.
- Do not create or restructure brand packs inside Deckify.
- Do not report brand-folder structure as if it is part of deck creation.
- Do not place new opaque cards, white boxes, table shells, or panels over
  template-provided cards, panels, table canvases, list surfaces, or
  image/content frames.
- Do not accept adjacent cards, panels, tiles, callouts, or grouped content
  surfaces that visually touch or share an edge unless the selected template
  intentionally defines a connected table or grid. Add visible gutters between
  repeated surfaces during the slide review loop.
- Do not accept related panels, card groups, bands, or dividers that start or
  stop on visibly different anchors unless the selected template intentionally
  uses a staggered composition. Align central content blocks with the major
  panel/band edges around them.
- Do not let slide workers redesign the deck system. They work inside the
  selected template and brand constraints.
- Do not over-compress analytical source material into decorative summaries.
  The slide-content `.txt` file should preserve enough detail to build useful
  slides.
- Do not store reusable template-specific anti-patterns only in the deck run.
  If the issue belongs to a template's geometry, placeholders, row structure,
  chrome, underlines, or intended content surface, store it in that template's
  brand-pack metadata so future decks use it.
- Do not interrupt a slide worker just because it has not returned yet. Check
  the worker's `review-log.txt` to see whether it is converging, looping, or
  blocked.

## Output

Report only what helps the user approve the result:

- final PPTX path
- slide-content `.txt` path
- slide worker outputs, review logs, and final rendered slide paths
- rendered contact sheet path
- validation checks run
- unresolved content or design decisions
