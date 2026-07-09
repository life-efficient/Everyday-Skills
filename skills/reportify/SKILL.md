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
   - if the brand is incomplete, either use `$update-brand` or record the
     missing fields before proceeding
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
   - use the filename, not a descriptive phrase, as the link text, for example:
     `[batic-ai-initiative-board-one-pager.pdf](/absolute/path/batic-ai-initiative-board-one-pager.pdf)`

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

## Boundaries

- Use `$deckify` for slide decks and presentation template systems.
- Do not invent citations, quotations, dates, figures, or source evidence.
- Use HTML/CSS or document tooling as the report source and PDF as the final
  deliverable for polished reports. Use React only for app or Remotion
  pipelines.
- Validate the actual PDF before claiming completion.
- Use `$update-brand` first when brand fidelity matters and the brand pack does
  not exist, lacks assets, or needs reusable report/PDF styleguide primitives.

## Output

Return only one Markdown link to the primary user-facing deliverable. Use the
filename as the link text and the absolute local path as the target.

Example:

`[batic-ai-initiative-board-one-pager.pdf](/Users/hq/Documents/Codex/2026-07-09/tr/outputs/batic-ai-initiative-board-one-pager.pdf)`

Do not add surrounding explanation, source summaries, validation summaries, or
missing-input notes in the final response. Put that supporting detail inside
the generated report source or review notes instead.
