#!/usr/bin/env node
/**
 * Renames an app's text-style classes onto the type ladder (docs/type-scale-migration.md), keeping every
 * size's pixels: `body-xl` (16) → `body-md`, `header-sm` (16) → `header-md`, `label-lg` (24) → `label-2xl`.
 *
 *   node scripts/type-scale-migration.mjs <files or folders…> [--brand combjelly] [--write]
 *
 * Display and accent take the brand's factor now, so their new name depends on the brand the app shows them in:
 * `--brand` picks the step whose factored size is closest to what that brand rendered before (default
 * combjelly, the reference, where the pixels match exactly). Without --write it prints what it would change.
 *
 * ⚠️ Run it ONCE per app. Old and new names overlap (`body-xl` was 16 and is now 20), so a second run would
 * move every size again.
 */
import { execFileSync } from "child_process";
import { readFileSync, writeFileSync, statSync, readdirSync } from "fs";
import { dirname, join, extname } from "path";
import { fileURLToPath } from "url";
import { loadTokens, createResolver } from "../drydock-tokens.mjs";
import { FAMILIES, loadFactors, ladderPixels } from "../type-scale.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const write = args.includes("--write");
const brand = args.includes("--brand") ? args[args.indexOf("--brand") + 1] : "combjelly";
const targets = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--brand");
if (!targets.length) {
  console.error("usage: node scripts/type-scale-migration.mjs <files or folders…> [--brand combjelly] [--write]");
  process.exit(1);
}

const R = createResolver(loadTokens(join(root, "tokens")));
const factors = loadFactors();
if (!factors[brand]) throw new Error(`no type factors for brand "${brand}"`);
const ladder = ladderPixels(R, "desktop");

// The pre-ladder styles: each old class → the font-size token it read, from utilities.css in v0.4.1, the last
// release before the ladder.
const OLD_REF = "v0.4.1";
const oldCss = execFileSync("git", ["show", `${OLD_REF}:src/styles/utilities.css`], { cwd: root, encoding: "utf8" });
const brandSizes = { ...R.breakpointScale("desktop", "font-size"), ...R.brandScale(brand, "font-size") };
const px = (token) => {
  const v = brandSizes[token];
  return typeof v === "object" ? v.value : v;
};
const oldSize = {}; // "header-sm" → 16 (in this brand)
for (const [, name, body] of oldCss.matchAll(/@utility ([a-z0-9-]+) \{([\s\S]*?)\}/g)) {
  const m = body.match(/font-size:\s*var\(--dd-text-([a-z0-9-]+)\)/);
  if (!m) continue;
  const [family, size] = name.split("-");
  if (!FAMILIES[family]) continue;
  oldSize[`${family}-${size}`] ??= px(m[1]);
}

/** The new step for an old family-size, in this brand. */
function newStep(family, size) {
  const pixels = oldSize[`${family}-${size}`];
  if (pixels === undefined) return null;
  const f = FAMILIES[family];
  const factor = f.factor ? factors[brand][family] : 1;
  let best = null;
  for (const step of f.steps) {
    const d = Math.abs(ladder[step] * factor - pixels);
    if (!best || d < best.d) best = { step, d };
  }
  if (!f.factor && best.d !== 0) throw new Error(`${family}-${size} (${pixels}px) has no exact step`);
  return best.step;
}

const OLD = /(?<![\w-])(display|header|body|accent|label)-(4xl|3xl|2xl|xl|lg|md|sm|xs|2xs)(-(?:light|medium|semibold|bold|extrabold))?(?![\w-])/g;
const EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".md", ".mdx", ".html", ".json"]);

// utilities.css is generated on the ladder already: renaming it would move its new names as if they were old ones.
const files = [];
const walk = (p) => {
  const st = statSync(p);
  if (st.isDirectory()) {
    for (const f of readdirSync(p)) if (!["node_modules", "dist", ".git", "generated", "storybook-static"].includes(f)) walk(join(p, f));
  } else if (EXT.has(extname(p)) && !p.endsWith(join("src", "styles", "utilities.css"))) files.push(p);
};
targets.forEach(walk);

const counts = {};
let changedFiles = 0;
for (const file of files) {
  const src = readFileSync(file, "utf8");
  const next = src.replace(OLD, (all, family, size, weight = "") => {
    const step = newStep(family, size);
    if (!step) return all;
    const to = `${family}-${step}${weight}`;
    counts[`${family}-${size}${weight} → ${to}`] = (counts[`${family}-${size}${weight} → ${to}`] ?? 0) + 1;
    return to;
  });
  if (next !== src) {
    changedFiles++;
    if (write) writeFileSync(file, next);
  }
}
for (const [k, n] of Object.entries(counts).sort()) console.log(`${String(n).padStart(4)}  ${k}`);
console.log(`${changedFiles} file${changedFiles === 1 ? "" : "s"} ${write ? "changed" : "would change"} (brand ${brand}${write ? "" : "; --write to apply"})`);
