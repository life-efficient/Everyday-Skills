#!/usr/bin/env sh
set -eu

brand_dir="${1:-brands/plain}"
port="${2:-8765}"

if [ ! -d "$brand_dir" ]; then
  echo "Brand directory not found: $brand_dir" >&2
  exit 1
fi

if [ ! -f "$brand_dir/preview/index.html" ]; then
  echo "Preview not found: $brand_dir/preview/index.html" >&2
  exit 1
fi

echo "Serving $brand_dir at http://127.0.0.1:$port/preview/"
python3 -m http.server "$port" --bind 127.0.0.1 --directory "$brand_dir"
