# Everyday Skills

Copy this into your agent (Codex/Claude Code)

```text
Install the Everyday Skills by following https://github.com/life-efficient/Everyday-Skills/blob/main/INSTALL_FOR_AGENTS.md.
```

Reusable Codex skills for general agent workflows that are not specific to a
single product or knowledge base.

## Brand packs

Deck and report workflows use repo-local `./brands/` by default. The public
starter pack `brands/plain/` is tracked as a neutral reference shape; real
project, client, or organization brand folders should normally remain untracked
under `brands/<brand-id>/`.

The tracked `brands/.gitignore` ignores all brand folders except `plain` so
private logos, extracted assets, and proprietary styleguide components do not
enter this public skills repo by accident.

Brand packs should keep structured JSON focused on fundamentals and metadata:
role-based colors, typography, spacing, motion, asset references, component
ids, usage guidance, and source evidence. Non-fundamental primitives such as
cards, glass panels, nav treatments, complex chips, data rows, callouts, media
frames, and lower thirds should live as brand-owned components under
`components/react/` with a static preview adapter under
`components/html/brand-preview-components.js` when needed. Do not encode rich
glass, gradients, masks, pseudo-elements, or responsive composition entirely as
JSON.

Preview the starter brand styleguide with:

```bash
./scripts/serve-brand-preview.sh brands/plain 8765
```

The preview server scans local `./brands/*` folders and exposes a dropdown at
`/preview/`, including private ignored brand packs on that machine. Direct
brand previews are served at `/<brand-id>/`, for example `/plain/`. The server
also hot reloads open preview pages when brand preview files, assets, or
generated renders change.

## Included skills

- `add-mcp`: Add a hosted MCP server to Codex using `~/.codex/config.toml`,
  authenticate it when needed, and verify the tools are callable.
- `deckify`: Create branded briefing decks and reusable deck template systems
  from modular brand packs, slide patterns, and deck recipes.
- `dispatch`: Dispatch separable work across parallel Codex threads.
- `extract-brand-from-website`: Extract brand systems from rendered websites
  using computed styles, loaded fonts, screenshots, assets, and component
  primitives.
- `fanout-local-tasks`: Fan out root-level local project TODO items into Codex
  threads with concise handoff prompts.
- `find-missing-tools`: Resolve missing or partially visible MCP tools through
  targeted catalog discovery and direct server inspection before fallback.
- `in-parallel`: Split separable work across parallel Codex threads or subagents,
  then integrate and verify the results.
- `local-whats-next`: Summarize root-level local project TODO items as a
  concise numbered what's-next snapshot split by inferred execution mode before
  optional fanout.
- `perfect-slide`: Iterate one PowerPoint slide from a selected PPTX template
  and content contract until rendered visual review passes.
- `reportify`: Create polished branded PDF reports from requested context,
  source material, and brand assets.
- `roadmap-local-tasks`: Ask focused roadmap questions to choose local project
  priorities, evidence-backed next TODOs, and next-step options.
- `skillify`: Turn a repeated workflow into a concise, testable Codex skill.
- `skill-testing`: Validate one skill for structure, anti-patterns, metadata
  drift, and realistic task behavior.
- `skillpack-check`: Audit a repo of skills before release.
- `refresh-local-tasks`: Check local project task lists against the current repo, remove
  completed or stale items, and rewrite vague tasks into specific remaining work.
- `update-brand`: Create or refresh reusable brand packs from websites, decks,
  PDFs, images, or existing styleguides, including React/HTML/video primitives.

## Install locally

Symlink the skills you want into the active skills directory. Agent-facing
install steps are also available in `INSTALL_FOR_AGENTS.md`.

```bash
repo_root="$(pwd)"
skills_dir="${CODEX_HOME:-$HOME/.codex}/skills"

mkdir -p "$skills_dir"
ln -sfn "$repo_root/skills/add-mcp" "$skills_dir/add-mcp"
ln -sfn "$repo_root/skills/deckify" "$skills_dir/deckify"
ln -sfn "$repo_root/skills/dispatch" "$skills_dir/dispatch"
ln -sfn "$repo_root/skills/extract-brand-from-website" "$skills_dir/extract-brand-from-website"
ln -sfn "$repo_root/skills/fanout-local-tasks" "$skills_dir/fanout-local-tasks"
ln -sfn "$repo_root/skills/find-missing-tools" "$skills_dir/find-missing-tools"
ln -sfn "$repo_root/skills/in-parallel" "$skills_dir/in-parallel"
ln -sfn "$repo_root/skills/local-whats-next" "$skills_dir/local-whats-next"
ln -sfn "$repo_root/skills/perfect-slide" "$skills_dir/perfect-slide"
ln -sfn "$repo_root/skills/reportify" "$skills_dir/reportify"
ln -sfn "$repo_root/skills/roadmap-local-tasks" "$skills_dir/roadmap-local-tasks"
ln -sfn "$repo_root/skills/skillify" "$skills_dir/skillify"
ln -sfn "$repo_root/skills/skill-testing" "$skills_dir/skill-testing"
ln -sfn "$repo_root/skills/skillpack-check" "$skills_dir/skillpack-check"
ln -sfn "$repo_root/skills/refresh-local-tasks" "$skills_dir/refresh-local-tasks"
ln -sfn "$repo_root/skills/update-brand" "$skills_dir/update-brand"
```

## Check before shipping

```bash
python3 tests/check_skillpack.py
python3 -m unittest discover -s skills/add-mcp/tests
```
