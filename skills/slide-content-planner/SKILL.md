---
name: slide-content-planner
description: Create comprehensive content-only mini reports for each slide from an approved deck structure and synthesis. Use when deckify needs one slide-content .txt section per slide before visual slide generation.
---

# Slide Content Planner

Use this skill after `$deck-structure` and before `$deckify`.

This skill writes the content contracts that slide-generation workers consume.
It does not choose templates, layouts, colors, icons, cards, charts, or visual
treatments.

## Contract

Create comprehensive content-only slide files or one comprehensive
`slide-content.txt` file. Each slide section should read like a mini report for
that one slide: it should include everything relevant that a slide worker may
need to condense into a useful visual slide.

Inputs:

- synthesis files from `$source-synthesis`
- section plan from `$deck-structure`
- user constraints about language, audience, scope, sensitivity, and required
  inclusions
- optional existing storyboard, table of contents, or prior slide list

Output:

- either one `slide-content.txt` file with all slide sections, or individual
  `slide-XX.txt` files
- content only, with no visual design instructions
- enough detail that each `$perfect-slide` subagent can build its assigned
  slide without rereading all sources

## Workflow

1. Read the approved section plan and synthesis.
2. Decide the slide sequence.
   - Keep sections and divider/contents placement from the section plan unless
     the user has changed direction.
   - Make each slide do one clear content job.
3. Write a mini report for each slide.
   - Include the slide title or working title.
   - Explain the slide's purpose and the complete substance it must cover.
   - Include relevant claims, evidence, examples, caveats, labels, data,
     definitions, and source limitations.
   - Include enough supporting detail for the slide worker to make meaningful
     condensation choices.
4. Add constraints per slide.
   - What must be included.
   - What must not be included.
   - Any content-specific risks such as dense comparison data, mixed language,
     unsupported ranking, or sensitivity.
5. Keep design out.
   - Do not mention template names, card layouts, heatmap styling, iconography,
     colors, typography, or where content should appear.
   - If a visual form seems likely, describe the underlying content need, not
     the display method.
6. Check completeness.
   - Every section in the section plan has slide coverage.
   - Repeated claims are intentional, not accidental.
   - Evidence caveats travel with the slides that need them.

## Suggested Slide Section Shape

Use this shape when helpful, but adapt it if another content-only structure is
clearer:

```text
## Slide 03: <working title>

Purpose:
<why this slide exists>

Mini report:
<full explanation of everything relevant to this slide>

Must include:
- <required claim, phrase, data point, caveat, label, or distinction>

Do not include:
- <unsupported claim, sensitive detail, design instruction, or out-of-scope item>

Content-specific risks:
- <risks the slide worker should check while condensing>
```

## Guardrails

- Do not make the output lightweight bullet prompts if the source material is
  complex; each slide needs enough substance to support a good slide.
- Do not include design instructions, template choices, or brand styling.
- Do not hide important evidence gaps because the slide would be easier to
  write without them.
- Do not invent facts, scores, rankings, or recommendations not grounded in the
  synthesis.
- Do not force every source detail onto a slide; include what is relevant to
  the slide's purpose.
- Do not use a slide-content file as a speaker script unless the user asks for
  one.

## Output Expectations

Report back with:

- slide-content file path or folder path
- slide count and section coverage
- any slides that are too dense and may need splitting
- any unresolved content decisions for the user
- whether the content is ready for `$deckify`
