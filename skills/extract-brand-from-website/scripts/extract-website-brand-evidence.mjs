#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

function parseArgs(argv) {
  const args = { urls: [], out: "" };
  for (let index = 0; index < argv.length; index += 1) {
    const item = argv[index];
    if (item === "--url") args.urls.push(argv[++index]);
    else if (item === "--out") args.out = argv[++index];
    else if (item === "--help" || item === "-h") args.help = true;
    else throw new Error(`Unknown argument: ${item}`);
  }
  return args;
}

function usage() {
  return [
    "Usage:",
    "  node skills/extract-brand-from-website/scripts/extract-website-brand-evidence.mjs --out <dir> --url <url> [--url <url>...]",
    "",
    "Requires Playwright in the current Node resolution path.",
  ].join("\n");
}

function slugFor(url, index) {
  const parsed = new URL(url);
  const slug = `${parsed.hostname}${parsed.pathname}`
    .replace(/^www\./, "")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  return `${String(index + 1).padStart(2, "0")}-${slug || "page"}`;
}

async function loadPlaywright() {
  try {
    return await import("playwright");
  } catch (error) {
    throw new Error(
      "Playwright is not installed. Install it in the current repo with `npm install -D playwright` or run from a temporary npm workspace before using this helper."
    );
  }
}

const args = parseArgs(process.argv.slice(2));
if (args.help || !args.out || args.urls.length === 0) {
  console.log(usage());
  process.exit(args.help ? 0 : 1);
}

await fs.mkdir(args.out, { recursive: true });
const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ headless: true });
const evidence = {
  captured_at: new Date().toISOString(),
  urls: args.urls,
  pages: [],
};

const selectors = [
  "body",
  "header",
  "nav",
  "main",
  "footer",
  "h1",
  "h2",
  "h3",
  "p",
  "a",
  "button",
  "label",
  "input",
  "textarea",
  "select",
  "[class*='chip' i]",
  "[class*='badge' i]",
  "[class*='card' i]",
  "[class*='pill' i]",
  "[class*='row' i]",
  "[class*='stat' i]",
  "[class*='callout' i]",
  "[class*='media' i]",
];

for (const [index, url] of args.urls.entries()) {
  const slug = slugFor(url, index);
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.waitForTimeout(800);
  const screenshot = `${slug}-desktop.png`;
  await page.screenshot({ path: path.join(args.out, screenshot), fullPage: true });

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 900 },
    isMobile: true,
    deviceScaleFactor: 2,
  });
  await mobile.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await mobile.evaluate(() => document.fonts && document.fonts.ready);
  await mobile.waitForTimeout(800);
  const mobileScreenshot = `${slug}-mobile.png`;
  await mobile.screenshot({ path: path.join(args.out, mobileScreenshot), fullPage: true });
  await mobile.close();

  const data = await page.evaluate((selectorsToSample) => {
    const samples = [];
    const seen = new Set();
    for (const selector of selectorsToSample) {
      const nodes = Array.from(document.querySelectorAll(selector)).slice(0, 12);
      for (const node of nodes) {
        if (seen.has(node)) continue;
        seen.add(node);
        const style = getComputedStyle(node);
        const rect = node.getBoundingClientRect();
        const text = (node.textContent || "").trim().replace(/\s+/g, " ").slice(0, 120);
        if (!text && !["BODY", "HEADER", "NAV", "MAIN", "FOOTER"].includes(node.tagName)) continue;
        samples.push({
          selector,
          tag: node.tagName.toLowerCase(),
          className: String(node.className || "").slice(0, 220),
          text,
          rect: {
            x: Math.round(rect.x),
            y: Math.round(rect.y),
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          },
          fontFamily: style.fontFamily,
          fontSize: style.fontSize,
          fontWeight: style.fontWeight,
          lineHeight: style.lineHeight,
          letterSpacing: style.letterSpacing,
          color: style.color,
          backgroundColor: style.backgroundColor,
          borderColor: style.borderTopColor,
          borderRadius: style.borderRadius,
          boxShadow: style.boxShadow,
          opacity: style.opacity,
        });
      }
    }

    const colorCounts = new Map();
    for (const node of document.querySelectorAll("body *")) {
      const style = getComputedStyle(node);
      for (const prop of ["color", "backgroundColor", "borderTopColor", "borderRightColor", "borderBottomColor", "borderLeftColor"]) {
        const value = style[prop];
        if (!value || value === "transparent" || value === "rgba(0, 0, 0, 0)") continue;
        colorCounts.set(value, (colorCounts.get(value) || 0) + 1);
      }
    }

    const imageUrls = Array.from(document.images)
      .map((image) => image.currentSrc || image.src)
      .filter(Boolean);

    return {
      title: document.title,
      fonts: Array.from(document.fonts || []).map((font) => ({
        family: font.family,
        status: font.status,
        weight: font.weight,
        style: font.style,
      })),
      samples,
      topColors: Array.from(colorCounts.entries())
        .sort((left, right) => right[1] - left[1])
        .slice(0, 40)
        .map(([color, count]) => ({ color, count })),
      imageUrls: Array.from(new Set(imageUrls)).slice(0, 80),
      meta: Array.from(document.querySelectorAll("meta"))
        .map((node) => ({
          name: node.getAttribute("name"),
          property: node.getAttribute("property"),
          content: node.getAttribute("content"),
        }))
        .filter((item) => item.content),
    };
  }, selectors);

  evidence.pages.push({
    url,
    screenshot,
    mobileScreenshot,
    ...data,
  });
  await page.close();
}

await browser.close();
await fs.writeFile(path.join(args.out, "computed-styles.json"), JSON.stringify(evidence, null, 2) + "\n");
console.log(`Wrote website brand evidence to ${args.out}`);
