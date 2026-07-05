---
name: update-brand
description: Create or update reusable brand packs from reference websites, slide decks, PDFs, images, or existing app styleguides. Use when extracting brand guidelines, adding brand assets, defining design tokens, and styling predefined reusable components for reports, presentations, apps, and video graphics.
---

# Update Brand

Use this skill to create or refresh a brand pack that other artifact-generation
skills can consume. The output should be a reusable brand system, not a one-off
slide theme.

## Contract

A complete brand pack can include:

1. Brand identity:
   - brand name, aliases, tone notes, approved short descriptions
   - logo files, lockups, marks, cover imagery, icons, and media assets
   - asset usage rules, minimum sizes, clear space, and prohibited redraws
2. Design tokens:
   - role-based colors: Brand, Neutral, Text, Surface, Semantic
   - color names must describe role and hierarchy, not source location; avoid
     names such as `website_primary`, `pptx_accent`, `pdf_blue`, or
     `homepage_cta`
   - typography: font families, scale, weights, line heights, tracking rules
   - spacing, radii, borders, shadows, motion timings, and media treatments
3. Chrome rules:
   - headers, footers, page numbers, watermarks, lockup placement
   - cover, divider, content, closing, lower-third, and overlay treatments
4. Component primitives:
   - cards, chips/badges, typography blocks, lists, data rows, stats/KPIs,
     tables, timeline items, callouts, media treatments, and captions
   - every primitive must be visually derived from source evidence; do not
     satisfy this requirement with generic component-library defaults that only
     reuse the brand colors
   - structured values should define fundamental tokens and metadata; complex
     primitives whose fidelity depends on layered CSS, gradients, masks, glass,
     pseudo-elements, responsive geometry, or motion must be implemented as
     brand-owned components rather than encoded entirely as JSON
   - brand-owned primitive styles and content examples for the predefined
     preview/rendering infrastructure
   - PPTX-ready deck primitives when the final output is a presentation
   - PDF-ready report primitives when the final output is a report
   - video-safe variants for lower thirds, title cards, overlays, labels,
     captions, and motion graphics
5. Styleguide preview:
   - a lightweight browser preview under `preview/index.html`
   - sections for color tokens, typography/typeset, chips, cards, stats,
     report/PDF blocks, video overlays, and deck slide templates
   - content-neutral specimen text only; do not include the source's offer,
     program, business model, customer type, campaign copy, or artifact-specific
     claims in the default preview
   - a local server command that can preview the brand without a full app
   - component sections that downstream artifact skills can screenshot and use
     as visual references, especially `typeset`, `cards`, `data-rows`, `lists`,
     and `chips`
6. Validation:
   - required-field checks
   - asset-path checks
   - contrast and readability checks where feasible
   - scans for hardcoded stale company names in generic components

## Source Extraction

Extract brand evidence from the best available reference source:

- Website: route the detailed extraction pass through
  `$extract-brand-from-website`. Do this before populating final brand tokens
  or preview components. The website extraction must use browser-rendered
  evidence, computed styles, loaded fonts, screenshots, source assets, and
  visual comparison; HTML text extraction is not enough.
- PPTX or slide bundle: extract logos, backgrounds, screenshots, colors,
  typography, layout chrome, page structure, and repeated patterns. When
  reusable slide templates are in scope, route the deck-template work through
  `$extract-deck-templates`.
- PDF or image assets: sample colors, capture logo/lockup usage, and record
  uncertainty when typography or spacing cannot be reliably inferred.
- Existing app styleguide: read the implementation and preserve reusable
  primitives, state coverage, accessibility behavior, and token taxonomy.
- Existing brand pack: update the minimum changed fields and avoid replacing
  proven assets or tokens without evidence.

When sources conflict, preserve evidence in notes and prefer official brand
guidelines over rendered marketing pages, rendered app pages over screenshots,
and vector/source assets over raster approximations.

If the user provides a website name, company website, or bare domain such as
`example.com` as the reference, resolve it into a canonical URL before
extracting, then use `$extract-brand-from-website`. Prefer the official
homepage and obvious brand-bearing pages such as About, Services, Contact,
News/Insights, team/profile pages, styleguide pages, product pages, and
language variants when available. Record the inspected URL(s), date, and any
access limitations. If a site blocks text extraction but works in a browser,
use browser rendering, screenshots, computed CSS, downloaded public assets, and
visible page text as evidence.

The objective is not to recreate the reference artifact. The objective is to
extract the brand system behind it and populate the brand schema with reusable
guidelines, elements, assets, and visuals that future artifact skills can use.

For every reference, classify findings into these schema categories:

- Tokens: colors, typography, spacing, radii, borders, shadows, motion, and
  media treatments.
- Assets: logos, lockups, marks, backgrounds, patterns, icons, imagery, and
  source/reference renders.
- Chrome: page or slide furniture such as headers, footers, page numbers,
  watermarks, section labels, divider treatments, and cover framing.
- Primitives: reusable cards, chips, type blocks, stat/KPI blocks, tables,
  callouts, media frames, captions, overlays, and layout containers.
- Templates: faithful editable PPTX, PDF, browser-rendered, or video starting
  points that use the extracted brand system without copying the source
  artifact's specific content, according to the predefined consuming
  infrastructure.
- Rules and lessons: brand usage constraints, repeated composition patterns,
  extraction caveats, known mistakes, and fields that still need approval.

Keep source-specific content only as evidence in `source_refs`, `lessons.md`,
or separate reference renders. Do not expose it as a reusable primitive,
template, or default preview unless the user explicitly asks to reproduce the
source artifact. The preview may show the brand name and asset labels, but its
primitive examples should use neutral specimen labels such as "Primary card
title", "Structured row", "Status", and "Reference media treatment".

When adding colors from a new reference, merge them into the comprehensive
role-based palette schema instead of naming them after the source. For example,
a color discovered on a website CTA should become a semantic warning/accent,
brand tertiary, or surface token if that is the right role; it should not be
named `website_cta`. Record the source in evidence notes, not in the token
name.

## Content-Agnostic Template Extraction

When extracting templates or brand primitives from examples, separate the
source's reusable design pattern from the source example's topic. A template
should not inherit a hardlined use case just because the reference slide used
that layout for one case study, sport profile, timeline, table, stakeholder
map, or project section.

Name and describe extracted templates by their reusable layout role:

- use names like `Blank Canvas`, `Image Anchor Canvas`, `Analysis Table
  Canvas`, `Section Divider`, or `Image Card Canvas`
- avoid names that imply a narrow content type unless the pattern is genuinely
  constrained by deck position or repeated source usage, such as `Cover Title`
  or `Contents List`
- mention source-specific uses only as examples among broader valid uses, not
  as the primary selector when the layout can support other content

During extraction, ask whether the reusable value is the slide frame, image
treatment, bordered card, open body region, table treatment, or primitive
style. If the internal content can vary substantially, keep the stable frame
and leave the body as an open editable area for deck/report/video generation to
populate with brand-guideline primitives and text.

Selection guidance should remain permissive unless a constraint is truly
structural. For example, a cover is first-slide only and a contents slide is
usually once near the front; an image-led page should not be labeled
case-study-only when the same layout can support a profile, example, concept,
process, or visual explanation.

## Source-Derived Primitive Extraction

Non-PPTX primitives must come from the same evidence-driven process as slide
templates. A primitive is not acceptable just because it exists in the preview
or passes a schema check. Cards, chips, lists, data rows, stats, tables,
callouts, media frames, report blocks, and video overlays must each have a
clear visual lineage back to the reference material.

For each primitive family:

1. Collect source evidence:
   - capture cropped reference images for relevant examples, such as status
     labels, agenda rows, card-like panels, statistic blocks, tables, dividers,
     and callouts
   - inspect source XML/CSS/PDF structure when available for exact fills,
     borders, text styles, alignment, spacing, radii, and repeated geometry
   - record where the evidence came from in `source_refs`, `lessons.md`, or the
     component metadata
2. Extract visual rules:
   - identify the source's actual shape language: square vs rounded corners,
     ruled vs filled panels, vertical vs horizontal separators, dense vs airy
     spacing, image framing, and label treatments
   - identify what the brand does not use, such as rounded cards, drop shadows,
     button-like pills, heavy web form controls, or invented footers
   - map colors and typography back to named tokens instead of hardcoding
     unexplained values
3. Build product-neutral examples:
   - use neutral sample content that demonstrates the primitive without copying
     project-specific titles, client names, people, confidential claims, or
     bespoke report content
   - remove source-specific business details from default preview examples,
     including offers, program structures, target audiences, value
     propositions, customer segments, delivery models, and business-model
     language
   - make examples realistic enough for visual review; avoid placeholder-only
     boxes that hide wrapping, alignment, or hierarchy failures
   - keep web-app controls out of deck/report brand packs unless the source is
     actually an app styleguide or the target deliverable needs those controls
4. Render and compare:
   - view the primitive in the brand preview next to or near source evidence
     during development, then remove evidence from the public preview if it is
     only meant for extraction review
   - compare visual hierarchy, type, color, spacing, borders, radii, alignment,
     and density against the source
   - reject primitives that look like generic SaaS UI, starter-kit defaults, or
     unrelated design systems even if they use correct brand colors
5. Record decisions:
   - note any primitive that is an inference rather than directly observed
   - note known anti-patterns in `lessons.md`, especially corrections made
     during review, so future updates do not regress

Use source-derived brand style inputs for previewing cards, chips, lists,
tables, report blocks, and other primitives through the predefined renderer.
Use PPTX files as the source of truth for deck slide templates and rendered
PPTX images for their previews.

## Required Fields

Every brand pack should define these fields or explicitly mark them unknown:

```json
{
  "id": "brand-id",
  "name": "Brand Name",
  "source_refs": [],
  "tokens": {
    "color": {
      "brand": {},
      "neutral": {},
      "text": {},
      "surface": {},
      "semantic": {}
    },
    "typography": {},
    "spacing": {},
    "radii": {},
    "shadow": {},
    "motion": {}
  },
  "assets": {
    "logo": {},
    "lockup": {},
    "mark": {},
    "cover": {},
    "icons": {},
    "imagery": {},
    "reference_renders": {}
  },
  "chrome": {},
  "components": {},
  "style_sources": {
    "typography": "components/typography.json",
    "chips": "components/chips.json"
  },
  "templates": {
    "pptx": {
      "template_id": {
        "template": "components/pptx/templates/template-id/template.pptx",
        "metadata": "components/pptx/templates/template-id/metadata.json",
        "render": "components/pptx/templates/template-id/render.png",
        "selection_guidance": {
          "use_when": [],
          "placement": "anywhere",
          "repeatability": "repeatable",
          "avoid_when": []
        }
      }
    }
  },
  "preview": {
    "entry": "preview/index.html",
    "serve": "./scripts/serve-brand-preview.sh brands/brand-id 8765",
    "url": "http://127.0.0.1:8765/brand-id/"
  },
  "guardrails": [],
  "unknowns": []
}
```

Use `unknowns` instead of guessing when a source does not prove a field.

## Component Library Output

Brand packs can ship component primitives for multiple render targets:

```text
brands/<brand-id>/
  brand.json
  rules.md
  lessons.md
  assets/
    reference/
    primitive-evidence/
  components/
    typography.json
    chips.json
    primitives.md
    react/
      README.md
      BrandPrimitives.tsx
    html/
      brand-components.css
      brand-preview-components.js
      card.html
      chip.html
      typeset.html
      stat.html
      lower-third.html
    pptx/
      slide-templates.md
      layout-tokens.json
      templates/
        <template-id>/
          template.pptx
          metadata.json
    pdf/
      report.css
      report-blocks.html
    video/
      overlays.md
      motion-tokens.json
  preview/
    index.html
```

The rendering infrastructure is predefined by the consuming skillpack. The
update-brand skill should not decide whether downstream outputs use React,
static HTML, Remotion, or another framework. Its job is to populate the brand
schema, assets, fundamental tokens, metadata, and brand-owned component sources
that the predefined infrastructure consumes.

Use this boundary:

- Structured JSON: fundamentals such as color roles, type roles, spacing,
  radii, motion timings, asset references, component ids, usage guidance, and
  source evidence.
- Brand components: cards, glass panels, nav treatments, complex chips, stat
  blocks, data rows, callouts, media frames, lower thirds, and any primitive
  whose fidelity depends on composition, layering, gradients, masks, alpha
  surfaces, responsive geometry, or motion.
- Preview adapters: if the shared static preview cannot import the downstream
  React component directly, provide `components/html/brand-preview-components.js`
  as a faithful static adapter that renders the same primitive families using
  the brand CSS.

Use the established target folders without changing the infrastructure:

- Use PPTX-ready templates for final slide deck output.
- Use PDF-ready CSS/components for final report output.
- Use `components/html/brand-components.css`, optional
  `components/html/brand-preview-components.js`, and preview data files for the
  shared styleguide preview primitives.
- Use `components/react/BrandPrimitives.tsx` or equivalent files for
  downstream React-capable consumers when source fidelity requires real
  components rather than scalar configuration.
- Use video-safe metadata and styling inputs when the fixed video pipeline
  consumes them.

Component primitives should be brand-owned but product-neutral. They should
show reusable surfaces and states, not one feature's data model.

When a brand pack includes source-derived primitives, add
`components/primitives.md` or equivalent metadata that briefly records each
primitive family, the source evidence used, visual rules extracted, allowed
usage, and known mistakes to avoid. Store any extraction crops or comparison
images under `assets/primitive-evidence/` or another clearly named evidence
folder. These evidence files support review and future updates; they should not
replace the source-derived reusable primitives themselves.

When a PPTX is used as a reference source, treat the original slide content as
evidence only. Build reusable PPTX template files as faithful editable starting
points: preserve the source's proven geometry, colors, typography, chrome, and
visual treatments as closely as the local toolchain permits, but replace
source-specific content with neutral sample content, placeholders, or empty
editable regions. Do not reduce templates to a fixed variable-substitution
form; future deck generation must be able to move, add, delete, resize, and
rewrite elements when the content demands it.

Prefer one PPTX file per reusable slide template rather than one combined
template deck. Each template should have its own metadata describing name,
purpose, evidence/source slides, best-use cases, broad selection guidance,
editable regions, required assets, known constraints, and review notes.

Template metadata should describe the reusable layout intent, not merely the
source slide's subject matter. If a source slide is a case study, sport
profile, project timeline, stakeholder matrix, or similar specific example,
only preserve that specificity when the layout is genuinely unusable for other
content. Otherwise use a broader name and usage description, and list the
source-specific use as one possible application.

Selection guidance should help `$deckify` choose a starting point without
over-filtering. Capture broad usage, placement, and normal frequency: for
example, a title template is first-slide only and once per deck, a contents
template is usually once after the title, and a section divider separates major
sections. Avoid narrow negative rules that would create aggressive false
negatives when a template could be adapted creatively.

Use `$extract-deck-templates` for the detailed PPTX extraction pass:
identifying distinct template patterns, removing duplicate layouts, separating
reusable elements from source-specific elements, replacing deck-specific copy
with neutral sample content, creating one editable PPTX per template, rendering
each template, visually reviewing fidelity, and iterating until the templates
are good enough to use as deck-generation starting points.

When extracting visuals from a PPTX, keep two separate sets when possible:

- reference renders: literal renders of the source slides, stored only as
  evidence for comparison and extraction
- template renders: renders of generated editable PPTX templates, used by the
  styleguide preview and consuming deck workflows

## Preview Server

Every brand pack should include a lightweight styleguide preview entry at
`preview/index.html`. This file should be a thin loader for the shared preview
renderer, not a hand-built page with its own section order. Load
`/preview/brands.js` before `/preview/styleguide-renderer.js` so direct
`/<brand-id>/` preview pages include the top brand selector. It should work
with a simple static server, for example:

```bash
./scripts/serve-brand-preview.sh brands/<brand-id> 8765
```

The server should scan installed local `./brands/*` folders, write a local
ignored brand list for the preview switcher, serve brand pages at
`/<brand-id>/`, and hot reload open preview pages when brand preview files,
assets, or generated renders change. The
switcher should include public starter brands and private ignored project
brands without committing the private brand names or assets.

The shared preview renderer must show the same sections in the same order for
every brand. Brand packs may provide brand-specific content, tokens, assets,
template renders, and CSS overrides, but they must not define a different page
structure. The preview must show, at minimum:

- color tokens
- typography/typeset hierarchy, including display, H1, H2, H3, lead, body,
  caption, metadata, small text, and link specimens
- lists
- chips/badges
- cards, stats, callouts, and media surfaces
- data/table row treatments
- report/PDF page blocks
- deck slide templates such as cover, divider, summary, content, KPI/stat, and
  closing slides when available
- click-to-enlarge inspection for deck slide templates, so a user can review a
  slide at near full-screen size without leaving the styleguide

When deck templates are derived from an actual PPTX or generated PPTX output,
create faithful editable PPTX template files first, then show those generated
template slides as exported slide renders in the preview. Do not present
hand-recreated HTML as the visual source of truth for a PPTX template, and do
not preview copied source-slide content as though it were reusable. HTML
primitives may still document reusable cards, chips, typeset, report blocks,
and video overlays.

The color token section should be compact and role-based by default, with
groups for Brand, Neutral, Text, Surface, and Semantic. Use small swatches and
token names instead of large color blocks or visible hex/RGB values.

Do not choose or migrate preview infrastructure inside this skill. If the
skillpack owner changes the shared preview renderer from static HTML to React
or another stack, this skill should keep producing the same brand data and
style inputs for that predefined renderer.

## Preview Section Contracts

Each shared preview section has its own extraction contract. Do not satisfy a
section by dropping in generic UI that happens to use the brand colors.

### Color

Extraction guidance:

- sample rendered CSS colors, alpha surfaces, borders, shadows, gradients, and
  background media treatments from the source
- group colors by role: Brand, Neutral, Text, Surface, and Semantic
- rank by actual use and hierarchy, not by first-seen order

Anti-patterns:

- source-prefixed names such as `homepageBlue` or `websiteCta`
- large decorative color blocks, visible hex/RGB strings, or palette panels
  that dominate the preview
- treating rare route-specific accents as primary brand colors

Expected result:

- `brand.json` contains role-based color tokens with source refs or notes
- preview shows compact swatches and token names only

### Typeset

Extraction guidance:

- capture computed styles for display, H1, H2, H3, lead, body, caption, meta,
  small text, and links
- record font family, weight, size, line height, letter spacing, foreground
  color, transforms, and usage context
- verify non-system fonts load in the preview

Anti-patterns:

- naming fonts without proving they are loaded
- letting all specimens inherit the same muted preview-card color
- using viewport-scaled type or negative tracking unless the source proves it

Expected result:

- `components/typography.json` defines every role, including color and usage
- preview specimens visibly show the source hierarchy, such as black display
  and headings, softer body copy, lighter meta, and distinct links

### Brand Assets

Extraction guidance:

- collect original logo, lockup, mark, favicon, OpenGraph, media, and icon
  assets when available
- prefer SVG/vector or transparent source images over screenshots
- record when a website uses live text as a wordmark instead of an official
  logo asset

Anti-patterns:

- inventing marks or redrawing logos
- using screenshots as official logo assets when source assets exist
- presenting reference imagery as reusable brand assets without labeling it

Expected result:

- `brand.json.assets` records extracted assets and unknowns
- preview shows only approved/source-derived assets with clear notes when an
  asset is a text lockup or reference render

### Chips

Extraction guidance:

- extract actual labels, badges, pills, status chips, and compact qualifiers
  from source crops and computed styles
- record fill, border, radius, padding, typography role, density, and state
  differences

Anti-patterns:

- wrapping chips inside cards or explanatory containers unless the source does
  that exact composition
- inventing full semantic color systems from one neutral label
- making chips look like buttons or form controls when the source uses labels

Expected result:

- `components/chips.json` defines neutral, success, warning, info, error, and
  disabled variants with usage guidance
- preview shows a simple row of chip specimens, not a card, toolbar, or UI
  control strip

### Lists

Extraction guidance:

- capture true list treatments: bullets, numbered lists, agenda lists,
  editorial lists, and repeated text rhythms
- note marker shape, indentation, spacing, type hierarchy, dividers, and
  whether list items are inline or stacked

Anti-patterns:

- turning lists into data tables, boxed cards, accordions, or dashboards
- adding icons, pills, row metadata, or controls unless the source proves them
- using a list section to preview every structured content pattern

Expected result:

- `components/primitives.md` records list evidence and rules
- preview list section shows actual bullet and numbered-list treatments with
  neutral specimen copy

### Data Rows

Extraction guidance:

- extract tabular data styling: header cells, column labels, row height,
  column rhythm, borders/rules, zebra striping, numeric alignment, density, and
  sheet-like container treatment
- use source tables, comparison grids, metric tables, spreadsheet-like blocks,
  or report tables as evidence
- distinguish tabular data from app UI: forms, navigation rows, accordions,
  dropdowns, settings rows, and interactive controls are not data-row evidence

Anti-patterns:

- rendering nested structured cards, settings rows, forms, dashboard widgets,
  accordions, or chip-heavy app components in the data-row section
- omitting column headings or making each row a nested title/note/meta block
- adding controls, hover states, icons, or app chrome unless the source table
  proves that exact treatment
- using business-specific row content from the source in the preview

Expected result:

- `components/primitives.md` states the proven table/data-grid treatment or
  marks it as inferred/unsupported
- preview shows a sheet-looking table with column headings and inline cells;
  each row is a single horizontal record, not a nested content component

### Cards

Extraction guidance:

- crop and inspect source card/panel surfaces, media frames, callouts, stats,
  and repeated containers
- record radius, border, fill, shadow, glass/gradient layering, image treatment,
  spacing, label hierarchy, and responsive behavior
- implement complex card primitives as components when scalar JSON would lose
  fidelity

Anti-patterns:

- generic SaaS cards with unrelated shadows, rounded corners, icon blocks, or
  dashboard metrics
- overusing cards for every preview section
- encoding complex glass, masks, gradients, or layered media entirely as JSON

Expected result:

- `components/react/BrandPrimitives.tsx` or equivalent owns complex card logic
  when needed, with a static preview adapter for the shared preview
- preview cards/media are content-neutral but visibly traceable to the source
  shape language

## Primitive Visual Review Checklist

Run this checklist for every non-PPTX primitive family before calling a brand
pack complete. This complements automated coverage checks; it is the quality
gate that prevents generic-looking primitives from passing simply because the
right files and sections exist.

- Evidence: each primitive family has source evidence or is explicitly marked
  as an inference with a reason.
- Visual lineage: shapes, fills, borders, rules, separators, spacing, density,
  and hierarchy look like the source material rather than a generic web UI kit.
- Type: examples use `components/typography.json` roles, including the correct
  font family, weight, size, line height, and intended usage.
- Color: fills, strokes, labels, and text map to role-based tokens and avoid
  unproven semantic colors.
- Shape language: radii, shadows, outlines, panels, dividers, and image frames
  match what the source actually uses; do not add rounded cards, soft shadows,
  pill chips, or button-like treatments unless the source shows them.
- Composition: list rows, data rows, cards, stats, and callouts have deliberate
  alignment, spacing, and hierarchy at both thumbnail and full-size preview.
- Primitive fit: list specimens remain true numbered/bullet list treatments,
  not table-like row components; data rows show sheet-like tabular data with
  column headings and inline cells. Do not turn either section into over-boxed
  cards, forms, settings rows, or chip-heavy UI unless the source table proves
  that exact pattern.
- Chip fit: the chips section should literally show the chip/badge specimens
  spaced by the shared preview template. Do not wrap chips in a card,
  explanatory container, or connected strip unless the source evidence requires
  that exact treatment.
- Content neutrality: sample copy is generic and reusable, while source project
  names, report titles, client logos, dates, and confidential claims are absent.
- Target fit: deck/report/video brand packs do not include web controls such as
  buttons, toggles, form fields, or modals unless the target output actually
  needs them.
- Render quality: the preview loads without missing assets, text overflow,
  incoherent overlap, or blurry extracted visuals.
- Regression notes: any user-corrected visual mistake is added to `lessons.md`
  as a future guardrail.

When a primitive fails this checklist, fix the component source and preview,
rerender, and review again. Do not treat `check-brand-preview.py` or similar
schema checks as proof of visual quality; those checks only prove that the
required brand surfaces are present and structurally usable.

## Extraction Pipeline Helpers

Prefer deterministic helpers for repeatable evidence gathering and review.
When source material is a PPTX, PDF, website, app route, or image folder, use
scripts where practical to produce review artifacts before hand-crafting
primitives:

1. Evidence extraction:
   - render source pages/slides to images
   - extract embedded assets, fonts, XML/CSS style data, media files, and color
     samples when available
   - save cropped evidence for labels, cards, lists, tables, stats, callouts,
     dividers, media frames, and chrome
2. Candidate rule synthesis:
   - summarize repeated shape, spacing, border, typography, and color patterns
   - detect signs that should influence primitives, such as square corners,
     absence of shadows, repeated gold rules, dense table rows, or no footer
   - write uncertain findings as hypotheses in notes instead of silently
     treating them as brand rules
3. Comparison sheet:
   - render source crops and candidate primitives in a contact sheet or preview
     section for side-by-side development review
   - after review, keep source evidence in `assets/reference/` or another
     evidence folder, not as reusable default preview content
4. Generic-default scan:
   - look for common unrelated defaults: rounded pills, Bootstrap-like badges,
     Material-style shadows, form controls, generic blue links, stock cards,
     default table styling, and placeholder lorem ipsum
   - flag primitives that merely recolor a starter design without source
     support
5. Final preview pass:
   - run automated checks for required files and sections
   - inspect the preview visually at desktop and narrow widths
   - record remaining limitations or inferences in `unknowns`, `lessons.md`, or
     component metadata

If no helper exists yet, perform these steps manually and keep notes clear
enough that a future helper script can reproduce them.

## Brand Pack Location

Use repo-local `./brands/` as the default working location for brand packs in a
project. This keeps the brand assets next to the reports, decks, videos, and
apps that consume them.

Use this tracking convention:

- `brands/plain/` may be tracked as the public starter/reference brand.
- Real project, client, or organization brands should normally be untracked.
- Add a `brands/.gitignore` that ignores every brand folder except `plain`
  unless the user explicitly asks to publish a brand pack.
- If the user provides `BRAND_GUIDELINES_HOME` or a specific path, use that path
  instead and state the override.

When choosing a brand, treat `plain` as a fallback starter. If `plain` and
exactly one real brand are present, use the real brand by default. If multiple
real brands are present and the user did not specify one, ask which brand to
update or use.

## Workflow

1. Locate the brand destination:
   - prefer an explicit user path, then `BRAND_GUIDELINES_HOME`, then
     repo-local `./brands/`
   - find an existing `brands/<brand-id>/` folder when updating
   - create a new private brand folder under `./brands/<brand-id>/` when the
     user asks to add a brand or no real brand pack exists
   - copy or mirror the `plain` starter shape when bootstrapping a new brand
   - keep generated previews and exports outside the source brand pack
2. Inspect sources:
   - read local files directly when provided
   - browse websites when the user asks to extract from a live site, domain,
     website name, or local app route; resolve bare domains/company website
     names to official URLs first, then invoke `$extract-brand-from-website`
     and consume its computed-style JSON, screenshots, font evidence, asset
     evidence, and primitive notes before writing the final pack
   - for PPTX/PDF/image sources, extract assets and sample only what can be
     justified from the source
   - collect primitive-specific evidence crops or notes for cards, chips,
     lists, data rows, stats, tables, callouts, media frames, and overlays
     before designing those primitives
   - extract logo, lockup, and mark assets from source files when present;
     prefer original SVG/EMF/vector media or transparent PNGs over screenshots,
     and record any uncertainty in `unknowns`
   - for PPTX sources with reusable slide templates, invoke
     `$extract-deck-templates` and consume its generated template folders,
     metadata, renders, and review notes
   - while consuming extracted templates, check that names and usage guidance
     describe reusable layout roles instead of the source example's specific
     topic unless that specificity is a real structural constraint
3. Populate brand data:
   - fill `brand.json` required fields
   - map extracted evidence into tokens, assets, chrome, primitives,
     templates, rules, and unknowns
   - fit any newly discovered colors into the existing Brand, Neutral, Text,
     Surface, and Semantic token categories with role-based names; do not add
     source-prefixed swatch names
   - add `rules.md` for usage rules and `lessons.md` for mistakes to avoid
   - store extracted reusable assets under `assets/` with clear filenames
   - store source/reference renders separately from generated template renders
4. Add components:
   - create `components/typography.json` as the source of truth for type roles
     before building the preview; include font family, weight, size, line
     height, letter spacing, foreground color, transforms, and where each role
     should be applied
   - create `components/chips.json` as the source of truth for chip/badge
     variants; include neutral, success, warning, info, error, and disabled
     variants, each with a `typographyRole`, colors, border, radius, padding,
     and usage guidance
   - create `components/primitives.md` or equivalent metadata when source
     evidence is used to derive cards, lists, data rows, stats, tables,
     callouts, media frames, or overlays
   - create brand-owned primitive styling and content examples for cards,
     chips, typeset blocks, stats, callouts, media cards, and other supported
     primitives; derive their shape language, hierarchy, density, borders,
     radii, and label treatments from source evidence instead of from generic
     web component defaults
   - for complex primitives, create real component source under
     `components/react/` and a matching static preview adapter under
     `components/html/brand-preview-components.js`; do not try to express glass,
     layered gradients, masks, or rich responsive composition entirely through
     JSON values
   - create PPTX-ready deck template notes/tokens and faithful editable `.pptx`
     template files when decks are in scope, preferably one file per template
     with metadata
   - export representative slide renders from the generated editable PPTX
     templates and use those renders in the preview's deck template section
   - create PDF-ready report CSS/blocks when reports are in scope
   - keep shared token values centralized rather than duplicating hex values
     throughout every component
5. Add or refresh the preview:
   - create or preserve a thin `preview/index.html` loader for the shared
     styleguide renderer, including `/preview/brands.js` before the renderer so
     the top brand selector works on direct brand routes
   - do not hand-code a brand-specific page structure; the shared renderer owns
     machine-checkable `data-brand-section` sections for colors, assets,
     typeset, chips, lists, data rows, cards, deck slide templates, and report
     blocks
   - render typeset specimens from `components/typography.json` rather than
     defining font names, weights, sizes, and usage rules only in preview
     markup; include `display`, `h1`, `h2`, `h3`, `lead`, `body`, `caption`,
     `meta`, `small`, and `link`
   - apply typography role colors in the preview; do not let every type
     specimen inherit a muted card body color when the source uses black
     display/headings, softer body text, and lighter meta labels
   - render chip specimens from `components/chips.json` and apply their
     referenced typography role from `components/typography.json`; do not define
     all chip variants as the same visual style in preview-only markup, and do
     not place the chip row inside a card or explanatory container
   - render source-derived examples for lists, cards, data rows, stats,
     callouts, and media treatments; these should be product-neutral but
     visually traceable to the reference source
   - keep the `typeset`, `cards`, `data-rows`, `lists`, and `chips` sections
     faithful enough that downstream skills can screenshot them as component
     references; do not let these sections drift into generic preview filler
   - do not use preview specimen text to describe the source company's offer,
     program, audience, business model, client work, or strategic positioning
   - when a brand provides `components/html/brand-preview-components.js`, let it
     render the complex primitive sections while the shared renderer keeps the
     global section order, token rendering, and structural checks
   - do not show generic PDF/report or deck examples for website-only brand
     packs; set the relevant fallback flag to false and show only the empty
     registered-state message unless a deck, PDF, document, or report source
     proves those artifact-specific blocks
   - keep the purpose of each primitive section clear: the lists section should
     show actual numbered-list and bullet-list treatments, not a comprehensive
     boxed row component or table; the data-row section should show a
     sheet-looking table with column headings and inline row cells, not nested
     row cards or app UI controls
   - show reusable brand primitives and generated editable templates, not
     source-specific artifact content
   - ensure the preview can be served and hot reloaded by the lightweight
     preview server helper
6. Validate:
   - required fields exist or are listed in `unknowns`
   - asset paths resolve
   - extracted findings are represented in the schema rather than only in
     screenshots or prose
   - primitive evidence and review notes exist for non-PPTX primitive families
     that were derived from source material
   - generic components do not contain stale company-specific sample content
   - generated templates avoid copied source document text, are editable, and
     are visually compared against the reference renders for color, type,
     layout, chrome, and spacing fidelity
   - colors used by components appear in the token map
   - typography role colors are present, evidence-backed, and visible in the
     typeset preview
   - run the Primitive Visual Review Checklist, including a generic-default
     scan for unrelated web UI patterns and invented shape language
   - brand-owned primitive styling and data render without missing CSS/assets
     when previewed through the shared renderer
   - for website-sourced packs, source and preview screenshots have been
     visually compared; non-system fonts used in typography tokens are actually
     loaded or bundled by the preview; and `computed-styles.json` or equivalent
     browser evidence exists under `assets/reference/website/`
   - styleguide preview loads with no missing local CSS/assets
   - run `python3 scripts/check-brand-preview.py brands/<brand-id>` and fix
     missing required preview sections before considering the brand update done
   - when a brand will be used for slide generation, run
     `node skills/perfect-slide/scripts/get_brand_components.mjs --brand-pack brands/<brand-id> --out-dir <review-output>/brand-components`
     and inspect the generated cards/typeset screenshots for fidelity
7. Report:
   - sources inspected
   - brand fields populated
   - assets added or changed
   - predefined component/style inputs created
   - preview path and server command
   - validation performed
   - unknowns needing human approval

## Guardrails

- Do not invent official colors, typography, logos, or lockups when the source
  does not prove them.
- Do not redraw logos or marks if source assets exist or can be extracted.
- Do not put product-specific workflow examples inside reusable brand
  components.
- Do not treat placeholder text replacement as the whole template strategy.
  Templates are editable starting points that later artifact skills can adapt
  and correct visually.
- Do not leave a brand pack with only colors and no asset/chrome guidance when
  the source includes logos, cover treatments, or repeated layouts.
- Do not make the brand update flow decide rendering infrastructure. The
  skillpack owns the shared renderer; the brand pack supplies schema data,
  assets, template renders, and source-derived styling inputs.
- Do not mix multiple companies into one brand pack. Use separate
  `brands/<brand-id>/` folders and let consuming skills choose between them.
- Do not overwrite an existing brand pack without preserving previous rules,
  lessons, and assets that remain valid.
- Do not commit private brand packs, logos, client assets, extracted website
  media, or proprietary styleguide components to a public skill repo. Track
  only a neutral `plain` starter unless the user explicitly says otherwise.
- Do not call a brand pack complete if there is no way to preview its
  styleguide primitives in a browser.

## Output

Report:

- brand pack path
- reference sources used
- fields populated and fields still unknown
- assets added or updated
- predefined component/style inputs produced
- preview path and lightweight server command
- validation checks and results
- any decisions requiring brand-owner review
