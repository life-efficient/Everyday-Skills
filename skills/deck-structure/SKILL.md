---
name: deck-structure
description: Define the narrative section architecture for a report or presentation from an existing synthesis. Use when a deck needs sections, contents-page entries, section-divider placement, and one-page section overviews before slide content is written.
---

# Deck Structure

Use this skill after `$source-synthesis` and before
`$slide-content-planner` or `$deckify`.

This skill decides the report/deck architecture. It does not write individual
slides and does not design layouts.

## Contract

Turn a synthesis into a clear section plan that can drive a contents page,
section dividers, and downstream slide-content writing.

Inputs:

- synthesis or analysis files
- user/audience constraints
- desired deliverable type, language, scope, and approximate length
- optional existing storyboard or deck recipe

Output:

- a section plan file, preferably `.txt` for generated intermediate prose when
  the output will feed presentation work
- recommended section names
- one-page overview for each section
- where a contents/table-of-contents page and section dividers should appear
- a suggested slide range or count for each section

## Workflow

1. Read the synthesis and user constraints.
2. Define the communication job in one sentence:
   - By the end, the audience should understand, believe, decide, discuss, or
     do what, and why?
3. Choose the narrative arc.
   - Examples: question to answer, context to implications, problem to design
     choices, current state to future state, evidence to decision.
   - Use the structure that fits the material; do not default to a generic
     agenda.
4. Propose sections.
   - Give each section a clear audience-facing name.
   - Explain what the section must establish.
   - Explain why the section belongs at that point in the sequence.
5. Write a one-page overview for each section.
   - Include the section's purpose, core claims, key evidence, caveats, and
     likely slide topics.
   - Keep it content-focused, not design-focused.
6. Decide navigation structure.
   - Specify whether a contents page is needed.
   - Specify where section dividers should go.
   - Identify appendix or evidence sections if useful.
7. Mark decisions and gaps.
   - Flag sections that depend on user approval, audience sensitivity, missing
     evidence, or unresolved scope.

## Guardrails

- Do not write slide-by-slide mini reports; that belongs to
  `$slide-content-planner`.
- Do not choose PPTX templates, colors, cards, icons, or layouts.
- Do not make every synthesis heading into a section if the deck needs a
  tighter narrative.
- Do not bury important caveats in an appendix if the audience needs them to
  interpret the main argument.
- Do not force a recommendation when the deliverable is exploratory or for
  review.

## Output Expectations

Report back with:

- section plan path
- proposed section names
- contents-page recommendation
- section-divider placement
- expected slide count or range by section
- unresolved structure decisions needing user review
- whether the plan is ready for `$slide-content-planner`
