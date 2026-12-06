#!/usr/bin/env node
/**
 * Browser and home-screen icons from the Formations roundel
 * (public/brand/antony-addy-formations-roundel.png).
 *
 *   favicon-16x16.png, favicon-32x32.png, favicon.ico (16/32/48)
 *       transparent, the roundel as large as fits: the browser tab.
 *   apple-touch-icon.png (180), icon-192.png, icon-512.png
 *       on the site's cream, with room around the roundel: iOS rounds the
 *       corners itself, and Android may crop to a circle ("maskable"), which
 *       keeps only the central 80 %.
 *
 * Rendered with Playwright, like the share cards. Usage:
 *   node scripts/generate-icons.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = resolve(ROOT, "public");
const SOURCE = readFileSync(resolve(PUBLIC, "brand/antony-addy-formations-roundel.png")).toString("base64");
const CREAM = "#faf8f4";

const ICONS = [
  // [file, size, background, roundel height as a share of the icon]
  ["favicon-16x16.png", 16, null, 1],
  ["favicon-32x32.png", 32, null, 1],
  ["favicon-48.tmp.png", 48, null, 1],
  ["apple-touch-icon.png", 180, CREAM, 0.8],
  ["icon-192.png", 192, CREAM, 0.72],
  ["icon-512.png", 512, CREAM, 0.72],
];

const browser = await chromium.launch();
const page = await browser.newPage();
const pngs = {};
for (const [file, size, bg, share] of ICONS) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<!doctype html><html><body style="margin:0;width:${size}px;height:${size}px;display:grid;place-items:center;background:${bg ?? "transparent"}">
    <img src="data:image/png;base64,${SOURCE}" style="height:${size * share}px;width:auto;max-width:${size}px;object-fit:contain;image-rendering:auto">
  </body></html>`);
  await page.waitForFunction(() => document.images[0].complete);
  pngs[file] = await page.screenshot({ omitBackground: !bg, type: "png" });
  if (!file.endsWith(".tmp.png")) writeFileSync(resolve(PUBLIC, file), pngs[file]);
  console.log(`✓ ${file}`);
}
await browser.close();

// favicon.ico holding PNG images (supported by every current browser).
const entries = [["favicon-16x16.png", 16], ["favicon-32x32.png", 32], ["favicon-48.tmp.png", 48]];
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(entries.length, 4);
let offset = 6 + 16 * entries.length;
const dir = [];
for (const [file, size] of entries) {
  const e = Buffer.alloc(16);
  e.writeUInt8(size, 0); e.writeUInt8(size, 1); e.writeUInt8(0, 2); e.writeUInt8(0, 3);
  e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6);
  e.writeUInt32LE(pngs[file].length, 8); e.writeUInt32LE(offset, 12);
  offset += pngs[file].length;
  dir.push(e);
}
writeFileSync(resolve(PUBLIC, "favicon.ico"), Buffer.concat([header, ...dir, ...entries.map(([f]) => pngs[f])]));
console.log("✓ favicon.ico (16, 32, 48)");
