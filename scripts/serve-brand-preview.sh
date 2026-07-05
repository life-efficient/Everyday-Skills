#!/usr/bin/env sh
set -eu

brand_dir="${1:-brands/plain}"
port="${2:-8765}"
script_dir="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
repo_root="$(CDPATH= cd -- "$script_dir/.." && pwd)"

case "$brand_dir" in
  brands/*) brand_id="${brand_dir#brands/}" ;;
  */brands/*) brand_id="${brand_dir##*/brands/}" ;;
  *) brand_id="$brand_dir" ;;
esac
brand_id="${brand_id%%/*}"

if [ ! -d "$repo_root/brands/$brand_id" ]; then
  echo "Brand directory not found: brands/$brand_id" >&2
  exit 1
fi

if [ ! -f "$repo_root/brands/$brand_id/preview/index.html" ]; then
  echo "Preview not found: brands/$brand_id/preview/index.html" >&2
  exit 1
fi

mkdir -p "$repo_root/preview"

python3 - "$repo_root" "$brand_id" <<'PY'
from pathlib import Path
import json
import sys

root = Path(sys.argv[1])
default = sys.argv[2]
items = []
for brand in sorted((root / "brands").iterdir()):
    if not brand.is_dir():
        continue
    if not (brand / "preview" / "index.html").exists():
        continue
    brand_json = brand / "brand.json"
    name = brand.name
    if brand_json.exists():
        try:
            data = json.loads(brand_json.read_text(encoding="utf-8"))
            name = data.get("name") or name
        except Exception:
            pass
    items.append({
        "id": brand.name,
        "name": name,
        "path": f"/brands/{brand.name}/preview/"
    })

if not any(item["id"] == default for item in items):
    default = items[0]["id"] if items else ""

payload = (
    "window.BRAND_PREVIEW_BRANDS = "
    + json.dumps(items, ensure_ascii=False, indent=2)
    + ";\nwindow.BRAND_PREVIEW_DEFAULT = "
    + json.dumps(default, ensure_ascii=False)
    + ";\n"
)
(root / "preview" / "brands.js").write_text(payload, encoding="utf-8")
PY

echo "Serving brand previews at http://127.0.0.1:$port/preview/"
echo "Default brand: $brand_id"
python3 -m http.server "$port" --bind 127.0.0.1 --directory "$repo_root"
