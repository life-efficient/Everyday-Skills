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

Before producing the report, inspect available brand packs. Check in this
order:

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
  report is not client-branded.
- If no brand pack exists, create an unbranded draft only when the user wants
  content first; use `$update-brand` first when brand fidelity matters.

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
6. Apply layout and render:
   - use brand tokens and report components rather than ad hoc styling
   - treat PDF as the final report target when a report deliverable is requested
   - use HTML/CSS as the preferred intermediate and preview layer for PDF
     rendering
   - render to PDF when possible
   - keep source and rendered PDF together in the requested output location
7. Validate:
   - check that all required sections are present
   - check that claims are traceable to provided or cited sources
   - check that brand assets resolve
   - preview the selected brand styleguide when report/PDF components are being
     changed
   - inspect the PDF for obvious page breaks, orphan headings, clipped content,
     missing images, unreadable tables, or contrast issues
8. Report:
   - state the source inputs used
   - link the generated report/PDF
   - name validation performed
   - list missing information or items needing human review

## Suggested Folder Shape

Use this shape for report systems or reusable report runs:

```text
report-system/
  brands/
    .gitignore
    plain/
      brand.json
    <brand-id>/
      brand.json
      assets/
      rules.md
      report.css
      components/
  recipes/
    <report-type>/
      recipe.md
      outline.md
  reports/
    <report-slug>/
      sources/
      report.md
      report.html
      report.pdf
```

For one-off report generation in a projectless thread, put user-facing
deliverables in the designated outputs folder and keep scratch files separate.

## Guardrails

- Do not use `reportify` for slide decks or presentation template systems; use
  `$deckify`.
- Do not invent citations, quotations, dates, figures, or source evidence.
- Do not silently blur draft and final status. State whether the report is
  review-ready, final, or blocked by missing inputs.
- Do not over-brand a report by copying deck chrome that harms readability.
  Reports need PDF-safe typography, page flow, margins, tables, and citations.
- Do not treat React as the default report format. Use React only for app or
  Remotion pipelines; use HTML/CSS or document tooling as the report source and
  PDF as the final deliverable.
- Do not bury the decision, recommendation, or conclusion after long background
  sections unless the user explicitly asks for a reference report.
- Do not use private or confidential context outside the requested scope.
- Do not claim PDF validation without opening, rendering, or otherwise checking
  the actual output.
- Do not commit private project/client brand folders. Keep `brands/plain`
  tracked as the starter and ignore other `brands/*` folders by default unless
  the user explicitly asks to publish them.
- Do not change report/PDF primitives without also updating the brand preview's
  report block section when a preview exists.

## Output

Report:

- selected brand and why it was selected
- source inputs used
- report structure produced
- files created, especially the PDF path
- validation checks run
- missing sources, uncertain claims, or items requiring human review

Use `$update-brand` first when the requested report depends on a brand pack that
does not exist yet, needs assets extracted from a reference source, or requires
reusable report/PDF styleguide primitives before generation.
