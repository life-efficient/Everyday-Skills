---
name: extract-deck-templates
description: Extract faithful reusable PPTX slide templates from a reference deck. Use when a PPTX is provided as evidence for a brand pack or deck system and you need to identify distinct template patterns, remove source-specific content, create one editable PPTX per template with metadata, render previews, and iterate through visual review.
---

# Extract Deck Templates

Use this skill when a reference PPTX should become a reusable deck-template
library. The goal is not to reproduce the deck and not to create rigid
variable-only forms. The goal is to extract faithful editable starting points
that future deck generation can copy, adapt, and visually correct.

## Output Contract

Create one folder per reusable template:

```text
components/pptx/templates/<template-id>/
  template.pptx
  metadata.json
  render.png
```

`template.pptx` should contain a single editable slide. It should preserve the
reference pattern's proven geometry, colors, typography, chrome, and visual
treatments as closely as the local toolchain permits.

`metadata.json` should include:

```json
{
  "id": "template-id",
  "name": "Human Name",
  "kind": "pptx-slide-template",
  "template": "template.pptx",
  "render": "render.png",
  "source_evidence": [],
  "best_for": [],
  "selection_guidance": {
    "use_when": [],
    "placement": "anywhere",
    "repeatability": "repeatable",
    "avoid_when": []
  },
  "editable_regions": [],
  "reusable_elements": [],
  "source_specific_elements_removed": [],
  "generation_guidance": "",
  "fidelity_status": "draft-needs-reference-review",
  "review_notes": []
}
```

Use stable functional names such as `cover-title`, `section-intro`,
`contents-list`, `kpi-summary`, `two-column-comparison`, `timeline`, or
`closing`.

Name templates for the reusable layout pattern, not the source example's
specific subject. If a slide in the reference deck is about a case study,
sport, client project, committee, timeline, or stakeholder group, do not name
or describe the extracted template as if it is only for that subject unless the
same narrow structure is a repeated, intentional deck pattern. Prefer names
such as `blank-canvas`, `image-anchor-canvas`, `analysis-table-canvas`, or
`image-card-canvas` when the layout can carry many content types.

`selection_guidance` should describe broad deck-planning intent, not a narrow
classifier. Use permissive language for `use_when`; reserve firm constraints
for genuine placement or frequency rules such as title slides being first-slide
only, contents slides usually appearing once after the title, and section
dividers separating major sections. Avoid overly specific exclusions that would
cause deck generation to reject a useful starting point.

When source-specific use cases are useful context, mention them as examples
among other likely uses. For example, an image-led layout may support a case
study, profile, process, concept, topic intro, or visual explanation; it should
not become a `case-study` template unless the frame itself only works for case
studies.

## Template Granularity

Strike a careful balance between preserving proven design work and creating an
infinite template library. Do not extract a new slide template for every
possible internal card arrangement, table body, chart composition, or bespoke
example inside a specifically designed page. A deck template should capture the
stable slide-level frame that is worth reusing; lower-level content structures
should usually become primitives, guidance, or blank editable regions.

Use these categories:

- Slide-level template: stable chrome, title placement, background treatment,
  section framing, hero image region, bordered canvas, page furniture, or a
  strongly repeated overall composition. Extract these as `.pptx` templates.
- Flexible canvas template: a slide where the useful reusable design is the
  frame, image treatment, title, blank panel, or open page structure. Leave the
  content area blank or lightly indicated, and state that deckify should
  populate it with brand-guideline text and primitives as needed.
- Primitive: reusable lower-level patterns inside a page, such as cards,
  chips, stats, lists, data rows, callouts, table rows, diagrams, timeline
  segments, or chart frames. Capture these in the brand primitive library and
  use them inside flexible canvases rather than creating one template per
  arrangement.
- Source-specific composition: content whose layout exists because of one
  report's exact narrative, data, stakeholder map, screenshot, or project
  claim. Treat it as evidence only; do not preserve it as a reusable template
  unless the same structure appears as a stable repeated pattern.
- Source-specific use case: the topic or narrative role the source deck used
  for a reusable frame, such as a sport case study, project overview, or
  stakeholder analysis. Treat this as evidence for possible use, not as the
  template's identity, when the same frame can support broader content.

When deciding whether an internal structure belongs in a template, ask:

- Would this exact structure still be useful if the number of items, text
  length, evidence type, or narrative changes substantially?
- Is the value in the whole slide frame, or only in a lower-level treatment
  such as the card style, row style, label, or separator?
- Does the deck show this as a repeated pattern across different content, or is
  it a bespoke layout for one page?
- Would preserving this structure force deckify into a brittle variable-fill
  workflow instead of allowing the slide to be adapted creatively?
- Can the same design intent be better served by a blank canvas plus brand
  primitives?
- Is the current name or usage description accidentally hardlining the source
  slide's topic instead of the reusable frame?

If the answer points to flexibility, keep the stable frame as a template and
make the internal content area blank, open, or minimally indicated. In
`metadata.json`, explicitly say the blank area should be populated with
brand-guideline elements and text as needed.

## Workflow

1. Render and inspect the source deck:
   - render all slides to images
   - extract embedded assets and inspect slide XML where useful
   - keep literal source renders as reference evidence, not as reusable
     templates
2. Identify distinct template patterns:
   - group slides by layout, chrome, visual structure, and purpose
   - avoid duplicate templates for repeated subsection intros, repeated content
     pages, or the same layout with different text
   - keep variants only when the visual system or usage differs meaningfully
   - distinguish the reusable layout's purpose from the particular content
     subject shown in the source deck; do not let a single example turn an open
     image-led, blank, or panel-based frame into a narrow case-study/profile/
     timeline-only template
   - distinguish slide-level frames from lower-level internal compositions;
     extract the frame as a template and route repeated internal treatments to
     brand primitives when the arrangement would otherwise over-prescribe
     content
   - prefer flexible canvas templates when the source page has a valuable
     frame, title, image, panel, or page treatment but the internal content area
     should vary widely by use case
   - produce an approved template-target list before creating templates; each
     target should include template id, source slide numbers, purpose, and why
     it is distinct
3. Parallelize approved template extraction when there are multiple targets:
   - after the distinct template-target list is decided, delegate each target
     to a separate subagent when subagents are available
   - give each subagent only its assigned template id, source slide render(s),
     relevant extracted assets, output folder, and the review checklist
   - each subagent should classify elements, replace source content, create the
     one-slide PPTX, render it, visually review it, iterate, and write
     `metadata.json`
   - keep coordination centralized: the main agent owns the target list,
     shared assets, naming, final manifest updates, and final cross-template
     consistency review
   - avoid parallel writes to the same file; each subagent writes only inside
     `components/pptx/templates/<template-id>/`
4. Classify slide elements:
   - reusable: backgrounds, rules, logo placement, text styles, card systems,
     dividers, label treatments, image frames, charts, icons, and structural
     layout
   - flexible: open canvases, bordered panels, blank body areas, image regions,
     and editable areas intended to be populated later with brand-guideline
     text and primitives
   - primitive-level: card interiors, stat blocks, chips, list rows, data rows,
     timeline items, table rows, callouts, and other reusable elements that can
     be recomposed inside a flexible template
   - source-specific: client logos, project names, report titles, people,
     dates, bespoke screenshots, one-off images, page content, confidential
     claims, and deck-specific numbering
   - do not add chrome that is absent in the source; for example, do not invent
     a footer if the reference deck does not use footers
5. Replace source content with neutral editable content:
   - use natural sample copy, not only variables, so the slide can be visually
     reviewed
   - examples: `Deck Title Goes Here`, `Short Supporting Subtitle`, `Content
     Item 1`, `Second Agenda Item`, `Another Third Agenda Item`, `Key Message
     Goes Here`, `Supporting body copy goes here`
   - placeholders are allowed for data-bound regions, but do not make the
     whole template a fixed variable-substitution surface
   - for flexible canvas templates, remove over-specific internal tables,
     cards, timelines, charts, or body layouts and leave the reusable canvas
     blank or lightly indicated
   - describe in metadata which brand primitives can be used to populate the
     open area, such as cards, chips, lists, data rows, stats, tables, callouts,
     diagrams, or text blocks
6. Create the template:
   - create one editable one-slide PPTX per distinct template
   - preserve source geometry, colors, font choices, spacing, and layering
   - use extracted assets instead of redrawing marks or patterns when possible
   - prefer source-derived editing over manual redraws: copy or isolate the
     source slide, remove unrelated slides, delete source-specific shapes, and
     replace text in place so native geometry and run/cell formatting survives
   - when replacing text, preserve existing text-frame, run, and table-cell
     styling; avoid assigning plain `cell.text` or rebuilding text boxes when
     it would lose source font, color, wrapping, or alignment
   - write metadata describing usage, evidence, editable regions, reusable
     elements, removed source-specific elements, and constraints
   - include broad selection guidance covering where the template belongs in a
     deck, how often it should normally appear, and what it should not be used
     for only when that constraint is genuinely important
   - review the template name, `best_for`, `selection_guidance`, and
     `generation_guidance` for accidental source-topic specificity; rename or
     broaden them before rendering if they imply the layout can only be used
     for the source example's content type
7. Render and visually review:
   - render each generated `template.pptx` to `render.png`
   - compare against the source render for color, font, layout, chrome,
     spacing, alignment, hierarchy, and missing/extra elements
   - check for poor alignment, incorrect fonts or colors, unwanted additions,
     missing source treatments, overflow, and blurry assets
8. Iterate:
   - fix visible failures and render again
   - keep iterating until the template looks like a faithful reusable starting
     point
   - if fidelity remains limited by tooling or missing assets, record the
     limitation in `metadata.json` and `lessons.md`
9. Reconcile:
   - inspect all subagent outputs together for naming consistency, duplicated
     templates, inconsistent sample-copy style, missing metadata, and shared
     brand-rule drift
   - update `brand.json`, `slide-templates.md`, and the preview only after all
     template folders pass the final review

## Visual Review Checklist

- Distinct template: this pattern is not a duplicate of another extracted
  template.
- Right granularity: slide-level chrome and flexible canvases are preserved,
  while over-specific internal arrangements are demoted to primitives or
  removed from the template.
- Reusable vs specific: project/client-specific content has been removed or
  replaced, while brand-owned reusable elements remain.
- Flexibility: open body regions explicitly leave room for deckify to compose
  content using brand-guideline primitives instead of forcing one exact
  structure.
- Content-agnostic guidance: names and usage descriptions describe the
  reusable layout pattern, with source-specific use cases framed only as
  optional examples unless they are true structural constraints.
- Neutral content: text is generic and reviewable, not copied from the source.
- Fidelity: colors, fonts, layout, spacing, alignment, and visual hierarchy
  match the reference as closely as possible.
- Chrome: headers, footers, page numbers, logos, and watermarks match the
  source; nothing new has been invented.
- Editability: important content regions are editable in PPTX and not flattened
  into a screenshot unless there is a documented reason.
- Render quality: preview image is a literal render of the generated PPTX.
- Source-specific scan: generated slide XML no longer contains project/client
  names, review banners, source report titles, or copied source body text.

## Integration

When this skill is used inside `$update-brand`, write extracted templates into
the brand pack under `components/pptx/templates/`, add template paths to
`brand.json`, and show the generated template renders in the brand preview.

When this skill is used inside `$deckify`, treat the templates as starting
points. Copy the closest template, edit it creatively for the target message,
render the result, visually review it, and correct design failures before
finalizing the deck.

## Guardrails

- Do not extract every slide as a template; extract distinct reusable patterns.
- Do not create a separate template for every card layout, table body, chart
  arrangement, or internal content example inside a page.
- Do not preserve an overly specific internal layout when a blank canvas plus
  brand primitives would better support varied future content.
- Do not hardline a template's use case around the source slide's subject when
  the layout can support broader content.
- Do not delegate template creation before the main agent has approved the
  distinct template-target list.
- Do not keep source report titles, project names, client logos, or bespoke
  images inside reusable templates.
- Do not invent brand chrome that the source does not show.
- Do not manually redraw a template when the source slide can be safely used as
  the editable starting point.
- Do not rely on HTML recreations as PPTX template previews.
- Do not call a template faithful until a rendered PPTX has been compared
  against the reference slide.
