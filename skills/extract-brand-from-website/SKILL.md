---
name: extract-brand-from-website
description: Extract a reusable brand system from a live website or local web app by using browser-rendered evidence, computed styles, loaded fonts, screenshots, source assets, and visual comparison before updating a brand pack.
---

# Extract Brand From Website

Use this skill when a website, bare domain, local route, or web app is the
source for a reusable brand pack. The job is not to summarize the site. The job
is to prove the visual system behind it with rendered browser evidence.

## Non-Negotiable Output

Produce or update these artifacts in the target brand pack:

- `assets/reference/website/` screenshots for every inspected page and viewport
- `assets/primitive-evidence/` crops for observed cards, chips, lists, rows,
  stats, callouts, media frames, nav, footer, forms, and unusual treatments
- `assets/reference/website/computed-styles.json` or equivalent evidence from
  browser computed styles
- `brand.json` tokens and source refs mapped from evidence
- `components/typography.json` with exact observed font families, sizes, weights,
  line heights, tracking, colors, transforms, and usage
- `components/html/brand-components.css` that loads or bundles the proven fonts
  when they are not system fonts
- `components/primitives.md` with source evidence and mistakes to avoid
- preview data that renders source-derived, content-neutral visual specimens
  without copying or describing the source site's offer, program, customer
  segment, business model, campaign copy, or artifact-specific claims
- `deckFallback: false` and `reportFallback: false` in preview data unless a
  deck, PDF, document, or source report proves those artifact-specific
  templates or blocks
- `components/react/BrandPrimitives.tsx` or equivalent source for cards, glass
  panels, nav treatments, complex chips, data rows, callouts, media frames, and
  other non-fundamental primitives whose fidelity depends on composition rather
  than scalar tokens
- `components/html/brand-preview-components.js` as a static preview adapter
  when the shared styleguide cannot render those primitives from JSON without
  losing fidelity

Do not call the extraction complete unless the preview visually matches the
source at a brand-system level and the browser confirms the intended fonts are
actually rendered.

## Evidence Workflow

1. Resolve and inspect pages:
   - Resolve bare domains to a canonical homepage.
   - Inspect at least homepage plus obvious brand-bearing pages: about,
     services/offers, contact, posts/insights, team, styleguide, and key product
     pages when present.
   - For local web apps, inspect implemented routes and source files. Prefer
     the app's own styleguide route if it exists.
2. Capture rendered evidence:
   - Use a real browser. Do not rely on HTML text extraction.
   - Capture desktop and narrow/mobile screenshots.
   - Capture source crops for each primitive family before designing preview
     components.
   - If the page uses videos, glass, gradients, animations, or scroll effects,
     capture representative frames and note interaction state.
3. Extract computed styles:
   - Query `document.fonts` and `getComputedStyle()` for representative
     elements: body, nav/wordmark, H1, H2, H3, lead, body, caption, meta,
     links, buttons, chips, cards, rows, forms, media captions, and footer.
   - Record the rendered `font-family`, `font-size`, `font-weight`,
     `line-height`, `letter-spacing`, color, background, border, radius,
     shadow, dimensions, and class names.
   - For typography roles, capture foreground color as a first-class role
     attribute. Do not assume all type specimens can inherit the preview card's
     body color.
   - Do not treat a font as captured because the CSS name appears in a token.
     Verify that the font is loaded or bundled in the preview.
4. Extract assets:
   - Download linked SVG/PNG/WebP logos, icons, favicons, OpenGraph images,
     public media, and CSS background images when permitted.
   - Prefer original vector/source assets over screenshots.
   - If a site uses a live text wordmark, record that clearly; do not invent a
     symbol mark.
5. Build tokens:
   - Use role-based color names only.
   - Rank colors by observed usage and role, not by first-seen order.
   - Preserve alpha/translucent surfaces when they are part of the system.
   - Include gradients and media treatments as tokens or component rules when
     visible.
6. Build primitives:
   - Derive primitives from observed evidence, not generic UI defaults.
   - Keep examples content-neutral while preserving source shape, density,
     type hierarchy, radius, border, shadow, and spacing. The preview should
     demonstrate visual structure, not summarize the source business.
   - Mark inferred primitives as inference with a reason when source evidence is
     weak.
   - Keep fundamentals in JSON, but implement complex primitives as components.
     Do not encode glass cards, layered gradients, masks, rich shadows,
     pseudo-elements, or responsive composition as a pile of structured values.
     Store component ids and usage metadata in JSON/Markdown; store the actual
     primitive implementation in component files.
7. Render and compare:
   - Serve the brand preview.
   - Capture preview screenshots at the same desktop and mobile widths as the
     source.
   - Compare source and preview for typography, color, density, shape language,
     assets, and chrome.
   - Fix any mismatch before reporting completion.

## Section Extraction Contracts

Use these contracts for the shared preview sections. The source website is
evidence for visual systems, not proof that generic web UI belongs in the brand
pack.

### Color

Extraction guidance:

- collect computed foreground, background, border, alpha, shadow, and gradient
  colors from the main brand-bearing routes
- weight palette choices by route importance and visible hierarchy
- map colors into Brand, Neutral, Text, Surface, and Semantic roles

Anti-patterns:

- sampling only screenshot pixels and missing CSS alpha surfaces
- exposing hex/RGB values in the preview
- promoting route-specific accents into primary brand colors without evidence

Expected result:

- `brand.json.tokens.color` contains role-based tokens and source refs
- preview shows compact visual swatches and token names only

### Typeset

Extraction guidance:

- capture computed styles for body, nav, wordmark, H1, H2, H3, lead
  paragraphs, body paragraphs, captions, meta labels, links, and CTAs
- record font family, size, weight, line height, letter spacing, color,
  transform, and usage
- verify `document.fonts` reports the intended fonts as loaded

Anti-patterns:

- assuming type color from the preview container
- applying one muted color to all specimens
- accepting font names from CSS without rendered browser evidence

Expected result:

- `components/typography.json` includes every role with evidence-backed color
- preview typeset specimens visibly preserve hierarchy across headings, body,
  captions, meta, and links

### Brand Assets

Extraction guidance:

- download public SVG/PNG/WebP logos, favicons, OG images, media, and CSS
  background images when permitted
- inspect whether the site uses a live text wordmark rather than a logo file
- record asset certainty and unknowns

Anti-patterns:

- inventing a symbol mark from a text wordmark
- treating screenshots as official assets when source assets exist
- hiding missing logos by leaving asset fields empty

Expected result:

- `brand.json.assets` distinguishes extracted assets, text lockups, reference
  renders, and unknowns
- preview shows only source-derived assets and notes uncertainty plainly

### Chips

Extraction guidance:

- crop and inspect labels, badges, compact qualifiers, pills, status markers,
  and numbered chips
- record radius, padding, fill, border, typography role, density, and state
  differences

Anti-patterns:

- inventing a colorful semantic badge system from a neutral site
- rendering chips as buttons, tabs, or toolbar controls
- wrapping chip specimens in a card unless the source does that exact thing

Expected result:

- `components/chips.json` defines variants with usage guidance
- preview shows a direct row of content-neutral chip specimens

### Lists

Extraction guidance:

- inspect true ordered and unordered lists, agenda sequences, editorial
  bullets, and repeated text rhythms
- record marker style, indentation, dividers, spacing, title/note hierarchy,
  and density

Anti-patterns:

- using accordion rows, nav menus, tables, or card grids as list evidence
- turning the list section into a boxed UI component
- copying source business copy into the preview

Expected result:

- `components/primitives.md` records the list evidence and rules
- preview shows actual bullet and numbered-list treatments with neutral text

### Data Rows

Extraction guidance:

- inspect tabular data surfaces: tables, comparison grids, metric tables,
  spreadsheet-like blocks, report tables, and simple data grids
- record column headings, header styling, row height, column rhythm, borders,
  rules, zebra striping, numeric alignment, density, and sheet-like container
  treatment
- treat forms, nav lists, accordions, dropdowns, settings rows, and interactive
  app controls as separate UI evidence, not data-row evidence

Anti-patterns:

- rendering nested row cards, form rows, settings lists, dashboard widgets,
  accordions, or chip-heavy app components in the data-row section
- omitting column headings or making each row a nested title/note/meta block
- adding controls, hover states, icons, or app chrome unless the source table
  proves that exact treatment
- using source-specific business details as row content

Expected result:

- `components/primitives.md` states the proven table/data-grid treatment or
  marks it as inferred/unsupported
- preview shows a sheet-looking table with column headings and inline cells;
  each row is a single horizontal record, not a nested content component

### Cards

Extraction guidance:

- crop and inspect cards, panels, callouts, stat blocks, media frames, and
  repeated content containers
- record fill, border, radius, shadow, glass, gradient, media treatment,
  spacing, label hierarchy, and responsive composition
- use real component source for complex cards or glass/media compositions

Anti-patterns:

- generic SaaS cards that only reuse the extracted colors
- adding icon blocks, dashboard metrics, controls, or decorative chrome not
  proven by the source
- trying to represent complex layered cards entirely as structured JSON

Expected result:

- component files own complex card/media primitives when needed
- preview cards are content-neutral and visually traceable to source evidence

## Required Checks

- **Font check:** for every non-system font in `components/typography.json`,
  the preview must load that font or explicitly document why it cannot. A token
  name alone is not enough.
- **Computed-style check:** source computed styles exist for every typography
  role and every primitive family represented in the preview.
- **Typeset color check:** every typography role represented in
  `components/typography.json` has an evidence-backed foreground color, and the
  preview applies that role color so display, headings, body, captions, meta,
  and links do not collapse into one muted color.
- **Asset check:** logo/lockup/mark status is explicit: extracted asset,
  source-derived text lockup, or unknown. Do not silently leave assets empty.
- **Color check:** top observed colors and alpha surfaces are represented in
  role-based tokens.
- **Primitive evidence check:** each preview primitive has a source screenshot,
  crop, source CSS/component file, or explicit inference note.
- **Component boundary check:** complex primitives are rendered from
  brand-owned component source or a faithful preview adapter, not generic JSON
  renderers that approximate the source.
- **Visual check:** browser screenshot of the final preview is inspected. Schema
  validation alone is not enough.
- **Preview content check:** default preview specimens use neutral labels and
  placeholder-like artifact copy; they do not mention the source offer,
  program, audience, business model, client work, or positioning.
- **Artifact-source check:** do not show generic PDF/report/deck examples for a
  website-only extraction. Leave those sections empty with a registered-empty
  message unless a deck, PDF, document, or source report was actually used.
- **Route/wait check:** do not use `networkidle` as the only readiness signal
  for apps with hot reload, SSE, analytics, videos, or long-polling. Wait for a
  stable selector and fonts to be ready.

## Helper Script

Use `scripts/extract-website-brand-evidence.mjs` when possible:

```bash
node skills/extract-brand-from-website/scripts/extract-website-brand-evidence.mjs \
  --out brands/<brand-id>/assets/reference/website \
  --url https://example.com \
  --url https://example.com/contact
```

The helper expects Playwright to be available. If it is not installed, install
it in the current repo or run it through a temporary npm workspace. Do not skip
computed-style extraction just because the dependency is missing.

## Failure Modes To Avoid

- Capturing screenshots but not computed styles.
- Naming fonts in JSON while the preview falls back to system fonts.
- Sampling colors from screenshots only and missing CSS alpha surfaces.
- Building generic cards/chips/tables that merely reuse the brand colors.
- Treating a live text wordmark as proof of an official logo asset.
- Inspecting one page when the site has a visible styleguide or product route.
- Calling `check-brand-preview.py` a visual validation. It is only structural.
