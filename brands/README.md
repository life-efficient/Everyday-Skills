# Brand Packs

This folder stores reusable brand packs for deck, report, website, and document
generation workflows.

Each brand folder should be treated as source material, not as something every
generation skill needs to recreate or explain.

## What to Find Where

- `brand.json`: brand identity metadata, core tokens, asset references, and
  pointers to components or template folders.
- `rules.md`: hard brand rules, usage constraints, and common mistakes.
- `lessons.md`: lessons learned from prior outputs and user review.
- `assets/`: logos, images, lockups, backgrounds, and other source assets.
- `components/`: reusable primitives, template notes, typography, chips,
  layouts, PPTX templates, or other output-specific components.
- `components/pptx/templates/`: editable PPTX template files when the brand has
  a slide-template pack.

## Workflow Boundary

Generation skills such as `deckify` should use an existing brand pack. They
should not create brand packs as part of normal deck production.

If a brand pack is missing, incomplete, stale, or needs to be extracted from a
website or source deck, route that work to the appropriate brand/update workflow
before producing the final deliverable.
