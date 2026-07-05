---
name: update-brand
description: Create or update reusable brand packs from reference websites, slide decks, PDFs, images, or existing app styleguides. Use when extracting brand guidelines, adding brand assets, defining design tokens, or building reusable React/HTML styleguide primitives for reports, presentations, apps, and video graphics.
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
   - typography: font families, scale, weights, line heights, tracking rules
   - spacing, radii, borders, shadows, motion timings, and media treatments
3. Chrome rules:
   - headers, footers, page numbers, watermarks, lockup placement
   - cover, divider, content, closing, lower-third, and overlay treatments
4. Component primitives:
   - cards, chips/badges, typography blocks, buttons, icon buttons, lists,
     stats/KPIs, tables, timeline items, callouts, media cards, and captions
   - HTML/CSS primitives as the portable default for previews, PDF/report
     rendering, browser-rendered decks, and cross-output inspection
   - PPTX-ready deck primitives when the final output is a presentation
   - PDF-ready report primitives when the final output is a report
   - React components only when the target stack supports React, such as an app
     styleguide or Remotion video pipeline
   - video-safe variants for lower thirds, title cards, overlays, labels,
     captions, and motion graphics
5. Styleguide preview:
   - a lightweight browser preview under `preview/index.html`
   - sections for color tokens, typography/typeset, chips, cards, stats,
     report/PDF blocks, video overlays, and deck slide templates
   - a local server command that can preview the brand without a full app
6. Validation:
   - required-field checks
   - asset-path checks
   - contrast and readability checks where feasible
   - scans for hardcoded stale company names in generic components

## Source Extraction

Extract brand evidence from the best available reference source:

- Website: inspect live pages or local app routes for tokens, typography,
  components, imagery, spacing, state styles, and tone.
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
- Templates: faithful editable PPTX, PDF, HTML, React, or video starting
  points that use the extracted brand system without copying the source
  artifact's specific content.
- Rules and lessons: brand usage constraints, repeated composition patterns,
  extraction caveats, known mistakes, and fields that still need approval.

Keep source-specific content only as evidence in `source_refs`, `lessons.md`,
or separate reference renders. Do not expose it as a reusable primitive,
template, or default preview unless the user explicitly asks to reproduce the
source artifact.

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
    "url": "http://127.0.0.1:8765/preview/"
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
  components/
    typography.json
    chips.json
    react/
      README.md
    html/
      brand-components.css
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

Choose the component target from the destination:

- Use PPTX-ready templates for final slide deck output.
- Use PDF-ready CSS/components for final report output.
- Use HTML/CSS as the default preview and intermediate component layer because
  it is lightweight, inspectable, and can inform PPTX, PDF, and video renderers.
- Use React/TSX when the consuming project is a React app, Remotion video, or
  another React-based renderer.
- Include multiple targets only when the brand pack must serve those outputs.

Component primitives should be brand-owned but product-neutral. They should
show reusable surfaces and states, not one feature's data model.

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

Every brand pack should include a lightweight styleguide preview at
`preview/index.html`. It should work with a simple static server, for example:

```bash
./scripts/serve-brand-preview.sh brands/<brand-id> 8765
```

The server should scan installed local `./brands/*` folders, write a local
ignored brand list for the `/preview/` switcher, and hot reload open preview
pages when brand preview files, assets, or generated renders change. The
switcher should include public starter brands and private ignored project
brands without committing the private brand names or assets.

The preview must show, at minimum:

- color tokens
- typography/typeset hierarchy, including display, H1, H2, H3, lead, body,
  caption, metadata, small text, and link specimens
- lists
- chips/badges
- cards, stats, callouts, and media surfaces
- buttons, including primary/default, secondary, outline, destructive, ghost,
  disabled, hover-ready, focus-ready, icon-only, icon+label, and small/medium/
  large size examples
- toggles/switches and segmented controls with visible selected/unselected
  states and accessible state attributes
- forms, labels, inputs, textareas, dropdown/select controls, placeholders,
  disabled states, and invalid-ready treatment where relevant
- data/table row treatments
- modal/dialog treatments with visible backdrop, title/description, close or
  cancel affordance, confirmation/destructive actions, and scroll-safe body
  treatment when long content is shown
- report/PDF page blocks
- video overlay primitives when available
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
inline token values instead of large color blocks.

Prefer a static HTML preview when the brand pack must serve decks, reports, and
videos. Add React previews only when the consuming project already has a React
or Remotion toolchain.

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
   - browse websites when the user asks to extract from a live site
   - for PPTX/PDF/image sources, extract assets and sample only what can be
     justified from the source
   - for PPTX sources with reusable slide templates, invoke
     `$extract-deck-templates` and consume its generated template folders,
     metadata, renders, and review notes
3. Populate brand data:
   - fill `brand.json` required fields
   - map extracted evidence into tokens, assets, chrome, primitives,
     templates, rules, and unknowns
   - add `rules.md` for usage rules and `lessons.md` for mistakes to avoid
   - store extracted reusable assets under `assets/` with clear filenames
   - store source/reference renders separately from generated template renders
4. Add components:
   - create `components/typography.json` as the source of truth for type roles
     before building the preview; include font family, weight, size, line
     height, letter spacing, and where each role should be applied
   - create `components/chips.json` as the source of truth for chip/badge
     variants; include neutral, success, warning, info, error, and disabled
     variants, each with a `typographyRole`, colors, border, radius, padding,
     and usage guidance
   - create HTML primitives for cards, chips, typeset blocks, stats, callouts,
     media cards, and video overlays as the portable default
   - create PPTX-ready deck template notes/tokens and faithful editable `.pptx`
     template files when decks are in scope, preferably one file per template
     with metadata
   - export representative slide renders from the generated editable PPTX
     templates and use those renders in the preview's deck template section
   - create PDF-ready report CSS/blocks when reports are in scope
   - create React primitives only when a React app, Remotion video, or similar
     renderer is in scope
   - keep shared token values centralized rather than duplicating hex values
     throughout every component
5. Add or refresh the preview:
  - create `preview/index.html` for the brand
  - include machine-checkable `data-brand-section` sections for colors,
    typeset, lists, chips, cards, toggles, buttons, icon buttons, segmented
    controls, forms, labels, selects, data rows, modals, media cards, and any
    relevant artifact targets such as report blocks, video overlays, and deck
    slide templates
  - render typeset specimens from `components/typography.json` rather than
    defining font names, weights, sizes, and usage rules only in preview markup;
    include `display`, `h1`, `h2`, `h3`, `lead`, `body`, `caption`, `meta`,
    `small`, and `link`
  - render chip specimens from `components/chips.json` and apply their
    referenced typography role from `components/typography.json`; do not define
    all chip variants as the same visual style in preview-only markup
  - show reusable brand primitives and generated editable templates, not
    source-specific artifact content
  - ensure the preview can be served and hot reloaded by the lightweight
    preview server helper
6. Validate:
   - required fields exist or are listed in `unknowns`
   - asset paths resolve
   - extracted findings are represented in the schema rather than only in
     screenshots or prose
   - generic components do not contain stale company-specific sample content
   - generated templates avoid copied source document text, are editable, and
     are visually compared against the reference renders for color, type,
     layout, chrome, and spacing fidelity
   - colors used by components appear in the token map
   - React components typecheck/build when a React project exists
   - HTML primitives render without missing CSS when previewed
   - styleguide preview loads with no missing local CSS/assets
   - run `python3 scripts/check-brand-preview.py brands/<brand-id>` and fix
     missing required preview sections before considering the brand update done
7. Report:
   - sources inspected
   - brand fields populated
   - assets added or changed
   - component targets created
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
- Do not create React components for a static-only pipeline unless there is a
  clear future need; HTML/CSS may be the better portable target.
- Do not treat React components as the canonical deck/report primitive when the
  final output is PPTX or PDF.
- Do not create HTML-only primitives for a React or Remotion pipeline when TSX
  components would be directly reusable.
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
- component targets produced: React, HTML/CSS, video, or a combination
- preview path and lightweight server command
- validation checks and results
- any decisions requiring brand-owner review
