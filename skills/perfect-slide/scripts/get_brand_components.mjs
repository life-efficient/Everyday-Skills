#!/usr/bin/env node
import { createServer } from "node:http";
import { readdir, readFile, stat, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i += 1) {
    const item = argv[i];
    if (!item.startsWith("--")) continue;
    const key = item.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) args[key] = true;
    else {
      args[key] = next;
      i += 1;
    }
  }
  return args;
}

async function readJson(file, fallback = {}) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    return fallback;
  }
}

async function readText(file) {
  try {
    return (await readFile(file, "utf8")).trim();
  } catch {
    return "";
  }
}

function detectRepoRoot(brandPack) {
  const parts = path.resolve(brandPack).split(path.sep);
  const index = parts.lastIndexOf("brands");
  if (index > 0) return parts.slice(0, index).join(path.sep) || path.sep;
  return process.cwd();
}

function brandIdFromPath(brandPack) {
  return path.basename(path.resolve(brandPack));
}

function absPath(base, value) {
  if (!value) return "";
  if (/^(https?:)?\/\//.test(value)) return value;
  if (path.isAbsolute(value)) return value;
  return path.resolve(base, value);
}

function summarizeTypography(typography) {
  const roles = typography.roles || {};
  return Object.entries(roles).map(([role, item]) => ({
    role,
    fontFamily: item.fontFamily || "",
    fontWeight: item.fontWeight || "",
    fontSize: item.fontSize || "",
    lineHeight: item.lineHeight || "",
    letterSpacing: item.letterSpacing || "",
    color: item.color || "",
    appliesTo: item.appliesTo || "",
  }));
}

function summarizeCards(styleguide) {
  return (styleguide.cards || []).map((item, index) => ({
    index: index + 1,
    title: item.title || "",
    body: item.body || "",
    stat: item.stat || "",
    className: item.className || "",
  }));
}

async function importPlaywright() {
  const normalize = (mod) => {
    if (mod?.chromium) return mod;
    if (mod?.default?.chromium) return mod.default;
    if (mod?.["module.exports"]?.chromium) return mod["module.exports"];
    return null;
  };
  const candidates = [
    process.env.NODE_PATH,
    "/Users/hq/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules",
  ].filter(Boolean);
  for (const root of candidates) {
    try {
      const mod = await import(pathToFileURL(path.join(root, "playwright/index.js")).href);
      const normalized = normalize(mod);
      if (normalized) return normalized;
    } catch {
      // Try the next candidate.
    }
    try {
      const pnpm = path.join(root, ".pnpm");
      const entries = await readdir(pnpm);
      const match = entries.find((entry) => entry.startsWith("playwright@"));
      if (match) {
        const mod = await import(pathToFileURL(path.join(pnpm, match, "node_modules/playwright/index.js")).href);
        const normalized = normalize(mod);
        if (normalized) return normalized;
      }
    } catch {
      // Try the next candidate.
    }
  }
  try {
    return normalize(await import("playwright"));
  } catch {
    return null;
  }
}

function contentType(filePath) {
  if (filePath.endsWith(".html")) return "text/html; charset=utf-8";
  if (filePath.endsWith(".js")) return "application/javascript; charset=utf-8";
  if (filePath.endsWith(".css")) return "text/css; charset=utf-8";
  if (filePath.endsWith(".json")) return "application/json; charset=utf-8";
  if (filePath.endsWith(".svg")) return "image/svg+xml";
  if (filePath.endsWith(".png")) return "image/png";
  if (filePath.endsWith(".jpg") || filePath.endsWith(".jpeg")) return "image/jpeg";
  return "application/octet-stream";
}

async function serveRepo(root, brandId) {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url || "/", "http://127.0.0.1");
      let filePath;
      const parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
      if (parts[0] === brandId) {
        if (parts.length === 1) {
          filePath = path.join(root, "brands", brandId, "preview", "index.html");
        } else if (parts.length === 2 && parts[1] === "theme.css") {
          filePath = path.join(root, "brands", brandId, "preview", "theme.css");
        } else {
          filePath = path.join(root, "brands", brandId, ...parts.slice(1));
        }
      } else {
        filePath = path.join(root, ...parts);
      }
      const resolved = path.resolve(filePath);
      if (!resolved.startsWith(path.resolve(root))) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }
      const info = await stat(resolved);
      const finalPath = info.isDirectory() ? path.join(resolved, "index.html") : resolved;
      let body = await readFile(finalPath);
      if (finalPath.endsWith(".html") && parts[0] === brandId) {
        let text = body.toString("utf8");
        text = text.replace('href="../components/', 'href="components/');
        text = text.replace('src="../components/', 'src="components/');
        text = text.replace('data-brand-root=".."', 'data-brand-root="."');
        body = Buffer.from(text, "utf8");
      }
      res.writeHead(200, { "Content-Type": contentType(finalPath), "Cache-Control": "no-store" });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  return { server, url: `http://127.0.0.1:${port}/${brandId}/` };
}

async function screenshotSections({ repoRoot, brandId, outDir, sections }) {
  const playwright = await importPlaywright();
  if (!playwright?.chromium) {
    return { ok: false, reason: "Playwright is not available in this runtime.", shots: [] };
  }
  const { server, url } = await serveRepo(repoRoot, brandId);
  const browser = await playwright.chromium.launch({ headless: true });
  const shots = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1 });
    await page.goto(url, { waitUntil: "networkidle" });
    for (const section of sections) {
      const locator = page.locator(`[data-brand-section="${section}"]`).first();
      if (await locator.count()) {
        const target = path.join(outDir, `${section}.png`);
        await locator.screenshot({ path: target });
        shots.push({ section, path: target });
      }
    }
    return { ok: true, reason: "", shots };
  } finally {
    await browser.close();
    server.close();
  }
}

function markdownSummary({ brandPack, brand, typographySummary, cards, primitivesText, screenshotResult }) {
  const lines = [];
  lines.push("# Brand Component Context");
  lines.push("");
  lines.push(`Brand pack: ${brandPack}`);
  lines.push(`Brand: ${brand.name || brand.id || path.basename(brandPack)}`);
  lines.push("");
  lines.push("## Typography Roles");
  for (const item of typographySummary) {
    lines.push(`- ${item.role}: ${item.fontFamily}; weight ${item.fontWeight}; size ${item.fontSize}; line-height ${item.lineHeight}; color ${item.color}; ${item.appliesTo}`);
  }
  lines.push("");
  lines.push("## Card Preview Data");
  if (!cards.length) lines.push("- No card examples registered in preview/styleguide-data.json.");
  for (const card of cards) {
    lines.push(`- Card ${card.index}: class=${card.className || "default"}; title=${card.title || card.stat || "untitled"}; body=${card.body || "none"}`);
  }
  lines.push("");
  lines.push("## Primitive Guidance");
  lines.push(primitivesText || "No components/primitives.md guidance found.");
  lines.push("");
  lines.push("## Component Screenshots");
  if (screenshotResult.ok && screenshotResult.shots.length) {
    for (const shot of screenshotResult.shots) lines.push(`- ${shot.section}: ${shot.path}`);
  } else {
    lines.push(`- Screenshot capture unavailable: ${screenshotResult.reason || "No sections captured."}`);
  }
  lines.push("");
  lines.push("## Worker Use");
  lines.push("- Before inventing cards, panels, labels, or type hierarchy, inspect the card and typeset screenshots when available.");
  lines.push("- Match card shape language from the brand preview: fills, borders, radii, dividers, icon/accent placement, spacing, and density.");
  lines.push("- Use the typography roles above for hierarchy; do not rely only on font family or color matching.");
  return `${lines.join("\n")}\n`;
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args["brand-pack"]) {
    console.error("Usage: get_brand_components.mjs --brand-pack /path/to/brand --out-dir /tmp/out [--sections cards,typeset]");
    process.exit(2);
  }
  const brandPack = path.resolve(args["brand-pack"]);
  const repoRoot = path.resolve(args["repo-root"] || detectRepoRoot(brandPack));
  const brandId = args["brand-id"] || brandIdFromPath(brandPack);
  const outDir = path.resolve(args["out-dir"] || path.join(brandPack, "preview", "component-captures"));
  const sections = String(args.sections || "typeset,cards,data-rows,lists,chips")
    .split(",").map((item) => item.trim()).filter(Boolean);

  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, ".keep"), "");

  const brand = await readJson(path.join(brandPack, "brand.json"));
  const typography = await readJson(path.join(brandPack, "components", "typography.json"));
  const styleguide = await readJson(path.join(brandPack, "preview", "styleguide-data.json"));
  const primitivesText = await readText(path.join(brandPack, "components", "primitives.md"));
  const typographySummary = summarizeTypography(typography);
  const cards = summarizeCards(styleguide);
  const screenshotResult = await screenshotSections({ repoRoot, brandId, outDir, sections });
  const summary = markdownSummary({ brandPack, brand, typographySummary, cards, primitivesText, screenshotResult });
  const summaryPath = path.join(outDir, "brand-component-context.md");
  await writeFile(summaryPath, summary, "utf8");
  console.log(summary);
  console.log(`Context file: ${summaryPath}`);
}

main().catch((error) => {
  console.error(error?.stack || error);
  process.exit(1);
});
