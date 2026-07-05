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

python3 "$script_dir/brand_preview_server.py" \
  --root "$repo_root" \
  --brand "$brand_id" \
  --port "$port"
