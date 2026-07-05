---
name: reportify
description: Create branded reports, briefing decks, and slide-based documents from modular brand packs, layout patterns, and report recipes. Use when a user asks to generate or restructure a report/deck template system, create a branded briefing, or turn source material into a polished company-branded artifact.
---

# Reportify

Use this skill to produce a branded report or briefing artifact from reusable
parts instead of treating one company's template as the whole system.

## Contract

Separate the work into four layers:

1. Brand pack:
   - logos, lockups, cover backgrounds, image assets
   - color tokens, typography, spacing, and chrome rules
   - brand-specific hard rules and known mistakes
2. Layout system:
   - generic slide/page patterns named by function, not by company
   - shared primitives such as KPI strips, timelines, cards, tables, dividers,
     footers, page numbers, and cover frames
3. Recipe:
   - the report or deck type, sequence, inputs, required sections, and checks
   - examples: board update, partner briefing, onboarding deck, strategy report,
     diligence report, workshop agenda
4. Agent workflow:
   - how to choose a brand, collect inputs, copy patterns, fill content,
     validate output, and report residual risks

## Brand Selection

Before generating or restructuring an artifact, inspect the available brand
packs in the working folder, skill resources, or user-provided template bundle.

- If the user specified a brand, use that brand.
- If exactly one brand is available, use it by default and state that choice.
- If multiple brands are available and the user did not specify one, ask which
  brand to use before generating.
- If no brand pack exists, create a minimal proposed brand pack only when the
  user asked for system design or scaffolding; do not invent official brand
  assets for a real organization.

## Workflow

1. Inventory the source material:
   - find existing brand assets, layout files, recipes, manifests, references,
     previews, and generated outputs
   - identify which files are source-of-truth and which are generated artifacts
2. Choose the brand:
   - apply the Brand Selection rules above
   - keep brand-specific wording, logos, and rules inside the chosen brand pack
3. Choose or create the recipe:
   - map the user's requested artifact to an existing recipe when possible
   - create a new recipe when the requested structure is repeatable
   - avoid creating a new skill for every recipe unless the workflow has
     distinct inputs, checks, or tool behavior
4. Pick layouts by purpose:
   - use functional pattern names such as `executive-summary`, `kpi-strip`,
     `commitments-table`, `timeline`, `initiative-card`, and `section-divider`
   - copy proven patterns and edit content in place when precise geometry
     matters
5. Generate or restructure:
   - keep source files, brand packs, recipes, layout patterns, previews, and
     generated exports in separate folders
   - replace hardcoded company names in generic layouts with brand tokens or
     content fields
   - leave real brand assets as linked files rather than redrawing marks
6. Validate:
   - check every required brand asset is present
   - scan for prohibited redraws, stale company-specific strings in generic
     layouts, broken asset paths, missing page numbers, and missing footer
     chrome
   - render or preview the output when the local toolchain supports it
7. Report:
   - state the selected brand and recipe
   - list files created or changed
   - name validation performed and any residual gaps

## Suggested Folder Shape

Use this shape when designing a reusable report/deck system:

```text
report-system/
  brands/
    <brand-id>/
      brand.json
      assets/
      rules.md
      lessons.md
      chrome.css
  layouts/
    <format>/
      primitives/
      patterns/
      validators/
  recipes/
    <artifact-type>/
      recipe.md
      manifest.template.json
  outputs/
```

Skill wrappers can live outside the artifact system:

```text
skills/
  reportify/
    SKILL.md
```

Create brand-specific wrapper skills only when they add real routing value,
for example a thin skill that always loads one organization's brand pack and
organization-specific report recipes.

## Guardrails

- Do not hardcode one organization's brand into generic layout patterns.
- Do not split every deck type into a separate skill by default; prefer recipes
  until the workflow itself diverges.
- Do not invent, redraw, or approximate real logos and lockups when assets are
  present or should be requested.
- Do not treat generated previews, thumbnails, or exports as source-of-truth.
- Do not claim a template is modular until generic layouts are free of
  company-specific copy, asset names, and brand-only assumptions.
- Do not skip validation when the source bundle already contains contradictory
  instructions or stale pattern files.

## Output

For implementation work, report:

- selected brand and why it was selected
- selected recipe or new recipe created
- files changed
- validation checks run
- anything still requiring user review, especially brand approvals or missing
  official assets

Use `$update-brand` first when the requested report or deck depends on a brand
pack that does not exist yet, needs assets extracted from a reference source, or
requires reusable React/HTML/video styleguide primitives before generation.
