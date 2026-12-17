#!/usr/bin/env node
/**
 * Measures every brand's display and accent faces and prints the factors that make a headline cover the same area
 * (width × cap height) in every brand as in CombJelly's (type-scale.mjs explains why).
 *
 *   npm run type:factors              print the table
 *   npm run type:factors -- --write   and write type-factors.json
 *
 * ⚠️ Run it with --write whenever a brand is added or changes its display or accent face; the build stops for a
 * brand without factors. It loads the generated CSS and the brand fonts (commercial ones included) in Chromium, so
 * run `node build.mjs` first if the brand is new.
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from "fs";
import { join, dirname, extname } from "path";
import { fileURLToPath } from "url";
import { chromium } from "playwright";
import { FACTORS_FILE } from "../type-scale.mjs";
import { explainMissingFonts, missingCommercialFonts } from "./commercial-fonts.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const write = process.argv.includes("--write");

// Measured without a commercial face, the factors would be its fallback's: stop instead.
const missingFonts = missingCommercialFonts();
if (missingFonts.length) {
  console.error(`${explainMissingFonts(missingFonts, { fallbackHint: false })}\nThe factors can only be measured with every face in place, so this stops.`);
  process.exit(1);
}
const REFERENCE = "combjelly";
// A mixed-case headline, a pangram and a run of capitals, so no one string decides.
const CALIBRATION = ["Work from Home, Anywhere in the World", "The quick brown fox jumps over the lazy dog", "SHIP IT IN 2026"];

const brandKeys = readdirSync(join(root, "tokens/brands"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => f.replace(/\.json$/, ""))
  .sort();

const TYPES = { ".css": "text/css", ".otf": "font/otf", ".ttf": "font/ttf", ".woff2": "font/woff2", ".woff": "font/woff" };
const page = `<!doctype html><html><head>
<link rel="stylesheet" href="/generated/drydock.css"><link rel="stylesheet" href="/src/styles/fonts.css"><link rel="stylesheet" href="/src/styles/fonts-commercial.css">
</head><body></body></html>`;

const browser = await chromium.launch();
const tab = await browser.newPage();
await tab.route("http://drydock.test/**", (route) => {
  const path = decodeURIComponent(new URL(route.request().url()).pathname);
  if (path === "/") return route.fulfill({ contentType: "text/html", body: page });
  const file = join(root, path);
  if (!existsSync(file)) return route.fulfill({ status: 404 });
  return route.fulfill({ contentType: TYPES[extname(file)] ?? "application/octet-stream", body: readFileSync(file) });
});
await tab.goto("http://drydock.test/");

const faces = await tab.evaluate(
  async ({ brandKeys, calibration }) => {
    const out = {};
    for (const brand of brandKeys) {
      out[brand] = {};
      for (const role of ["display", "accent"]) {
        const host = document.createElement("div");
        host.setAttribute("data-brand", brand);
        host.setAttribute("data-theme", "dark");
        document.body.appendChild(host);
        const vars = getComputedStyle(host);
        const family = vars.getPropertyValue(`--dd-font-${role}`).trim();
        const weight = vars.getPropertyValue(role === "accent" ? "--dd-weight-accent" : "--dd-weight-display-regular").trim() || "400";
        const transform = vars.getPropertyValue(`--dd-transform-${role}`).trim() || "none";
        host.remove();
        const font = `${weight} 100px ${family}`;
        await document.fonts.load(font, calibration.join(" "));
        const ctx = document.createElement("canvas").getContext("2d");
        ctx.font = font;
        const cased = (s) => (transform === "uppercase" ? s.toUpperCase() : s);
        const width = calibration.reduce((sum, s) => sum + ctx.measureText(cased(s)).width, 0) / calibration.length;
        out[brand][role] = { family: family.split(",")[0].replace(/["']/g, ""), loaded: document.fonts.check(font), width, cap: ctx.measureText("H").actualBoundingBoxAscent };
      }
    }
    return out;
  },
  { brandKeys, calibration: CALIBRATION },
);
await browser.close();

const ref = faces[REFERENCE];
const result = {};
const rows = [];
for (const brand of brandKeys) {
  result[brand] = {};
  for (const role of ["display", "accent"]) {
    const f = faces[brand][role];
    if (!f.loaded) console.warn(`⚠️  ${brand} ${role}: ${f.family} didn't load, so it measured a fallback face`);
    const factor = Math.round(Math.sqrt((ref[role].width * ref[role].cap) / (f.width * f.cap)) * 100) / 100;
    result[brand][role] = factor;
    rows.push({ brand, role, face: f.family, width: Math.round(f.width), cap: Math.round(f.cap), factor });
  }
}
console.table(rows);

if (write) {
  const data = {
    $about:
      "Display and accent type factors per brand: a step's pixels × the factor, so a headline covers the same area " +
      "(width × cap height) as in CombJelly's faces. Written by scripts/measure-type-factors.mjs; see type-scale.mjs.",
    reference: REFERENCE,
    method: "matched area",
    measured: new Date().toISOString().slice(0, 10),
    brands: result,
  };
  writeFileSync(FACTORS_FILE, JSON.stringify(data, null, 2) + "\n");
  console.log(`→ ${FACTORS_FILE}`);
}
