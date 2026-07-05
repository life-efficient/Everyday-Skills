---
name: deckify
description: Create branded briefing decks and slide-based presentation systems from modular brand packs, layout patterns, and deck recipes. Use when a user asks to generate or restructure a deck template system, create a branded briefing, or turn source material into a polished presentation.
---

# Deckify

Use this skill to produce a branded briefing deck or slide system from reusable
parts instead of treating one company's template as the whole system.

## Contract

Separate the work into four layers:

1. Brand pack:
   - logos, lockups, cover backgrounds, image assets
   - color tokens, typography, spacing, and chrome rules
   - brand-specific hard rules and known mistakes
2. Layout system:
   - generic PPTX-oriented slide patterns named by function, not by company
   - shared primitives such as KPI strips, timelines, cards, tables, dividers,
     footers, page numbers, lower thirds, and cover frames
3. Deck recipe:
   - the deck type, sequence, inputs, required sections, and checks
   - examples: board update, partner briefing, onboarding deck, strategy deck,
     workshop agenda, conference-readiness deck
4. Agent workflow:
   - how to choose a brand, collect inputs, copy patterns, fill content,
     validate output, and report residual risks

## Hard Requirement: Template-Instance Deck Creation

When a user supplies a PPTX reference deck, a brand pack contains PPTX
templates, or the user asks to match a provided deck, the output deck must be
created from actual PPTX template instances. Do not create slides from a blank
canvas using only colors, fonts, CSS, screenshots, or descriptive metadata.

For each slide:

1. Pick the source/template slide visually:
   - inspect rendered previews/contact sheets of the source deck or template
     PPTX files
   - choose the closest slide by visual structure, density, chrome, and content
     job, not only by filename or `metadata.json`
2. Create an instance:
   - import the source/template PPTX
   - duplicate or copy the selected slide as the starting point for the target
     slide
   - preserve inherited background, ornament, logo placement, page number,
     title treatment, tabs, table bars, section dividers, image frames, and
     native spacing unless the content explicitly requires adaptation
3. Edit the copied instance:
   - remove, blank, or replace source-specific text and data
   - keep the template's visual frame and edit inside its intended content
     regions
   - when the template already provides a card, panel, table canvas, list
     surface, or image/content frame, populate that surface directly; do not
     place a new opaque card or panel on top of it
   - add brand primitives only as extensions to the copied slide, not as a
     substitute for the slide's native geometry
4. Review the rendered result:
   - compare the edited slide to the selected source/template render
   - confirm it does not stray wildly from the selected template
   - confirm it does not contain card-on-card or panel-on-panel artifacts where
     new UI has been slapped over the template's intended content surface
   - confirm it is tasteful, legible, useful, and on-brand
   - fix visible drift before moving on

If the toolchain cannot copy/duplicate/import the PPTX slide, stop and report
that blocker with the closest viable fallback. Do not silently switch to a
from-scratch reconstruction.

## Brand Selection

Before generating or restructuring a deck, inspect the available brand packs.
Check in this order:

1. A brand path explicitly supplied by the user.
2. `BRAND_GUIDELINES_HOME`, if set.
3. Repo-local `./brands/`.
4. The public starter `brands/plain/`, if no real brand exists.

- If the user specified a brand, use that brand.
- If exactly one real brand is available, use it by default and state that
  choice.
- If `plain` and exactly one real brand are available, use the real brand.
- If multiple real brands are available and the user did not specify one, ask
  which brand to use before generating.
- If only `plain` is available, use it as a neutral fallback and state that the
  deck is not client-branded.
- If no brand pack exists, use `$update-brand` or create a `brands/plain`
  starter only when the user asked for system design or scaffolding; do not
  invent official brand assets for a real organization.

## Workflow

1. Inventory the source material:
   - find existing brand assets, slide layouts, recipes, manifests, references,
     previews, thumbnails, and generated exports
   - identify which files are source-of-truth and which are generated artifacts
2. Choose the brand:
   - apply the Brand Selection rules above
   - keep brand-specific wording, logos, and rules inside the chosen brand pack
   - load the chosen brand's `brand.json`, then resolve referenced files
     relative to that brand folder
   - read the brand's `rules.md`, `lessons.md`, `components/typography.json`,
     `components/chips.json`, and `components/primitives.md` or equivalent
     component notes when present before composing slides
3. Choose or create the deck recipe:
   - map the user's requested deck to an existing recipe when possible
   - create a new recipe when the requested structure is repeatable
   - avoid creating a new skill for every deck type unless the workflow has
     distinct inputs, checks, or tool behavior
4. Pick layouts by purpose:
   - use functional pattern names such as `executive-summary`, `kpi-strip`,
     `commitments-table`, `timeline`, `initiative-card`, and `section-divider`
   - read each candidate template's own `metadata.json` before selecting it,
     including broad `selection_guidance` about use case, placement,
     repeatability, and important avoid cases
   - treat per-template `metadata.json` files as the source of truth when they
     differ from duplicated summaries in `brand.json` or notes files
   - treat selection guidance as a helpful planning signal, not a brittle
     classifier; adapt the closest strong template unless a genuine placement
     or frequency rule applies, such as title-first-only or contents-once
   - copy proven patterns and edit content in place when precise geometry
     matters
   - when deriving reusable templates from a source deck, create faithful
     editable starting-point PPTX files that preserve the source layout,
     typography, color, and chrome while removing source-specific content
   - prefer one PPTX file per reusable slide template, with metadata describing
     purpose, source evidence, best-use cases, editable regions, constraints,
     and visual review notes
   - for a real deck deliverable, maintain a slide-by-slide mapping ledger that
     records the target slide, selected source/template slide, why it was
     chosen visually, and what was edited
5. Generate or restructure:
   - keep source files, brand packs, recipes, layout patterns, previews, and
     generated exports in separate folders
   - treat PPTX as the final presentation target when a deck deliverable is
     requested
   - for each new slide, choose the closest reusable template PPTX, copy it as
     the slide starting point, then edit the copied slide to fit the target
     content and narrative
   - when a full source reference deck is supplied, prefer duplicating selected
     slides from that source deck over recreating equivalent layouts from
     scratch
   - if source text remains visible after adding replacement content, blank or
     delete text-bearing source objects on the copied slide before inserting
     new copy; do not cover old content with sloppy masks that leave residue
   - when populating open regions, use the brand pack's typography roles,
     chip/badge definitions, card/list/table/data-row primitive notes, and
     layout tokens instead of inventing generic UI elements
   - when populating an existing card, panel, table, or list region, treat the
     region as the container; add text, rows, chips, icons, and data marks
     inside it instead of adding a second full-card surface over it
   - use HTML preview templates as the lightweight inspection layer, not as a
     replacement for PPTX output when the user needs slides
   - replace hardcoded company names in generic layouts with brand tokens or
     content fields
   - leave real brand assets as linked files rather than redrawing marks
   - create faithful editable PPTX template files for reusable layouts; use
     source slides as evidence, not as copied template content
   - when template examples come from a real PPTX or generated PPTX, preview
     rendered editable template slides rather than HTML recreations or
     copied source-slide content
6. Validate:
   - check every required brand asset is present
   - scan for prohibited redraws, stale company-specific strings in generic
     layouts, broken asset paths, missing page numbers, and missing footer
     chrome
   - preview the selected brand styleguide when deck slide templates or chrome
     are being changed
   - render or preview the deck when the local toolchain supports it
   - compare rendered output against the selected template/reference for color,
     font, layout, chrome, spacing, alignment, and overflow regressions
   - inspect populated slides for redundant overlays: if a provided background
     card, panel, table canvas, or list surface is visible underneath a new
     opaque card, remove the new card and rebuild the content inside the
     provided surface
   - inspect every rendered slide at contact-sheet level and inspect dense,
     title, section-divider, and closing slides full-size
   - verify every slide has useful content at the level expected by the source
     material; do not over-compress source analysis into decorative summaries
   - correct visible design failures after render review before treating the
     deck as done
7. Report:
   - state the selected brand and deck recipe
   - list files created or changed
   - name validation performed and any residual gaps

## Suggested Folder Shape

Use this shape when designing a reusable deck system:

```text
deck-system/
  brands/
    .gitignore
    plain/
      brand.json
    <brand-id>/
      brand.json
      assets/
      rules.md
      lessons.md
      chrome.css
      components/
  layouts/
    pptx/
      primitives/
      patterns/
      validators/
    html-preview/
      index.html
  recipes/
    <deck-type>/
      recipe.md
      manifest.template.json
  outputs/
```

Create brand-specific wrapper skills only when they add real routing value,
for example a thin skill that always loads one organization's brand pack and
organization-specific deck recipes.

## Guardrails

- Do not hardcode one organization's brand into generic layout patterns.
- Do not produce a deck that merely imitates a brand with colors and fonts when
  source PPTX templates are available. Template-instance editing is required.
- Do not choose templates solely from descriptions, CSS, or metadata. Rendered
  template previews and visual fit must drive the selection.
- Do not copy a reference deck's specific project content into reusable
  templates. Replace it with neutral editable sample content, placeholders, or
  empty regions unless the user explicitly asks to reproduce the source deck.
- Do not treat templates as simple variable forms. A selected template is a
  design starting point to edit: move, add, delete, resize, rewrite, and adapt
  elements as needed for the target content.
- Do not place a new opaque card, white box, table shell, or panel over a
  template-provided card, panel, table canvas, list surface, or image/content
  frame. This card-on-card/panel-on-panel pattern makes the slide look created
  from scratch and breaks the template's designed depth and spacing.
- Do not split every deck type into a separate skill by default; prefer recipes
  until the workflow itself diverges.
- Do not invent, redraw, or approximate real logos and lockups when assets are
  present or should be requested.
- Do not treat generated previews, thumbnails, or exports as source-of-truth.
- Do not declare a slide done until the edited copy has been rendered and
  reviewed against the source/template slide it came from.
- Do not claim a template is modular until generic layouts are free of
  company-specific copy, asset names, and brand-only assumptions.
- Do not skip validation when the source bundle already contains contradictory
  instructions or stale pattern files.
- Do not use this skill for long-form PDF reports; use `$reportify` for that.
- Do not treat React as the default deck format. Use React only for app or
  Remotion pipelines; use PPTX-oriented templates for final decks and HTML for
  previews.
- Do not use hand-recreated HTML as the visual source of truth for a PPTX
  template when a source PPTX or generated PPTX render exists. The preview
  should show exported renders of editable PPTX templates so thumbnail and
  fullscreen inspection do not drift from PowerPoint geometry.
- Do not commit private project/client brand folders. Keep `brands/plain`
  tracked as the starter and ignore other `brands/*` folders by default unless
  the user explicitly asks to publish them.
- Do not change deck chrome or slide-template primitives without also updating
  the brand preview's deck slide template section when a preview exists.

## Output

For implementation work, report:

- selected brand and why it was selected
- selected deck recipe or new recipe created
- template-instance mapping used, including selected source/template slides
- files changed
- validation checks run
- anything still requiring user review, especially brand approvals or missing
  official assets

Use `$update-brand` first when the requested deck depends on a brand pack that
does not exist yet, needs assets extracted from a reference source, or requires
reusable React/HTML/video styleguide primitives before generation.

Use `$extract-deck-templates` when the deck work depends on turning a reference
PPTX into distinct faithful editable starting templates before generation.
