#!/usr/bin/env node

/**
 * Drydock Token Normalizer
 *
 * Transforms Figma's native variable export (DTCG `*.tokens.json`, one file per
 * collection mode) into the clean token files in ./tokens that build.mjs and
 * generate-drydock-swift.mjs consume.
 *
 * Usage:
 *   node normalize.mjs [--input ./figma-export] [--output ./tokens]
 *
 * The input directory is scanned RECURSIVELY and files are classified by their
 * content (not their filename), so you can drop Figma's per-collection zip
 * folders straight into figma-export/. Collections recognised:
 *
 *   NautyPrimColors   (mode "All Primitive Colors")   → primitives/colors.json
 *   NautyPrimNumbers  (mode "All Primitive Numbers")  → primitives/numbers.json
 *   Brand             (one mode per brand)            → brands/<brand>.json
 *   Breakpoint        (Desktop / Mobile)              → breakpoints/<bp>.json
 *   Density           (Tight / Normal / Loose)        → density/<mode>.json
 *   Theme             (Light / Dark)                  → themes/<theme>.json
 *
 * Output files that no longer correspond to an exported mode (e.g. a deleted
 * brand) are removed, so tokens/ always mirrors the export exactly.
 *
 * It stops (exit 1) without touching tokens/ when two files hold the same
 * collection mode (e.g. a fresh Brand/ folder beside stale flat files: remove
 * the stale one), or when a collection is missing from the export entirely.
 *
 * Figma "composed colors" (color alias × opacity alias) are preserved as
 * `{ composed: { color: Ref, opacity: OpacityRef } }` and resolved per brand at
 * build time — never baked to the single brand Figma happened to resolve
 * against at export time. See drydock-tokens.mjs for the token shapes.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync, unlinkSync } from "fs";
import { join, resolve, basename, relative } from "path";

// ---------------------------------------------------------------------------
// CLI args
// ---------------------------------------------------------------------------
const args = process.argv.slice(2);
function getArg(name, fallback) {
  const idx = args.indexOf(`--${name}`);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
}
const INPUT_DIR = resolve(getArg("input", "./figma-export"));
const OUTPUT_DIR = resolve(getArg("output", "./tokens"));

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function readJSON(filepath) {
  return JSON.parse(readFileSync(filepath, "utf-8"));
}

function writeJSON(filepath, data) {
  mkdirSync(filepath.substring(0, filepath.lastIndexOf("/")), { recursive: true });
  writeFileSync(filepath, JSON.stringify(data, null, 2) + "\n");
}

function findTokenFiles(dir) {
  const out = [];
  for (const f of readdirSync(dir)) {
    if (f.startsWith(".") || f === "node_modules") continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) out.push(...findTokenFiles(p));
    else if (f.endsWith(".tokens.json")) out.push(p);
  }
  return out.sort();
}

/** Convert Figma color $value object to hex or rgba string */
function figmaColorToCSS(val) {
  if (typeof val === "string") return val; // Figma internal reference string
  const hex = val.hex;
  const alpha = val.alpha;
  if (alpha !== undefined && alpha !== null && Math.abs(alpha - 1) > 0.001) {
    const r = Math.round(val.components[0] * 255);
    const g = Math.round(val.components[1] * 255);
    const b = Math.round(val.components[2] * 255);
    const a = Math.round(alpha * 100) / 100;
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }
  return `#${hex.replace("#", "")}`;
}

/** Kebab-case a token name */
function kebab(name) {
  return name
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/\s+/g, "-")
    .toLowerCase();
}

const isLeaf = (v) => v && typeof v === "object" && v.$type;
const isGroup = (v) => v && typeof v === "object" && !v.$type;
const entries = (node) => Object.entries(node || {}).filter(([k]) => !k.startsWith("$"));

// ---------------------------------------------------------------------------
// Reference normalizers — Figma variable names → token refs
// ---------------------------------------------------------------------------

/** "Phthalo Green/500" → "phthalo green.500" · "B&W/Black" → "bw.black" */
function primitiveColorRef(name) {
  return name
    .replace(/B&W/g, "bw")
    .replace(/\//g, ".")
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .toLowerCase();
}

/** "4-Scale/3750" → "4-scale.3750" · "Opacity/Opacity-25" → "opacity.25" · legacy "300" → "4-scale.300" */
function numberRef(name) {
  const parts = name.split("/");
  if (parts.length === 1) return `4-scale.${parts[0].toLowerCase()}`;
  const group = kebab(parts[0]);
  let key = kebab(parts.slice(1).join("/"));
  if (group === "opacity") key = key.replace(/^opacity-/, "");
  return `${group}.${key}`;
}

/**
 * Brand-collection variable → flat brand key (last path segment).
 *   "Colors/Primary/Primary-Hover"                    → "primary-hover"
 *   "Colors/B&W/WhiteFoam" / "{Colors.B&W.WhiteFoam}"  → "white-foam"
 *   "Opacity/Opacity-Scrim-Light"                      → "scrim-light"
 *   "Size/Spacing/xs"                                  → "xs"
 *   "Size/Typography/Line Height/tight"                → "tight"
 */
function brandKey(name) {
  const clean = name.replace(/^\{|\}$/g, "").replace(/\./g, "/");
  const last = clean.split("/").pop().replace(/B&W/g, "bw");
  const k = kebab(last);
  return clean.startsWith("Opacity/") ? k.replace(/^opacity-/, "") : k;
}

/**
 * Theme-collection variable → "section.key" (nested groups flatten into the section).
 *   "SemanticColors/Surface/Primary/Surface-Primary-Elevation-1" → "surface.surface-primary-elevation-1"
 *   "{SemanticColors.Text.Text-Primary}"                          → "text.text-primary"
 */
function themeRef(name) {
  const clean = name.replace(/^\{|\}$/g, "").replace(/\./g, "/").replace(/^SemanticColors\//, "");
  const parts = clean.split("/");
  return `${kebab(parts[0])}.${kebab(parts[parts.length - 1])}`;
}

const SET = {
  primColors: /prim.*colors/i,
  primNumbers: /prim.*numbers/i,
  brand: /^brand$/i,
  theme: /^theme$/i,
};

/** Figma color alias → Ref. `context` is the collection the alias lives in ("brand" | "theme"). */
function colorRefFrom(alias, context) {
  const set = alias.targetVariableSetName;
  const name = alias.targetVariableName;
  if (!set) return context === "theme" ? { themeRef: themeRef(name) } : { brandRef: brandKey(name) };
  if (SET.primColors.test(set)) return { primitiveRef: primitiveColorRef(name) };
  if (SET.brand.test(set)) return { brandRef: brandKey(name) };
  if (SET.theme.test(set)) return { themeRef: themeRef(name) };
  if (name.startsWith("Colors/")) return { brandRef: brandKey(name) };
  if (name.startsWith("SemanticColors/")) return { themeRef: themeRef(name) };
  return { primitiveRef: primitiveColorRef(name) };
}

/** Figma composed-color opacityArg → OpacityRef */
function opacityRefFrom(arg, context) {
  if (!arg) return { value: 100 };
  if (arg.type === "alias" && arg.alias) {
    const set = arg.alias.targetVariableSetName;
    const name = arg.alias.targetVariableName;
    if (set && SET.primNumbers.test(set)) return { numberRef: numberRef(name) };
    if ((set && SET.brand.test(set)) || (!set && context === "brand")) return { brandOpacityRef: brandKey(name) };
    return { numberRef: numberRef(name) };
  }
  return { value: arg.value ?? 100 };
}

/** Figma composedColor extension → { color: Ref, opacity: OpacityRef } | null */
function composedFrom(tokenData, context) {
  const c = tokenData.$extensions?.["com.figma.composedColor"];
  if (!c) return null;
  const colorArg = c.colorArg || {};
  const color =
    colorArg.type === "alias" && colorArg.alias
      ? colorRefFrom(colorArg.alias, context)
      : { value: figmaColorToCSS(colorArg.value ?? tokenData.$value) };
  return { color, opacity: opacityRefFrom(c.opacityArg, context) };
}

// ---------------------------------------------------------------------------
// 1. Primitive Colors
// ---------------------------------------------------------------------------
function normalizePrimitiveColors(raw) {
  const result = {};
  for (const [groupName, groupData] of entries(raw)) {
    if (!isGroup(groupData)) continue;
    const groupKey = groupName.replace(/B&W/g, "bw").toLowerCase();
    result[groupKey] = {};
    for (const [tokenName, tokenData] of entries(groupData)) {
      if (!isLeaf(tokenData)) continue;
      result[groupKey][kebab(tokenName)] = figmaColorToCSS(tokenData.$value);
    }
  }
  return result;
}

// ---------------------------------------------------------------------------
// 2. Primitive Numbers — grouped ("4-scale", "opacity"); a legacy flat export lands in "4-scale"
// ---------------------------------------------------------------------------
function normalizePrimitiveNumbers(raw) {
  const result = {};
  const put = (group, key, value) => {
    (result[group] ??= {})[key] = value;
  };
  for (const [name, data] of entries(raw)) {
    if (isLeaf(data)) {
      put("4-scale", name.toLowerCase(), data.$value);
    } else if (isGroup(data)) {
      const group = kebab(name);
      for (const [tokenName, tokenData] of entries(data)) {
        if (!isLeaf(tokenData)) continue;
        let key = kebab(tokenName);
        if (group === "opacity") key = key.replace(/^opacity-/, "");
        put(group, key, tokenData.$value);
      }
    }
  }
  return result;
}

// ---------------------------------------------------------------------------
// 3. Brand
// ---------------------------------------------------------------------------
/**
 * Brand number group → { key: { value, breakpointRef? } }.
 * `breakpointRef` is the Breakpoint token the brand aliases (e.g. Drydock's
 * display-default → "display-lg"), so the build can follow the brand's own
 * chain per breakpoint mode instead of guessing by key name or by value.
 */
function extractNumberGroup(group) {
  const result = {};
  for (const [tokenName, tokenData] of entries(group)) {
    if (!isLeaf(tokenData)) continue;
    const entry = { value: tokenData.$value };
    const alias = tokenData.$extensions?.["com.figma.aliasData"];
    if (alias && /^breakpoint$/i.test(alias.targetVariableSetName || "")) {
      entry.breakpointRef = kebab(alias.targetVariableName.split("/").pop());
    }
    result[kebab(tokenName)] = entry;
  }
  return result;
}

function normalizeBrand(raw, brandName) {
  const colors = {};

  // Flatten nested color groups: { Primary: { Primary: {…}, "Primary-Hover": {…} } } → { primary, primary-hover }
  function flattenColors(node) {
    for (const [key, val] of entries(node)) {
      if (isLeaf(val)) {
        const tokenKey = kebab(key);
        const entry = { value: figmaColorToCSS(val.$value) };
        const alias = val.$extensions?.["com.figma.aliasData"];
        if (alias) Object.assign(entry, colorRefFrom(alias, "brand"));
        else if (typeof val.$value === "string" && val.$value.startsWith("{")) entry.brandRef = brandKey(val.$value);
        const composed = composedFrom(val, "brand");
        if (composed) entry.composed = composed;
        if (colors[tokenKey]) console.warn(`  ⚠  ${brandName}: duplicate color key "${tokenKey}"`);
        colors[tokenKey] = entry;
      } else if (isGroup(val)) {
        flattenColors(val);
      }
    }
  }
  flattenColors(raw.Colors || {});

  // Resolve intra-brand "{Colors.B&W.WhiteFoam}" values (follow chains).
  for (let pass = 0; pass < 8; pass++) {
    let unresolved = 0;
    for (const entry of Object.values(colors)) {
      if (typeof entry.value === "string" && entry.value.startsWith("{")) {
        const target = colors[brandKey(entry.value)];
        if (target && typeof target.value === "string" && !target.value.startsWith("{")) entry.value = target.value;
        else unresolved++;
      }
    }
    if (!unresolved) break;
    if (pass === 7) console.warn(`  ⚠  ${brandName}: ${unresolved} unresolved intra-brand color reference(s)`);
  }

  const typoRoot = raw.Size?.Typography || raw.Typography || {};
  const typography = {};
  for (const [tokenName, tokenData] of entries(typoRoot.Typefaces)) {
    if (!isLeaf(tokenData)) continue;
    typography[kebab(tokenName).replace("typeface-", "")] = tokenData.$value;
  }

  // Line heights: Figma percentages (125/150/175), keys tight/normal/loose.
  const lineHeightGroup = Object.entries(typoRoot).find(([k]) => /line height/i.test(k))?.[1];

  // Brand opacity ingredients (percent) — used by composed colors in the themes.
  const opacity = {};
  for (const [tokenName, tokenData] of entries(raw.Opacity)) {
    if (!isLeaf(tokenData)) continue;
    const key = kebab(tokenName).replace(/^opacity-/, "");
    const alias = tokenData.$extensions?.["com.figma.aliasData"];
    opacity[key] = alias ? { value: tokenData.$value, numberRef: numberRef(alias.targetVariableName) } : { value: tokenData.$value };
  }

  return {
    name: brandName,
    colors,
    typography,
    "font-weight": extractNumberGroup(typoRoot["Font Weight"]),
    "font-size": extractNumberGroup(typoRoot["Font Size"]),
    "line-height": extractNumberGroup(lineHeightGroup),
    corners: extractNumberGroup(raw.Size?.Corners),
    spacing: extractNumberGroup(raw.Size?.Spacing),
    opacity,
  };
}

// ---------------------------------------------------------------------------
// 4. Breakpoint (Desktop / Mobile)
// ---------------------------------------------------------------------------
function normalizeBreakpoint(raw, modeName) {
  function processNumberGroup(group) {
    const result = {};
    for (const [tokenName, tokenData] of entries(group)) {
      if (!isLeaf(tokenData)) continue;
      const key = kebab(tokenName);
      const alias = tokenData.$extensions?.["com.figma.aliasData"];
      result[key] = alias ? { value: tokenData.$value, numberRef: numberRef(alias.targetVariableName) } : { value: tokenData.$value };
    }
    return result;
  }

  const output = {
    name: modeName,
    corners: processNumberGroup(raw.Corners),
    spacing: processNumberGroup(raw.Spacing),
  };
  const typo = raw.Typography || {};
  for (const [groupName, group] of entries(typo)) {
    if (/font size/i.test(groupName)) output["font-size"] = processNumberGroup(group);
    else if (/font weight/i.test(groupName)) output["font-weight"] = processNumberGroup(group);
    else if (/line height/i.test(groupName)) output["line-height"] = processNumberGroup(group); // percentages
  }
  return output;
}

// ---------------------------------------------------------------------------
// 5. Density (Tight / Normal / Loose) — every token aliases a Brand token
// ---------------------------------------------------------------------------
function normalizeDensity(raw, modeName) {
  const result = { name: modeName, spacing: {} };
  for (const [key, val] of entries(raw)) {
    if (!isLeaf(val)) continue;
    const alias = val.$extensions?.["com.figma.aliasData"];
    if (/^line[- ]?height$/i.test(key)) {
      result["line-height"] = { value: val.$value, ...(alias ? { lineHeightRef: brandKey(alias.targetVariableName) } : {}) };
      continue;
    }
    // "None" → "none", "density-4xs" → "4xs"
    const tokenKey = key === "None" ? "none" : kebab(key).replace(/^density-/, "");
    result.spacing[tokenKey] = { value: val.$value, ...(alias ? { spaceRef: brandKey(alias.targetVariableName) } : {}) };
  }
  return result;
}

// ---------------------------------------------------------------------------
// 6. Theme (Light / Dark)
// ---------------------------------------------------------------------------
function normalizeTheme(raw, modeName) {
  const output = { name: modeName };
  for (const [sectionName, sectionData] of entries(raw.SemanticColors || {})) {
    if (!isGroup(sectionData)) continue;
    const sectionKey = kebab(sectionName);
    output[sectionKey] = {};

    function processTokens(node) {
      for (const [tokenName, tokenData] of entries(node)) {
        if (isGroup(tokenData)) {
          processTokens(tokenData);
          continue;
        }
        if (!isLeaf(tokenData)) continue;
        const key = kebab(tokenName);
        const alias = tokenData.$extensions?.["com.figma.aliasData"];
        const composed = composedFrom(tokenData, "theme");
        const rawValue = tokenData.$value;
        let def;
        if (composed) def = { composed };
        else if (alias) def = colorRefFrom(alias, "theme");
        else if (typeof rawValue === "string" && rawValue.startsWith("{")) def = { themeRef: themeRef(rawValue) };
        else def = { value: figmaColorToCSS(rawValue) };
        if (output[sectionKey][key]) console.warn(`  ⚠  ${modeName}: duplicate token key "${sectionKey}.${key}"`);
        output[sectionKey][key] = def;
      }
    }
    processTokens(sectionData);
  }
  return output;
}

// ---------------------------------------------------------------------------
// Classification — by content, not filename
// ---------------------------------------------------------------------------
function classify(raw, modeName) {
  if (raw.SemanticColors) return "theme";
  if (raw.Colors && raw.Size) return "brand";
  if (raw.Corners && raw.Spacing) return "breakpoint";
  if (/primitive.*colors/i.test(modeName)) return "primitive-colors";
  if (/primitive.*numbers/i.test(modeName)) return "primitive-numbers";
  const top = entries(raw);
  if (top.length && top.every(([, v]) => isLeaf(v))) return "density";
  if (top.length && top.every(([, v]) => isGroup(v) && entries(v).every(([, l]) => !isLeaf(l) || l.$type === "color"))) return "primitive-colors";
  if (top.length && top.every(([, v]) => isGroup(v) && entries(v).every(([, l]) => !isLeaf(l) || l.$type === "number"))) return "primitive-numbers";
  return null;
}

const slug = (name) => name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

/** Where each kind of export lands in tokens/, and how it is normalized. */
const KINDS = {
  "primitive-colors": { label: "Primitive colors ", dir: "primitives", file: () => "colors.json", normalize: (raw) => normalizePrimitiveColors(raw), showFile: true },
  "primitive-numbers": { label: "Primitive numbers", dir: "primitives", file: () => "numbers.json", normalize: (raw) => normalizePrimitiveNumbers(raw), showFile: true },
  brand: { label: "Brand            ", dir: "brands", file: (mode) => `${slug(mode)}.json`, normalize: normalizeBrand },
  breakpoint: { label: "Breakpoint       ", dir: "breakpoints", file: (mode) => `${slug(mode)}.json`, normalize: normalizeBreakpoint },
  density: { label: "Density          ", dir: "density", file: (mode) => `${slug(mode)}.json`, normalize: normalizeDensity },
  theme: { label: "Theme            ", dir: "themes", file: (mode) => `${slug(mode)}.json`, normalize: normalizeTheme },
};

/** A path as the user would type it: relative to where they ran the command, if it's below it. */
function shown(file) {
  const r = relative(process.cwd(), file);
  return r && !r.startsWith("..") ? r : file;
}

function pruneStale(dir, keep) {
  if (!existsSync(dir)) return;
  // An empty keep-set means the collection wasn't exported at all, never that every mode was deleted:
  // pruning would wipe the live tokens. main() stops before this for a missing collection; this guard holds anyway.
  if (!keep.size) return;
  for (const f of readdirSync(dir)) {
    if (!f.endsWith(".json") || keep.has(f)) continue;
    unlinkSync(join(dir, f));
    console.log(`  ✂  removed stale ${relative(OUTPUT_DIR, join(dir, f))} (no longer in the Figma export)`);
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
function main() {
  console.log("\n🚢 Drydock Token Normalizer\n");
  console.log(`  Input:  ${INPUT_DIR}`);
  console.log(`  Output: ${OUTPUT_DIR}\n`);

  if (!existsSync(INPUT_DIR)) {
    console.error(`❌ Input directory not found: ${INPUT_DIR}`);
    process.exit(1);
  }
  // Pass 1: classify every export and decide its output, writing nothing yet, so a bad export leaves tokens/ as it was.
  const plan = []; // { file, raw, modeName, kind, out }
  const sourceOf = new Map(); // output path (relative to tokens/) → the export file it comes from
  const duplicates = [];
  for (const file of findTokenFiles(INPUT_DIR)) {
    const raw = readJSON(file);
    const modeName = raw.$extensions?.["com.figma.modeName"] || basename(file, ".tokens.json");
    const kind = classify(raw, modeName);
    if (!kind) {
      console.warn(`  ⚠  Skipping unrecognised export: ${relative(INPUT_DIR, file)}`);
      continue;
    }
    const out = join(KINDS[kind].dir, KINDS[kind].file(modeName));
    // Two exports of one collection mode (a freshly unzipped folder beside last time's flat files): whichever sorts
    // last would win, silently, and that can be the stale one. Never guess; name both.
    if (sourceOf.has(out)) duplicates.push({ out, mode: modeName, files: [sourceOf.get(out), file] });
    else sourceOf.set(out, file);
    plan.push({ file, raw, modeName, kind, out });
  }

  if (duplicates.length) {
    console.error("❌ The export holds the same collection mode twice:\n");
    for (const d of duplicates) {
      console.error(`  ${d.out} ("${d.mode}") comes from both`);
      for (const f of d.files) console.error(`    ${shown(f)}`);
      console.error("");
    }
    console.error(`Remove the stale file(s) from ${shown(INPUT_DIR)} and re-run. ${shown(OUTPUT_DIR)} was not changed.\n`);
    process.exit(1);
  }

  // Every collection must be in the export. A missing one is an incomplete export, never a collection whose
  // modes were all deleted: carrying on would prune every live file of it.
  const outputs = [...sourceOf.keys()];
  const has = (dir) => outputs.some((o) => o.startsWith(`${dir}/`));
  const missing = [];
  if (!sourceOf.has(join("primitives", "colors.json"))) missing.push("primitive colors (NautyPrimColors)");
  if (!sourceOf.has(join("primitives", "numbers.json"))) missing.push("primitive numbers (NautyPrimNumbers)");
  if (!has("brands")) missing.push("brands (Brand)");
  if (!has("breakpoints")) missing.push("breakpoints (Breakpoint)");
  if (!has("density")) missing.push("density (Density)");
  if (!has("themes")) missing.push("themes (Theme)");
  if (missing.length) {
    console.error(`❌ Nothing exported for: ${missing.join(", ")}.`);
    console.error(`   Export every collection from Figma into ${shown(INPUT_DIR)} and re-run. ${shown(OUTPUT_DIR)} was not changed.\n`);
    process.exit(1);
  }

  // Pass 2: write.
  mkdirSync(OUTPUT_DIR, { recursive: true });
  const written = { brands: new Set(), breakpoints: new Set(), density: new Set(), themes: new Set() };
  for (const { file, raw, modeName, kind, out } of plan) {
    const k = KINDS[kind];
    console.log(`  → ${k.label}  ${k.showFile ? relative(INPUT_DIR, file) : modeName}`);
    writeJSON(join(OUTPUT_DIR, out), k.normalize(raw, modeName));
    written[k.dir]?.add(basename(out));
  }

  for (const [dir, keep] of Object.entries(written)) pruneStale(join(OUTPUT_DIR, dir), keep);

  console.log(
    `\n✅ Done. ${written.brands.size} brands · ${written.themes.size} themes · ${written.breakpoints.size} breakpoints · ${written.density.size} density modes → ${OUTPUT_DIR}\n`
  );
}

main();
