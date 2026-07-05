#!/usr/bin/env python3
from __future__ import annotations

import argparse
import json
import mimetypes
import os
import time
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from socketserver import ThreadingMixIn
from urllib.parse import unquote, urlparse


RELOAD_CLIENT = """
<script>
(() => {
  if (!("EventSource" in window) || window.__brandPreviewReload) return;
  window.__brandPreviewReload = true;
  const events = new EventSource("/__brand_preview_events");
  events.addEventListener("reload", () => window.location.reload());
})();
</script>
"""


def discover_brands(root: Path, default: str) -> tuple[list[dict[str, str]], str]:
    items: list[dict[str, str]] = []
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
            "path": f"/{brand.name}/",
        })

    if not any(item["id"] == default for item in items):
        default = items[0]["id"] if items else ""
    return items, default


def write_brand_list(root: Path, default: str) -> None:
    items, resolved_default = discover_brands(root, default)
    payload = (
        "window.BRAND_PREVIEW_BRANDS = "
        + json.dumps(items, ensure_ascii=False, indent=2)
        + ";\nwindow.BRAND_PREVIEW_DEFAULT = "
        + json.dumps(resolved_default, ensure_ascii=False)
        + ";\n"
    )
    target = root / "preview" / "brands.js"
    target.parent.mkdir(parents=True, exist_ok=True)
    if not target.exists() or target.read_text(encoding="utf-8") != payload:
        target.write_text(payload, encoding="utf-8")


def iter_watched_files(root: Path):
    for base in (root / "preview", root / "brands"):
        if not base.exists():
            continue
        for current_root, dirs, files in os.walk(base):
            dirs[:] = [item for item in dirs if item not in {".git", "__pycache__"}]
            for filename in files:
                path = Path(current_root) / filename
                if path == root / "preview" / "brands.js":
                    continue
                yield path


def snapshot_version(root: Path) -> str:
    latest_mtime = 0
    latest_size = 0
    count = 0
    for path in iter_watched_files(root):
        try:
            stat = path.stat()
        except OSError:
            continue
        latest_mtime = max(latest_mtime, stat.st_mtime_ns)
        latest_size = max(latest_size, stat.st_size)
        count += 1
    return f"{latest_mtime}:{latest_size}:{count}"


class BrandPreviewServer(ThreadingHTTPServer):
    daemon_threads = True

    def __init__(self, server_address, handler_class, root: Path, default_brand: str):
        super().__init__(server_address, handler_class)
        self.root = root
        self.default_brand = default_brand
        self.version = snapshot_version(root)

    def refresh(self) -> str:
        write_brand_list(self.root, self.default_brand)
        self.version = snapshot_version(self.root)
        return self.version


class BrandPreviewHandler(SimpleHTTPRequestHandler):
    server: BrandPreviewServer

    def __init__(self, *args, **kwargs):
        server = args[2]
        super().__init__(*args, directory=str(server.root), **kwargs)

    def log_message(self, format: str, *args) -> None:
        print(f"{self.address_string()} - {format % args}")

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/__brand_preview_events":
            self.handle_events()
            return
        if parsed.path == "/__brand_preview_version":
            self.handle_version()
            return
        if parsed.path == "/brands" or parsed.path.startswith("/brands/"):
            self.send_error(HTTPStatus.NOT_FOUND, "Use /<brand-id>/ for brand previews")
            return
        super().do_GET()

    def handle_version(self) -> None:
        payload = json.dumps({"version": self.server.refresh()}).encode("utf-8")
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def handle_events(self) -> None:
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Connection", "keep-alive")
        self.end_headers()
        current = self.server.refresh()
        self.wfile.write(f"event: hello\ndata: {current}\n\n".encode("utf-8"))
        self.wfile.flush()
        try:
            while True:
                time.sleep(1)
                updated = self.server.refresh()
                if updated != current:
                    current = updated
                    self.wfile.write(f"event: reload\ndata: {current}\n\n".encode("utf-8"))
                    self.wfile.flush()
        except (BrokenPipeError, ConnectionResetError):
            return

    def send_head(self):
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            for index in ("index.html", "index.htm"):
                index_path = os.path.join(path, index)
                if os.path.exists(index_path):
                    path = index_path
                    break
            else:
                return self.list_directory(path)

        content_type = self.guess_type(path)
        try:
            file = open(path, "rb")
        except OSError:
            self.send_error(HTTPStatus.NOT_FOUND, "File not found")
            return None

        with file:
            content = file.read()

        if content_type.startswith("text/html"):
            text = content.decode("utf-8", errors="replace")
            parsed = urlparse(self.path)
            words = [word for word in os.path.normpath(unquote(parsed.path)).split("/") if word]
            if len(words) == 1 and (self.server.root / "brands" / words[0] / "preview").is_dir():
                text = text.replace('href="../components/', 'href="components/')
                text = text.replace('src="../components/', 'src="components/')
                text = text.replace('data-brand-root=".."', 'data-brand-root="."')
            if "__brandPreviewReload" not in text:
                if "</body>" in text:
                    text = text.replace("</body>", RELOAD_CLIENT + "\n</body>")
                else:
                    text += RELOAD_CLIENT
            content = text.encode("utf-8")

        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        from io import BytesIO
        return BytesIO(content)

    def translate_path(self, path: str) -> str:
        parsed_path = urlparse(path).path
        parsed_path = unquote(parsed_path)
        parsed_path = os.path.normpath(parsed_path)
        words = [word for word in parsed_path.split("/") if word]
        if words:
            brand_dir = self.server.root / "brands" / words[0]
            if (brand_dir / "preview").is_dir():
                if len(words) == 1:
                    return str(brand_dir / "preview")
                resolved = brand_dir
                for word in words[1:]:
                    if word in {os.curdir, os.pardir}:
                        continue
                    resolved = resolved / word
                return str(resolved)
        resolved = self.server.root
        for word in words:
            if word in {os.curdir, os.pardir}:
                continue
            resolved = resolved / word
        return str(resolved)


def main() -> int:
    parser = argparse.ArgumentParser(description="Serve brand previews with hot reload.")
    parser.add_argument("--root", required=True, type=Path)
    parser.add_argument("--brand", required=True)
    parser.add_argument("--port", required=True, type=int)
    parser.add_argument("--host", default="127.0.0.1")
    args = parser.parse_args()

    mimetypes.add_type("application/javascript", ".js")
    root = args.root.resolve()
    write_brand_list(root, args.brand)
    server = BrandPreviewServer((args.host, args.port), BrandPreviewHandler, root, args.brand)
    print(f"Serving brand previews at http://{args.host}:{args.port}/{args.brand}/")
    print(f"Default brand: {args.brand}")
    print("Hot reload: enabled")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
