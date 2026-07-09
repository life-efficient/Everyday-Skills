---
name: reportify
description: Create polished branded PDF reports from requested context, source material, and brand assets. Use when a user asks to turn notes, research, data, meeting context, or source documents into a structured report, memo, white paper, or PDF deliverable.
---

# Reportify

Use this skill to produce a branded PDF report from the user's requested
context and available brand assets. The goal is a readable, evidence-grounded
report artifact, not a slide deck.

## Contract

Reportify owns long-form report generation:

1. Context intake:
   - user prompt, requested audience, purpose, and decision context
   - source documents, notes, meeting context, datasets, links, or local files
   - required claims, exclusions, confidentiality boundaries, and review needs
2. Report structure:
   - title page or cover
   - executive summary
   - body sections with clear headings
   - evidence, tables, figures, callouts, and appendices where useful
   - conclusion, recommendations, next steps, or decision log when requested
3. Brand application:
   - selected brand pack, logo/lockup, typography, colors, report chrome, and
     reusable report components
   - PDF-safe layout primitives for cover, section headers, cards, tables,
     callouts, stat blocks, captions, footers, and page numbers
4. Output production:
   - source report file, usually Markdown, HTML, DOCX, or another local format
   - rendered PDF when the local toolchain supports it
   - explicit validation of sources, formatting, page flow, and missing inputs

## Brand Selection

Before producing the report, inspect available brand packs. Use the brand the
user specified. Otherwise use the only available real brand. If multiple real
brands are available, ask which brand to use. If no brand exists, use a neutral
template and state that the report is unbranded.

Check in this order:

1. A brand path explicitly supplied by the user.
2. `BRAND_GUIDELINES_HOME`, if set.
3. Repo-local `./brands/`.
4. The public starter `brands/plain/`, if no real brand exists.

## Workflow

1. Clarify the report job only as needed:
   - audience
   - purpose
   - desired length or depth
   - required format and deadline
   - whether the output is draft, review-ready, or final PDF
2. Gather context:
   - read user-provided files and local sources
   - use connected knowledge stores when the user asks for context from them
   - browse only when current external facts, source pages, or live websites
     are needed
   - extract usable facts, figures, claims, tables, quotes, constraints, and
     source caveats before drafting
   - keep source notes or citations sufficient for review
3. Choose the brand:
   - apply the Brand Selection rules above
   - if the brand is incomplete, record the missing fields before proceeding
4. Build the report outline:
   - choose sections that match the user's decision need
   - separate facts, analysis, recommendations, and open questions
   - put the most important conclusion near the front
5. Draft the report:
   - write concise, structured prose
   - use tables, callouts, figures, and appendices only when they improve scan
     quality or evidence handling
   - preserve exact names, dates, figures, URLs, and requested wording
   - preserve meaningful source substance instead of summarizing away useful
     detail
6. Apply layout and render:
   - use brand tokens and report components rather than ad hoc styling
   - treat PDF as the final report target when a report deliverable is requested
   - use an existing report template or brand report component system when
     available
   - when no template exists, create a minimal reusable HTML/CSS template for
     the run before generating the PDF
   - use fixed page-size print styling, reusable components, and PDF preview for
     polished reports
   - render to PDF when possible
   - keep source and rendered PDF together in the requested output location
7. Validate:
   - run the content quality checks below
   - run the visual quality checks below
   - check that brand assets resolve
   - preview the selected brand styleguide when report/PDF components are being
     changed
   - render at least one PDF preview image or contact sheet when the report is
     visually important
8. Report:
   - keep source inputs, validation performed, missing information, and human
     review items in the generated source/report notes when useful
   - make the final user-facing response only a single Markdown link to the
     primary deliverable, labeled with the filename
   - use the filename, not a descriptive phrase, as the link text

Put user-facing deliverables in the requested destination or current `outputs/`
folder. Keep scratch files, extracted images, temporary render assets, and
source notes separate from final deliverables.

## Quality Standards

Reportify output should look designed, not merely exported. The PDF must have a
clear visual hierarchy, intentional spacing, readable typography, balanced page
density, and consistent brand application. If the output looks like a default
document export, revise the layout system before handing it over.

### Content Quality

- Required sections are present and match the user's decision need.
- Claims trace to provided, retrieved, or cited sources.
- Names, dates, figures, URLs, and requested wording are preserved exactly.
- Facts, analysis, recommendations, and open questions are clearly separated.
- Important conclusions appear near the front unless the user requested a
  reference-style report.
- Confidential or private context stays inside the requested scope.
- Draft, review-ready, final, or blocked status is stated clearly.

### Visual Quality

- The first page has a strong hierarchy and enough substance to carry the
  report's purpose.
- Margins, page size, page numbers, headers, footers, and section rhythm are
  consistent.
- Tables, figures, callouts, stat blocks, and captions are readable at normal
  PDF zoom.
- Text does not overlap, clip, overflow, or create orphan headings.
- Page breaks are intentional; no large accidental whitespace appears unless it
  serves the design.
- Brand colors, typography, logos, and report chrome support readability rather
  than copying deck styling blindly.
- If the user says the output looks bad, treat it as a template/design failure
  first and revise the layout system before producing more artifacts.

## Design Elements

### Cover / Title Block

- Styling: Use the `diffusing.ai` text lockup at top-left in Space Grotesk
  10-12px semibold with a short 28px warm-ink rule before it. Set the title in
  Space Grotesk 34-48px, weight 600, black `#000000`, line-height 0.96-1.05,
  with no negative letter spacing. Use DM Sans 12-16px for subtitle copy in
  `rgba(0,0,0,.70)`. Keep the page on white or `#F7F8F6`, with optional
  translucent glass chips using `rgba(255,255,255,.54)`, 999px radius, and
  `rgba(0,0,0,.10)` border.
- Anti-patterns: Avoid oversized empty covers, decorative treatments that hide
  the decision context, weak title contrast, generic stock-style visuals, and
  cover layouts that make the first substantive page feel disconnected.

### Section Header

- Styling: Use Space Grotesk semibold in black `#000000`; use 18-28px for major
  report sections and 11-14px for dense one-page reports. Pair with DM Sans
  body text at `rgba(0,0,0,.70)`. Use 16-24px space above major headings, 4-8px
  below, and a 1px `rgba(0,0,0,.08)` rule only when the section needs a clear
  break. Eyebrows should be DM Sans 8-11px uppercase, `rgba(0,0,0,.52)`, with
  modest tracking.
- Anti-patterns: Avoid orphan headings, heavy dividers on every small section,
  inconsistent heading levels, decorative headers that consume report space,
  and heading styles that look like slide titles inside a document.

### Executive Callout

- Styling: Use a glass panel: `rgba(255,255,255,.80)` or `rgba(255,255,255,.54)`
  background, `rgba(0,0,0,.10)` border, 24-34px radius for full report panels
  or 16-18px radius for dense one-pagers, and `0 24px 80px rgba(20,20,22,.16),
  inset 0 1px 0 rgba(255,255,255,.75)` shadow. Use a warm-ink `#171411` left
  rule or compact pill label for emphasis, Space Grotesk heading, and DM Sans
  body copy with generous internal padding.
- Anti-patterns: Avoid stacking multiple callouts with equal emphasis, using
  low-contrast tinted panels, placing long prose in cramped cards, and making
  callouts look more important than the main recommendation.

### Evidence Table

- Styling: Use DM Sans 8-10px for dense tables and 10-11px for normal reports.
  Set header rows in warm ink `#171411` on `rgba(0,0,0,.04)` or `#F7F8F6`.
  Use 1px `rgba(0,0,0,.10)` borders, 4-8px cell padding, left-align text, and
  right-align numbers only when the column is purely numeric. Keep long text
  columns wider than metric columns and repeat headers if a table splits across
  pages.
- Anti-patterns: Avoid tiny table text, columns that force awkward wrapping,
  repeated heavy gridlines, tables split without repeated headers, and
  unsupported numbers presented as confirmed facts.

### Stat Block

- Styling: Set the primary value in Space Grotesk 28-44px, weight 600, black
  `#000000`; use DM Sans 9-12px labels in `rgba(0,0,0,.52)` and caveats in
  `rgba(0,0,0,.42)`. Group stats in a two- or three-column grid on white or
  faint-ink `rgba(0,0,0,.04)` panels with 16-24px padding, 16-24px radius, and
  restrained borders.
- Anti-patterns: Avoid unsourced metrics, vanity numbers, too many competing
  stats, ambiguous units, and large numbers whose caveats are hidden elsewhere.

### Figure / Image

- Styling: Place figures on white or `#F7F8F6` with a 1px `rgba(0,0,0,.10)`
  border or no border if the image edge is already clear. Use 8-16px radius,
  preserve full subject visibility, and caption below in DM Sans 8-10px
  `rgba(0,0,0,.52)` with source/caveat text in `rgba(0,0,0,.42)`. Keep figures
  within the report grid and reserve enough width for screenshots to be read.
- Anti-patterns: Avoid blurry or decorative images, crops that obscure the
  subject, unlabeled figures, screenshots too small to read, and images that
  push the report into slide-deck composition.

### Footer / Page Chrome

- Styling: Keep chrome quiet: a 1px `rgba(0,0,0,.08)` rule, DM Sans 8-9px text
  in `rgba(0,0,0,.42)` or `rgba(0,0,0,.52)`, optional short report title on the
  left, page number on the right, and `diffusing.ai` only where useful. Omit
  page numbers for single-page memos. Use 8-12mm footer spacing in print PDFs.
- Anti-patterns: Avoid heavy footer furniture, repeated branding that competes
  with content, inconsistent page numbers, and footer text that crowds body
  copy or tables.

## Boundaries

- Do not use this skill for slide decks or presentation template systems.
- Do not invent citations, quotations, dates, figures, or source evidence.
- Use HTML/CSS or document tooling as the report source and PDF as the final
  deliverable for polished reports. Use React only for app or Remotion
  pipelines.
- Validate the actual PDF before claiming completion.
- If brand fidelity matters and the brand pack does not exist, lacks assets, or
  needs reusable report/PDF styleguide primitives, stop and state what brand
  inputs are missing.

## Output

Return only one Markdown link to the primary user-facing deliverable. Use the
filename as the link text and the absolute local path as the target.
