#!/usr/bin/env python3
from __future__ import annotations

import argparse
import json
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

TYPESET_FIELDS = {
    "fontFamily",
    "fontWeight",
    "fontSize",
    "lineHeight",
    "appliesTo",
}

CHIP_VARIANTS = {
    "neutral",
    "success",
    "warning",
    "info",
    "error",
    "disabled",
}

CHIP_FIELDS = {
    "label",
    "typographyRole",
    "background",
    "color",
    "borderColor",
    "radius",
    "padding",
    "appliesTo",
}


class PreviewParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.sections: set[str] = set()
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
    brand_json = brand_dir / "brand.json"
    if brand_json.exists():
        try:
            brand_data = json.loads(brand_json.read_text(encoding="utf-8"))
        except json.JSONDecodeError as error:
            failures.append(f"{brand_dir}: invalid brand.json: {error}")
            brand_data = {}
        typography_ref = (
            brand_data.get("style_sources", {}).get("typography")
            or brand_data.get("components", {}).get("typography")
        )
        if typography_ref != "components/typography.json":
            failures.append(f"{brand_dir}: brand.json should reference components/typography.json")
        chips_ref = (
            brand_data.get("style_sources", {}).get("chips")
            or brand_data.get("components", {}).get("chips")
        )
        if chips_ref != "components/chips.json":
            failures.append(f"{brand_dir}: brand.json should reference components/chips.json")
    else:
        failures.append(f"{brand_dir}: missing brand.json")

    typography = brand_dir / "components" / "typography.json"
    if not typography.exists():
        failures.append(f"{brand_dir}: missing components/typography.json source file")
    else:
        try:
            typography_data = json.loads(typography.read_text(encoding="utf-8"))
        except json.JSONDecodeError as error:
            failures.append(f"{brand_dir}: invalid components/typography.json: {error}")
            typography_data = {}
        roles = typography_data.get("roles", {})
        missing_typeset = sorted(TYPESET_STYLES - set(roles))
        if missing_typeset:
            failures.append(f"{brand_dir}: incomplete typography source, missing roles: {', '.join(missing_typeset)}")
        for role in sorted(TYPESET_STYLES & set(roles)):
            role_data = roles.get(role)
            if not isinstance(role_data, dict):
                failures.append(f"{brand_dir}: typography role {role} should be an object")
                continue
            missing_fields = sorted(field for field in TYPESET_FIELDS if not role_data.get(field))
            if missing_fields:
                failures.append(f"{brand_dir}: typography role {role} missing fields: {', '.join(missing_fields)}")

    chips = brand_dir / "components" / "chips.json"
    if not chips.exists():
        failures.append(f"{brand_dir}: missing components/chips.json source file")
    else:
        try:
            chips_data = json.loads(chips.read_text(encoding="utf-8"))
        except json.JSONDecodeError as error:
            failures.append(f"{brand_dir}: invalid components/chips.json: {error}")
            chips_data = {}
        variants = chips_data.get("variants", {})
        missing_chips = sorted(CHIP_VARIANTS - set(variants))
        if missing_chips:
            failures.append(f"{brand_dir}: incomplete chips source, missing variants: {', '.join(missing_chips)}")
        signatures: set[tuple[str, str, str]] = set()
        for variant in sorted(CHIP_VARIANTS & set(variants)):
            variant_data = variants.get(variant)
            if not isinstance(variant_data, dict):
                failures.append(f"{brand_dir}: chip variant {variant} should be an object")
                continue
            missing_fields = sorted(field for field in CHIP_FIELDS if not variant_data.get(field))
            if missing_fields:
                failures.append(f"{brand_dir}: chip variant {variant} missing fields: {', '.join(missing_fields)}")
            typography_role = variant_data.get("typographyRole")
            if typography_role not in TYPESET_STYLES:
                failures.append(f"{brand_dir}: chip variant {variant} uses unknown typographyRole {typography_role!r}")
            signatures.add((
                str(variant_data.get("background", "")),
                str(variant_data.get("color", "")),
                str(variant_data.get("borderColor", "")),
            ))
        if len(signatures) < 4:
            failures.append(f"{brand_dir}: chip variants should have at least four distinct visual treatments")

    missing_core = sorted(CORE_SECTIONS - parser.sections)
    if missing_core:
        failures.append(f"{brand_dir}: missing core preview sections: {', '.join(missing_core)}")

    if not (parser.sections & ARTIFACT_SECTIONS):
        failures.append(f"{brand_dir}: missing at least one artifact preview section: {', '.join(sorted(ARTIFACT_SECTIONS))}")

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
