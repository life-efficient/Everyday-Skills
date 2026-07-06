---
name: source-synthesis
description: Synthesize multiple source files into a comprehensive evidence-backed analytical base before report or deck planning. Use when inputs must be read deeply and transformed into source-grounded findings without yet deciding presentation structure.
---

# Source Synthesis

Use this skill before `$deck-structure`, `$slide-content-planner`, `$deckify`,
or report/deck writing when the source material has not yet been turned into a
complete analytical base.

This is not a slide-planning skill and not a design skill. Its job is to
understand the inputs deeply enough that later planning can be evidence-backed.

## Contract

Create a comprehensive synthesis of the supplied sources that a later agent can
use without rereading every original file.

Inputs:

- source files, extracted text, transcripts, tables, reports, decks, or notes
- user constraints about audience, confidentiality, language, purpose, or scope
- optional prior scans, excerpts, or partial analysis

Output:

- one or more synthesis files under the project workspace, preferably `.txt`
  for generated intermediate prose when the output will feed presentation work
- a short note naming the files created and the main unresolved evidence gaps

The output structure should fit the input material. Do not force a fixed set of
headings such as "source inventory", "evidence matrix", or "strategic
implications" when a different structure would better preserve the reasoning.

## Workflow

1. Locate and read the relevant source material.
   - Prefer extracted text when it already exists and is faithful.
   - If source extraction is missing or stale, extract enough text or data to
     support the synthesis.
   - Keep source filenames and jurisdiction/entity names exact.
2. Identify the analytical job.
   - What question must later report/deck work answer?
   - What audience or decision context is implied?
   - What claims would be unsafe without direct source support?
3. Build a complete evidence-backed synthesis.
   - Normalize repeated themes only when the sources support comparison.
   - Preserve important differences, exceptions, and caveats.
   - Distinguish "not evidenced" from "not present".
   - Mark unsupported hypotheses clearly instead of smoothing them into facts.
4. Choose output sections based on the material.
   - Use whatever headings best explain the evidence and reasoning.
   - Include tables, matrices, bullets, or narrative analysis as useful.
   - Do not constrain model creativity with a mandatory section schema.
5. Record confidence and gaps.
   - Flag missing evidence, uneven source coverage, ambiguous terminology, and
     items requiring user/client review.
   - If a conclusion depends on inference, label it as inference.

## Guardrails

- Do not decide final deck sections, slide titles, or template choices.
- Do not produce decorative summaries that discard source nuance.
- Do not invent rankings, scores, conclusions, names, dates, or metrics.
- Do not treat absence from a reviewed source as proof of absence unless the
  source explicitly states it.
- Do not hide uncertainty to make the synthesis cleaner.
- Do not include confidential source text beyond what is needed for the
  approved workflow.

## Output Expectations

Report back with:

- synthesis file path or paths
- source set used
- the organizing logic chosen for the synthesis
- major evidence gaps or review questions
- whether the synthesis is ready for `$deck-structure` or needs more source
  extraction first
