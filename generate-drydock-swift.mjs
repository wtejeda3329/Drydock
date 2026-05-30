#!/usr/bin/env node

/**
 * generate-drydock-swift.mjs
 *
 * One-off generator that reads the Drydock Design System `tokens/` directory and
 * emits Swift source for DrydockKit. It mirrors Drydock's own `build.mjs`
 * resolution logic (primitiveRef / brandRef / themeRef + the "themed" brand
 * override) so the Swift output has guaranteed parity with `generated/drydock.css`.
 *
 * It does NOT modify Drydock. It only reads `tokens/` by path.
 *
 * Usage:
 *   node generate-drydock-swift.mjs [--tokens <dir>] [--out <dir>] [--verify]
 *
 *   --tokens <dir>   Path to Drydock's tokens/ directory.
 *                    Default: env DRYDOCK_TOKENS, else the known local path.
 *   --out <dir>      Output dir for Generated/*.swift.
 *                    Default: ./DrydockKit/Sources/DrydockKit/Generated
 *   --verify         After generating, diff resolved colors against the
 *                    sibling generated/drydock.css and report any mismatch.
 */

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "fs";
import { join, basename, dirname, resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------------------
// Args
// ---------------------------------------------------------------------------
function getArg(flag) {
  const i = process.argv.indexOf(flag);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : null;
}
const VERIFY = process.argv.includes("--verify");

// This generator lives at the Drydock repo root (sibling of build.mjs), so
// tokens/ and DrydockKit/ are resolved relative to __dirname — no absolute paths.
const DEFAULT_TOKENS = join(__dirname, "tokens");
const TOKENS_DIR = resolve(getArg("--tokens") || process.env.DRYDOCK_TOKENS || DEFAULT_TOKENS);
const OUT_DIR = resolve(
  getArg("--out") || join(__dirname, "DrydockKit", "Sources", "DrydockKit", "Generated")
);

if (!existsSync(TOKENS_DIR)) {
  console.error(`\n✗ Tokens dir not found: ${TOKENS_DIR}\n  Pass --tokens <dir> or set DRYDOCK_TOKENS.\n`);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Load token layers (same shape as build.mjs)
// ---------------------------------------------------------------------------
const readJSON = (p) => JSON.parse(readFileSync(p, "utf-8"));
function loadAllInDir(dir) {
  const out = {};
  let files;
  try {
    files = readdirSync(dir).filter((f) => f.endsWith(".json"));
  } catch {
    return out;
  }
  for (const f of files) out[basename(f, ".json")] = readJSON(join(dir, f));
  return out;
}

const primitiveColors = readJSON(join(TOKENS_DIR, "primitives/colors.json"));
const brands = loadAllInDir(join(TOKENS_DIR, "brands"));
const breakpoints = loadAllInDir(join(TOKENS_DIR, "breakpoints"));
const themes = loadAllInDir(join(TOKENS_DIR, "themes"));
const densities = loadAllInDir(join(TOKENS_DIR, "density"));

// Composite text styles are authored (not in tokens/) as @utility blocks in
// src/drydock.css, referencing the --dd-* token vars. We read that file as the
// source of truth for the style→token mapping and emit Swift that references the
// same tokens (never baked values), so a token change cascades to every style.
const DRYDOCK_CSS_PATH = join(TOKENS_DIR, "..", "src", "drydock.css");

// Canonical brand ordering + Swift enum case names.
// Throws if the token set diverges, so the hand-written DrydockBrand enum
// can never silently drift from the data.
const BRAND_CASES = {
  combjelly: "combjelly",
  lyfeboat: "lyfeboat",
  swaytide: "swaytide",
  drydock: "drydock",
  deadbyte: "deadbyte",
  "dd-mono-sharp": "ddMonoSharp",
  roo: "roo",
};
const BRAND_KEYS = Object.keys(BRAND_CASES);
const THEME_KEYS = Object.keys(themes); // ["dark","light"] or ["light","dark"]

{
  const found = Object.keys(brands).sort().join(",");
  const expected = BRAND_KEYS.slice().sort().join(",");
  if (found !== expected) {
    console.error(
      `\n✗ Brand set mismatch.\n  tokens/brands: ${found}\n  generator expects: ${expected}\n` +
        `  Update BRAND_CASES (and DrydockBrand.swift) to match.\n`
    );
    process.exit(1);
  }
}

// ---------------------------------------------------------------------------
// Resolution — faithful port of build.mjs
// ---------------------------------------------------------------------------
function resolvePrimitiveColor(ref) {
  let cur = primitiveColors;
  for (const p of ref.split(".")) cur = cur?.[p];
  return cur || null;
}
function resolveBrandColor(brandData, colorKey) {
  return brandData.colors[colorKey]?.value ?? null;
}
function resolveSemanticToken(token, section, brandData, themeData) {
  if (!token || typeof token !== "object") return null;
  if (token.brandRef) return resolveBrandColor(brandData, token.brandRef);
  if (token.primitiveRef) return resolvePrimitiveColor(token.primitiveRef);
  if (token.themeRef) {
    const parts = token.themeRef.split(".");
    const target = themeData[parts[0]]?.[parts.slice(1).join(".")];
    return target ? resolveSemanticToken(target, parts[0], brandData, themeData) : null;
  }
  if (token.value !== undefined) return token.value;
  return null;
}

// Variable-name logic identical to build.mjs (so names line up with --dd-* vars).
function varNameFor(section, tokenKey) {
  if (section === "themed") return tokenKey;
  if (tokenKey.startsWith(section)) return tokenKey;
  return `${section}-${tokenKey}`;
}

// Returns an ordered { varName: cssValue } map for one brand × theme — the
// color portion of generateBrandThemeCSS, with later writes winning (cascade).
function resolveColors(brandKey, themeKey) {
  const brandData = brands[brandKey];
  const themeData = themes[themeKey];
  const out = {};
  for (const [section, tokens] of Object.entries(themeData)) {
    if (section === "name" || typeof tokens !== "object") continue;
    for (const [tokenKey, tokenDef] of Object.entries(tokens)) {
      let value;
      if (section === "themed" && tokenDef.value !== undefined && brandData.colors[tokenKey]) {
        value = brandData.colors[tokenKey].value;
      } else {
        value = resolveSemanticToken(tokenDef, section, brandData, themeData);
      }
      if (value !== null && value !== undefined) out[varNameFor(section, tokenKey)] = value;
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Color value → uniform hex string (#RRGGBB or #RRGGBBAA)
// ---------------------------------------------------------------------------
function toHex(value) {
  const v = String(value).trim();
  if (v.startsWith("#")) {
    let h = v.slice(1).toUpperCase();
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    if (h.length === 6 || h.length === 8) return "#" + h;
    throw new Error(`Bad hex: ${value}`);
  }
  const m = v.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i);
  if (m) {
    const [r, g, b] = [m[1], m[2], m[3]].map((n) => Math.round(parseFloat(n)));
    const a = m[4] === undefined ? 1 : parseFloat(m[4]);
    const hh = (n) => n.toString(16).padStart(2, "0").toUpperCase();
    const base = `#${hh(r)}${hh(g)}${hh(b)}`;
    return a >= 1 ? base : base + hh(Math.round(a * 255));
  }
  throw new Error(`Unrecognized color value: ${value}`);
}

// ---------------------------------------------------------------------------
// Identifier helpers
// ---------------------------------------------------------------------------
function camel(s) {
  return s
    .split("-")
    .map((p, i) => (i === 0 ? p : p.charAt(0).toUpperCase() + p.slice(1)))
    .join("");
}
// Swift-safe case name: a leading digit is moved to the end (4xs -> xs4, 2xl -> xl2).
function caseName(key) {
  let c = camel(key);
  const m = c.match(/^([0-9]+)(.+)$/);
  if (m) c = m[2] + m[1];
  return c;
}

// ---------------------------------------------------------------------------
// Build color model
// ---------------------------------------------------------------------------
const colorByCombo = {}; // "brand|theme" -> { varName: hex }
for (const b of BRAND_KEYS) for (const t of THEME_KEYS) colorByCombo[`${b}|${t}`] = {};

// Union of varNames in first-seen order (themes define an identical key set,
// so order is stable across combos).
const colorVarOrder = [];
const seenVar = new Set();
for (const b of BRAND_KEYS) {
  for (const t of THEME_KEYS) {
    const resolved = resolveColors(b, t);
    for (const [vn, val] of Object.entries(resolved)) {
      colorByCombo[`${b}|${t}`][vn] = toHex(val);
      if (!seenVar.has(vn)) {
        seenVar.add(vn);
        colorVarOrder.push(vn);
      }
    }
  }
}

// Map varName -> Swift property name, guarding collisions.
const colorProp = {};
const propSeen = new Map();
for (const vn of colorVarOrder) {
  const p = camel(vn);
  if (propSeen.has(p) && propSeen.get(p) !== vn) {
    throw new Error(`Swift property collision: "${vn}" and "${propSeen.get(p)}" both -> ${p}`);
  }
  propSeen.set(p, vn);
  colorProp[vn] = p;
}

// ---------------------------------------------------------------------------
// Build scale models (spacing / corners / font-size / line-height / font-weight)
// Brand values override breakpoint desktop defaults (matching the CSS cascade).
// ---------------------------------------------------------------------------
function numVal(def) {
  return typeof def === "object" ? def.value : def;
}
function mergedScale(sectionKey) {
  // returns { brandKey: { tokenKey: number } } merging desktop + brand
  const desktop = breakpoints.desktop?.[sectionKey] || {};
  const out = {};
  for (const b of BRAND_KEYS) {
    const merged = {};
    for (const [k, def] of Object.entries(desktop)) merged[k] = numVal(def);
    for (const [k, v] of Object.entries(brands[b][sectionKey] || {})) merged[k] = numVal(v);
    out[b] = merged;
  }
  return out;
}
const spacing = mergedScale("spacing");
const corners = mergedScale("corners");
const fontSize = mergedScale("font-size");
const lineHeight = mergedScale("line-height");
const fontWeight = mergedScale("font-weight"); // desktop has none; brand-only

// Ordered, unioned key lists for each scale (case enums).
function unionKeys(table) {
  const order = [];
  const seen = new Set();
  for (const b of BRAND_KEYS)
    for (const k of Object.keys(table[b])) if (!seen.has(k)) (seen.add(k), order.push(k));
  return order;
}

// ---------------------------------------------------------------------------
// Swift emission helpers
// ---------------------------------------------------------------------------
const HEADER = (name) =>
  `//\n//  ${name}\n//  DrydockKit — GENERATED FILE. Do not edit by hand.\n` +
  `//  Source: Drydock tokens/ → generate-drydock-swift.mjs\n//\n\n`;

const brandCase = (b) => `.${BRAND_CASES[b]}`;
const themeCase = (t) => `.${t}`; // "light" / "dark" map 1:1 to DrydockAppearance

function emitColors() {
  let s = HEADER("Colors.swift") + "import SwiftUI\n\n";
  s += "/// Every semantic color token, resolved per brand × appearance.\n";
  s += "public struct DrydockColors: Sendable {\n";
  for (const vn of colorVarOrder) s += `    public let ${colorProp[vn]}: Color\n`;
  s += "}\n\n";

  s += "public extension DrydockColors {\n";
  s += "    /// Resolve the full color set for a brand + appearance.\n";
  s += "    static func resolve(brand: DrydockBrand, appearance: DrydockAppearance) -> DrydockColors {\n";
  s += "        switch (brand, appearance) {\n";
  for (const b of BRAND_KEYS) {
    for (const t of THEME_KEYS) {
      const map = colorByCombo[`${b}|${t}`];
      s += `        case (${brandCase(b)}, ${themeCase(t)}):\n`;
      s += "            return DrydockColors(\n";
      const lines = colorVarOrder.map((vn) => {
        const hex = map[vn] ?? "#00000000";
        return `                ${colorProp[vn]}: Color(hex: "${hex}")`;
      });
      s += lines.join(",\n") + "\n            )\n";
    }
  }
  s += "        }\n    }\n}\n";

  // Comprehensive ordered list — iterate this instead of hard-coding tokens, so
  // validation/inspection UIs always show every color (new tokens appear on regen).
  s += "\npublic extension DrydockColors {\n";
  s += "    /// Every color token as (cssName, color), in declaration order.\n";
  s += "    var all: [(name: String, color: Color)] {\n        [\n";
  s += colorVarOrder.map((vn) => `            ("${vn}", ${colorProp[vn]})`).join(",\n");
  s += "\n        ]\n    }\n}\n";
  return s;
}

function emitScale(fileName, structDoc, enumName, table, { cgFloat = true }) {
  const keys = unionKeys(table);
  let s = HEADER(fileName) + "import CoreGraphics\n\n";
  s += `/// ${structDoc}\n`;
  s += `public enum ${enumName}: String, CaseIterable, Sendable {\n`;
  for (const k of keys) {
    const c = caseName(k);
    s += c === k ? `    case ${c}\n` : `    case ${c} = "${k}"\n`;
  }
  s += "}\n\n";

  const valType = cgFloat ? "CGFloat" : "Double";
  s += `public extension DrydockBrand {\n`;
  s += `    func value(_ token: ${enumName}) -> ${valType} {\n`;
  s += "        switch self {\n";
  for (const b of BRAND_KEYS) {
    s += `        case ${brandCase(b)}:\n            switch token {\n`;
    for (const k of keys) {
      const v = table[b][k];
      const num = v === undefined ? 0 : v;
      s += `            case .${caseName(k)}: return ${num}\n`;
    }
    s += "            }\n";
  }
  s += "        }\n    }\n}\n";
  return s;
}

function emitTypography() {
  let s = HEADER("Typography.swift") + "import SwiftUI\n\n";

  // Font families per brand
  s += "/// The four font-family roles for a brand.\n";
  s += "public struct DrydockFontFamilies: Sendable {\n";
  s += "    public let display: String\n    public let header: String\n";
  s += "    public let body: String\n    public let accent: String\n}\n\n";
  s += "public extension DrydockBrand {\n    var fontFamilies: DrydockFontFamilies {\n        switch self {\n";
  for (const b of BRAND_KEYS) {
    const ty = brands[b].typography || {};
    s += `        case ${brandCase(b)}:\n`;
    s += `            return DrydockFontFamilies(display: ${JSON.stringify(ty.display || "")}, header: ${JSON.stringify(
      ty.header || ""
    )}, body: ${JSON.stringify(ty.body || "")}, accent: ${JSON.stringify(ty.accent || "")})\n`;
  }
  s += "        }\n    }\n}\n\n";

  // Font-size enum carries its role (body/header/display) so the Font helper
  // can pick the right family.
  const sizeKeys = unionKeys(fontSize);
  s += "/// A font-size token. `.role` reflects the family it belongs to.\n";
  s += "public enum DrydockFontSize: String, CaseIterable, Sendable {\n";
  for (const k of sizeKeys) {
    const c = caseName(k);
    s += c === k ? `    case ${c}\n` : `    case ${c} = "${k}"\n`;
  }
  s += "\n    public enum Role: Sendable { case body, header, display }\n\n";
  s += "    public var role: Role {\n        switch self {\n";
  for (const k of sizeKeys) {
    const role = k.startsWith("display") ? "display" : k.startsWith("header") ? "header" : "body";
    s += `        case .${caseName(k)}: return .${role}\n`;
  }
  s += "        }\n    }\n\n";
  s += "    public func points(for brand: DrydockBrand) -> CGFloat {\n        switch (brand, self) {\n";
  for (const b of BRAND_KEYS) {
    for (const k of sizeKeys) {
      s += `        case (${brandCase(b)}, .${caseName(k)}): return ${fontSize[b][k] ?? 0}\n`;
    }
  }
  s += "        }\n    }\n}\n\n";

  // Font weights (Int -> Font.Weight via helper)
  const weightKeys = unionKeys(fontWeight);
  s += "/// A named font-weight token.\n";
  s += "public enum DrydockFontWeight: String, CaseIterable, Sendable {\n";
  for (const k of weightKeys) {
    const c = caseName(k);
    s += c === k ? `    case ${c}\n` : `    case ${c} = "${k}"\n`;
  }
  s += "\n    public func numeric(for brand: DrydockBrand) -> Int {\n        switch (brand, self) {\n";
  for (const b of BRAND_KEYS) {
    for (const k of weightKeys) {
      s += `        case (${brandCase(b)}, .${caseName(k)}): return ${fontWeight[b][k] ?? 400}\n`;
    }
  }
  s += "        }\n    }\n}\n\n";

  // Line heights
  const lhKeys = unionKeys(lineHeight);
  s += "/// A line-height token (points).\n";
  s += "public enum DrydockLineHeight: String, CaseIterable, Sendable {\n";
  for (const k of lhKeys) {
    const c = caseName(k);
    s += c === k ? `    case ${c}\n` : `    case ${c} = "${k}"\n`;
  }
  s += "\n    public func points(for brand: DrydockBrand) -> CGFloat {\n        switch (brand, self) {\n";
  for (const b of BRAND_KEYS) {
    for (const k of lhKeys) {
      s += `        case (${brandCase(b)}, .${caseName(k)}): return ${lineHeight[b][k] ?? 0}\n`;
    }
  }
  s += "        }\n    }\n}\n";
  return s;
}

// ---------------------------------------------------------------------------
// Density (global y-axis spacing scale: tight / normal / loose)
// ---------------------------------------------------------------------------
const DENSITY_LEVELS = ["tight", "normal", "loose"];
function densityValue(level, key) {
  const v = densities[level]?.[key];
  return typeof v === "object" ? v.value : v;
}
function emitDensity() {
  for (const lvl of DENSITY_LEVELS) {
    if (!densities[lvl]) throw new Error(`Missing density file: tokens/density/${lvl}.json`);
  }
  // Density token keys (shared across levels); take canonical order from "normal".
  const keys = Object.keys(densities.normal).filter((k) => k !== "name");

  let s = HEADER("Density.swift") + "import CoreGraphics\n\n";
  s += "/// Density mode — the y-axis spacing scale (mirrors `data-density` on web).\n";
  s += "public enum DrydockDensity: String, CaseIterable, Sendable {\n";
  for (const lvl of DENSITY_LEVELS) s += `    case ${lvl}\n`;
  s += "\n    public static let `default`: DrydockDensity = .normal\n}\n\n";

  s += "/// A density spacing token (points). Global — not brand-scoped.\n";
  s += "public enum DrydockDensitySpace: String, CaseIterable, Sendable {\n";
  for (const k of keys) {
    const c = caseName(k);
    s += c === k ? `    case ${c}\n` : `    case ${c} = "${k}"\n`;
  }
  s += "}\n\n";

  s += "public extension DrydockDensity {\n";
  s += "    /// Resolve a density spacing token to points for this density mode.\n";
  s += "    func value(_ token: DrydockDensitySpace) -> CGFloat {\n        switch (self, token) {\n";
  for (const lvl of DENSITY_LEVELS) {
    for (const k of keys) {
      const v = densityValue(lvl, k);
      s += `        case (.${lvl}, .${caseName(k)}): return ${v === undefined ? 0 : v}\n`;
    }
  }
  s += "        }\n    }\n}\n";
  return s;
}

// ---------------------------------------------------------------------------
// Composite text styles — parse the authored @utility blocks in src/drydock.css.
// Each block references --dd-* token vars; we emit cases that reference the same
// DrydockKit token enums (font-size / line-height / weight / family), so values
// resolve live per brand and a token change cascades. Never bakes values.
// ---------------------------------------------------------------------------
function parseTextStyles() {
  const css = readFileSync(DRYDOCK_CSS_PATH, "utf-8");
  const styles = [];
  const re = /@utility\s+([a-z0-9-]+)\s*\{([\s\S]*?)\}/g;
  let m;
  while ((m = re.exec(css))) {
    const name = m[1];
    const body = m[2];
    const fam = body.match(/font-family:\s*var\(--dd-font-([a-z]+)\)/);
    const size = body.match(/font-size:\s*var\(--dd-text-([a-z0-9-]+)\)/);
    const lh = body.match(/line-height:\s*var\(--dd-lh-([a-z0-9-]+)\)/);
    const wt = body.match(/font-weight:\s*var\(--dd-weight-([a-z0-9-]+)\)/);
    // Only blocks that are full text styles (have all four type properties).
    if (fam && size && lh && wt) {
      styles.push({ name, role: fam[1], size: size[1], lh: lh[1], weight: wt[1] });
    }
  }
  return styles;
}
function emitTextStyles() {
  const styles = parseTextStyles();
  if (!styles.length) throw new Error(`No @utility text styles found in ${DRYDOCK_CSS_PATH}`);

  // Validate every referenced token exists in its enum, so styles can never
  // silently reference a non-existent token.
  const sizeKeys = new Set(unionKeys(fontSize));
  const lhKeys = new Set(unionKeys(lineHeight));
  const weightKeys = new Set(unionKeys(fontWeight));
  const ROLES = new Set(["display", "header", "body", "accent"]);
  const caseSeen = new Map();
  for (const st of styles) {
    if (!ROLES.has(st.role)) throw new Error(`text style "${st.name}": unknown family role "${st.role}"`);
    if (!sizeKeys.has(st.size)) throw new Error(`text style "${st.name}": font-size token "${st.size}" not in DrydockFontSize`);
    if (!lhKeys.has(st.lh)) throw new Error(`text style "${st.name}": line-height token "${st.lh}" not in DrydockLineHeight`);
    if (!weightKeys.has(st.weight)) throw new Error(`text style "${st.name}": weight token "${st.weight}" not in DrydockFontWeight`);
    const c = caseName(st.name);
    if (caseSeen.has(c) && caseSeen.get(c) !== st.name)
      throw new Error(`DrydockTextStyle case collision: "${st.name}" and "${caseSeen.get(c)}" both -> ${c}`);
    caseSeen.set(c, st.name);
  }

  let s = HEADER("TextStyles.swift") + "import CoreGraphics\n\n";
  s += "/// A Drydock composite text style (`{role}-{size}[-{weight}]`), mirroring the\n";
  s += "/// @utility classes in src/drydock.css. Each case references the underlying\n";
  s += "/// font-size / line-height / weight tokens (resolved live per brand) — values\n";
  s += "/// are never baked, so a token change cascades to every style that uses it.\n";
  s += "public enum DrydockTextStyle: String, CaseIterable, Sendable {\n";
  for (const st of styles) {
    const c = caseName(st.name);
    s += c === st.name ? `    case ${c}\n` : `    case ${c} = "${st.name}"\n`;
  }
  s += "\n    public enum Family: String, Sendable { case display, header, body, accent }\n\n";

  const block = (doc, type, pick) => {
    let b = `    ${doc}\n    public var ${type.name}: ${type.swift} {\n        switch self {\n`;
    for (const st of styles) b += `        case .${caseName(st.name)}: return .${pick(st)}\n`;
    return b + "        }\n    }\n\n";
  };
  s += block("/// The font-family role this style uses.", { name: "family", swift: "Family" }, (st) => st.role);
  s += block("/// The font-size token this style references.", { name: "size", swift: "DrydockFontSize" }, (st) => caseName(st.size));
  s += block("/// The line-height token this style references.", { name: "lineHeightToken", swift: "DrydockLineHeight" }, (st) => caseName(st.lh));
  s += block("/// The font-weight token this style references.", { name: "weight", swift: "DrydockFontWeight" }, (st) => caseName(st.weight));
  // trim trailing blank line before closing brace
  s = s.replace(/\n\n$/, "\n");
  s += "}\n";
  return s;
}

// ---------------------------------------------------------------------------
// Verify parity against generated/drydock.css
// ---------------------------------------------------------------------------
function verify() {
  const cssPath = join(TOKENS_DIR, "..", "generated", "drydock.css");
  if (!existsSync(cssPath)) {
    console.warn(`  ⚠ --verify: ${cssPath} not found; skipping parity check.`);
    return true;
  }
  const css = readFileSync(cssPath, "utf-8");
  let mismatches = 0;
  let checked = 0;
  for (const b of BRAND_KEYS) {
    for (const t of THEME_KEYS) {
      const sel = `[data-brand="${b}"][data-theme="${t}"]`;
      const idx = css.indexOf(sel + " {");
      if (idx === -1) continue;
      const block = css.slice(idx, css.indexOf("}", idx));
      const map = colorByCombo[`${b}|${t}`];
      for (const [vn, hex] of Object.entries(map)) {
        const re = new RegExp(`--dd-${vn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}:\\s*([^;]+);`);
        const m = block.match(re);
        if (!m) continue;
        checked++;
        if (toHex(m[1]) !== hex) {
          mismatches++;
          if (mismatches <= 20)
            console.error(`    ✗ ${b}/${t} --dd-${vn}: css=${toHex(m[1])} swift=${hex}`);
        }
      }
    }
  }
  console.log(`  Parity: ${checked - mismatches}/${checked} color values match.`);
  return mismatches === 0;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
function main() {
  console.log("\n🩻  DrydockKit generator\n");
  console.log(`  tokens: ${TOKENS_DIR}`);
  console.log(`  out:    ${OUT_DIR}`);
  console.log(
    `  ${BRAND_KEYS.length} brands × ${THEME_KEYS.length} themes, ${colorVarOrder.length} color tokens each\n`
  );

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(join(OUT_DIR, "Colors.swift"), emitColors());
  console.log("  ✓ Colors.swift");
  writeFileSync(
    join(OUT_DIR, "Spacing.swift"),
    emitScale("Spacing.swift", "A spacing-scale token (points).", "DrydockSpace", spacing, {})
  );
  console.log("  ✓ Spacing.swift");
  writeFileSync(
    join(OUT_DIR, "Corners.swift"),
    emitScale("Corners.swift", "A corner-radius token (points).", "DrydockCorner", corners, {})
  );
  console.log("  ✓ Corners.swift");
  writeFileSync(join(OUT_DIR, "Typography.swift"), emitTypography());
  console.log("  ✓ Typography.swift");
  writeFileSync(join(OUT_DIR, "Density.swift"), emitDensity());
  console.log("  ✓ Density.swift");
  const textStyles = emitTextStyles();
  writeFileSync(join(OUT_DIR, "TextStyles.swift"), textStyles);
  console.log(`  ✓ TextStyles.swift (${(textStyles.match(/ = "/g) || []).length} styles)`);

  if (VERIFY) {
    console.log("\n  Verifying parity…");
    const ok = verify();
    if (!ok) {
      console.error("\n✗ Parity check FAILED.\n");
      process.exit(1);
    }
  }
  console.log("\n✅ Done.\n");
}

main();
