#!/usr/bin/env python3
from __future__ import annotations

import argparse
import pathlib
import re
import sys
from html.parser import HTMLParser


CORE_SECTIONS = {
    "colors",
    "typeset",
    "lists",
    "cards",
    "chips",
    "toggles",
    "buttons",
    "forms",
    "labels",
    "selects",
    "icon-buttons",
    "segmented-controls",
    "data-rows",
    "modals",
    "media-cards",
}

ARTIFACT_SECTIONS = {
    "report-blocks",
    "deck-templates",
    "video-overlays",
}

TYPESET_STYLES = {
    "display",
    "h1",
    "h2",
    "h3",
    "lead",
    "body",
    "caption",
    "meta",
    "small",
    "link",
}


class PreviewParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.sections: set[str] = set()
        self.typeset_styles: set[str] = set()
        self.controls: dict[str, int] = {
            "button": 0,
            "input": 0,
            "textarea": 0,
            "select": 0,
        }
        self.aria_labels = 0
        self.data_state = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = {name: value or "" for name, value in attrs}
        section = attr_map.get("data-brand-section")
        if section:
            self.sections.add(section)
        typeset_style = attr_map.get("data-type-style")
        if typeset_style:
            self.typeset_styles.add(typeset_style)
        if tag in self.controls:
            self.controls[tag] += 1
        if attr_map.get("aria-label"):
            self.aria_labels += 1
        if attr_map.get("aria-pressed") or attr_map.get("role") in {"switch", "dialog"}:
            self.data_state += 1


def fail(message: str) -> None:
    print(f"FAIL: {message}", file=sys.stderr)
    raise SystemExit(1)


def check_brand_preview(brand_dir: pathlib.Path) -> list[str]:
    preview = brand_dir / "preview" / "index.html"
    if not preview.exists():
        return [f"{brand_dir}: missing preview/index.html"]

    text = preview.read_text(encoding="utf-8")
    parser = PreviewParser()
    parser.feed(text)

    failures: list[str] = []
    missing_core = sorted(CORE_SECTIONS - parser.sections)
    if missing_core:
        failures.append(f"{brand_dir}: missing core preview sections: {', '.join(missing_core)}")

    if not (parser.sections & ARTIFACT_SECTIONS):
        failures.append(f"{brand_dir}: missing at least one artifact preview section: {', '.join(sorted(ARTIFACT_SECTIONS))}")

    missing_typeset = sorted(TYPESET_STYLES - parser.typeset_styles)
    if missing_typeset:
        failures.append(f"{brand_dir}: incomplete typeset preview, missing: {', '.join(missing_typeset)}")

    if parser.controls["button"] < 4:
        failures.append(f"{brand_dir}: preview should include multiple button states")
    if parser.controls["input"] < 2:
        failures.append(f"{brand_dir}: preview should include input controls")
    if parser.controls["textarea"] < 1:
        failures.append(f"{brand_dir}: preview should include a textarea")
    if parser.controls["select"] < 1:
        failures.append(f"{brand_dir}: preview should include a select/dropdown")
    if parser.aria_labels < 1:
        failures.append(f"{brand_dir}: preview should include at least one accessible icon-only control")
    if parser.data_state < 2:
        failures.append(f"{brand_dir}: preview should expose state for toggles or dialogs")

    required_terms = [
        "disabled",
        "destructive",
        "outline",
        "secondary",
        "hover",
        "focus",
    ]
    for term in required_terms:
        if not re.search(rf"\b{re.escape(term)}\b", text, re.IGNORECASE):
            failures.append(f"{brand_dir}: missing documented or rendered {term} state")

    return failures


def main() -> int:
    parser = argparse.ArgumentParser(description="Check brand preview styleguide coverage.")
    parser.add_argument("brand_dirs", nargs="+", help="Brand directories to check, e.g. brands/plain")
    args = parser.parse_args()

    failures: list[str] = []
    for raw_dir in args.brand_dirs:
        failures.extend(check_brand_preview(pathlib.Path(raw_dir)))

    if failures:
        for item in failures:
            print(f"FAIL: {item}", file=sys.stderr)
        return 1

    print(f"checked {len(args.brand_dirs)} brand preview(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
