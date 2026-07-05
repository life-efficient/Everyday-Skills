#!/usr/bin/env python3
from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any


def read_text(path: Path | None) -> str:
    if not path or not path.exists():
        return ""
    return path.read_text(encoding="utf-8").strip()


def load_json(path: Path | None) -> dict[str, Any]:
    if not path or not path.exists():
        return {}
    return json.loads(path.read_text(encoding="utf-8"))


def markdown_items(text: str) -> list[str]:
    items: list[str] = []
    current: list[str] = []

    def flush() -> None:
        nonlocal current
        if current:
            items.append("\n  ".join(current).strip())
            current = []

    for raw in text.splitlines():
        line = raw.strip()
        if not line:
            flush()
            continue
        if line.startswith("#"):
            continue
        if line.startswith(("-", "*")):
            flush()
            line = line[1:].strip()
            current.append(line)
            continue
        if current:
            current.append(line)
        else:
            items.append(line)
    flush()
    return items


def format_list(items: list[str], empty: str = "None supplied.") -> str:
    if not items:
        return f"- {empty}"
    return "\n".join(f"- {item}" for item in items)


def format_template_antipatterns(items: Any) -> str:
    if not isinstance(items, list) or not items:
        return "- None supplied in selected template metadata."
    blocks: list[str] = []
    for item in items:
        if not isinstance(item, dict):
            blocks.append(f"- {item}")
            continue
        issue = item.get("issue", "Unnamed issue")
        check = item.get("check", "No check supplied.")
        workaround = item.get("workaround", "No workaround supplied.")
        blocks.append(f"- {issue}\n  Check: {check}\n  Workaround: {workaround}")
    return "\n".join(blocks)


def default_project_file(project_root: Path | None, *parts: str) -> Path | None:
    if not project_root:
        return None
    path = project_root.joinpath(*parts)
    return path if path.exists() else None


def first_existing(paths: list[Path | None]) -> Path | None:
    for path in paths:
        if path and path.exists():
            return path
    return None


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Build deterministic anti-pattern context for a perfect-slide delegation."
    )
    parser.add_argument("--brand-pack", required=True, type=Path)
    parser.add_argument("--template-metadata", required=True, type=Path)
    parser.add_argument("--slide-id", required=True, help="Slide id such as 03 or slide-03.")
    parser.add_argument("--project-root", type=Path)
    parser.add_argument("--deck-global", type=Path, help="Deck-run global anti-pattern file.")
    parser.add_argument("--project-antipatterns", type=Path, help="Project/build anti-pattern file.")
    parser.add_argument("--slide-antipatterns", type=Path, help="Content-specific slide anti-pattern file.")
    args = parser.parse_args()

    brand_pack = args.brand_pack.resolve()
    template_metadata = args.template_metadata.resolve()
    project_root = args.project_root.resolve() if args.project_root else None
    slide_id = args.slide_id
    slide_slug = slide_id if slide_id.startswith("slide-") else f"slide-{slide_id}"

    metadata = load_json(template_metadata)
    brand_rules = markdown_items(read_text(brand_pack / "rules.md"))
    brand_lessons = markdown_items(read_text(brand_pack / "lessons.md"))

    deck_global_path = args.deck_global or first_existing(
        [
            default_project_file(project_root, "anti-patterns", "global.txt"),
            default_project_file(project_root, "work", "anti-patterns", "global.txt"),
        ]
    )
    project_path = args.project_antipatterns or first_existing(
        [
            default_project_file(project_root, "anti-patterns", "project.txt"),
            default_project_file(project_root, "work", "anti-patterns", "project.txt"),
        ]
    )
    slide_path = args.slide_antipatterns or first_existing(
        [
            default_project_file(project_root, "anti-patterns", f"{slide_slug}.txt"),
            default_project_file(project_root, "anti-patterns", "slides", f"{slide_slug}.txt"),
            default_project_file(project_root, "work", "anti-patterns", f"{slide_slug}.txt"),
            default_project_file(project_root, "work", "anti-patterns", "slides", f"{slide_slug}.txt"),
        ]
    )

    deck_global = markdown_items(read_text(deck_global_path))
    project_antipatterns = markdown_items(read_text(project_path))
    slide_antipatterns = markdown_items(read_text(slide_path))

    template_name = metadata.get("name") or metadata.get("id") or template_metadata.parent.name
    template_id = metadata.get("id") or template_metadata.parent.name
    best_for = metadata.get("best_for") or []
    guidance = metadata.get("generation_guidance", "")

    print("# Perfect Slide Delegation Context")
    print()
    print(f"Slide: {slide_slug}")
    print(f"Brand pack: {brand_pack}")
    print(f"Template metadata: {template_metadata}")
    print(f"Template id: {template_id}")
    print(f"Template name: {template_name}")
    print()
    print("## Brand Rules")
    print(format_list(brand_rules))
    print()
    print("## Brand Lessons")
    print(format_list(brand_lessons))
    print()
    print("## Selected Template Context")
    print(f"- Best for: {', '.join(best_for) if best_for else 'Not supplied.'}")
    print(f"- Generation guidance: {guidance or 'Not supplied.'}")
    print()
    print("## Reusable Template Anti-Patterns")
    print(format_template_antipatterns(metadata.get("template_anti_patterns")))
    print()
    print("## Deck-Run Global Anti-Patterns")
    print(format_list(deck_global, "Use the defaults in $perfect-slide."))
    print()
    print("## Project/Build Anti-Patterns")
    print(format_list(project_antipatterns))
    print()
    print("## Content-Specific Slide Anti-Patterns")
    print(format_list(slide_antipatterns))
    print()
    print("## Worker Instruction")
    print("- Use this block as anti-pattern context for the assigned $perfect-slide run.")
    print("- Check reusable template, deck-run global, project/build, and content-specific slide anti-patterns in every iteration review.")
    print("- If a listed item is not relevant after visual review, say so explicitly in the review log rather than silently ignoring it.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
