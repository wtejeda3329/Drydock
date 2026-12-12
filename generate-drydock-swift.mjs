#!/usr/bin/env node

/**
 * generate-drydock-swift.mjs
 *
 * Reads the Drydock `tokens/` directory and emits Swift source for DrydockKit.
 * Resolution goes through drydock-tokens.mjs — the SAME module build.mjs uses —
 * so the Swift output has guaranteed parity with `generated/drydock.css`.
 *
 * Usage:
 *   node generate-drydock-swift.mjs [--tokens <dir>] [--out <dir>] [--verify]
 *
 *   --tokens <dir>   Path to Drydock's tokens/ directory (default: ./tokens).
 *   --out <dir>      Output dir (default: ./DrydockKit/Sources/DrydockKit/Generated).
 *   --verify         Diff every resolved color against generated/drydock.css.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { join, dirname, resolve } from "path";
import { fileURLToPath } from "url";
import { loadTokens, createResolver, parseColor } from "./drydock-tokens.mjs";
import { STEPS, factorsFor, ladderPixels } from "./type-scale.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------------------
// Args
// ---------------------------------------------------------------------------
function getArg(flag) {
  const i = process.argv.indexOf(flag);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : null;
}
const VERIFY = process.argv.includes("--verify");
const TOKENS_DIR = resolve(getArg("--tokens") || process.env.DRYDOCK_TOKENS || join(__dirname, "tokens"));
const OUT_DIR = resolve(getArg("--out") || join(__dirname, "DrydockKit", "Sources", "DrydockKit", "Generated"));

if (!existsSync(TOKENS_DIR)) {
  console.error(`\n✗ Tokens dir not found: ${TOKENS_DIR}\n  Pass --tokens <dir> or set DRYDOCK_TOKENS.\n`);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Load + resolve (shared with build.mjs)
// ---------------------------------------------------------------------------
const tokens = loadTokens(TOKENS_DIR);
const R = createResolver(tokens);
const { brands, breakpoints, densities, themes } = tokens;

// Composite text styles are @utility blocks in src/styles/utilities.css (written there from type-scale.mjs by
// scripts/build-type-styles.mjs), referencing --dd-* vars. We read that file as the source of truth for the
// style→token mapping and emit Swift that references the same tokens (never baked values), so a token change
// cascades to every style. (It read src/drydock.css, which has held only imports since the stylesheet was split
// on 2026-09-09, so the generator stopped there until the type ladder, 2026-11-03.)
const DRYDOCK_CSS_PATH = join(TOKENS_DIR, "..", "src", "styles", "utilities.css");

// Canonical brand ordering + Swift enum case names. Throws if the token set
// diverges, so the hand-written DrydockBrand enum can never silently drift.
const BRAND_CASES = {
  combjelly: "combjelly",
  lyfeboat: "lyfeboat",
  swaytide: "swaytide",
  drydock: "drydock",
  deadbyte: "deadbyte",
  "dd-mono-sharp": "ddMonoSharp",
};
const BRAND_KEYS = Object.keys(BRAND_CASES);
const THEME_KEYS = Object.keys(themes);
const DENSITY_LEVELS = ["tight", "normal", "loose"];

{
  const found = Object.keys(brands).sort().join(",");
  const expected = BRAND_KEYS.slice().sort().join(",");
  if (found !== expected) {
    console.error(
      `\n✗ Brand set mismatch.\n  tokens/brands: ${found}\n  generator expects: ${expected}\n` +
        `  Update BRAND_CASES here AND DrydockBrand.swift to match.\n`
    );
    process.exit(1);
  }
  // DrydockAppearance is light / dark: any other set (an empty one included) would emit Swift that can't compile.
  const themeSet = Object.keys(themes).sort().join(",");
  if (themeSet !== "dark,light") {
    console.error(`\n✗ Theme set mismatch.\n  tokens/themes: ${themeSet || "(none)"}\n  generator expects: dark,light (DrydockAppearance)\n`);
    process.exit(1);
  }
  for (const lvl of DENSITY_LEVELS) {
    if (!densities[lvl]) throw new Error(`Missing density file: tokens/density/${lvl}.json`);
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
/** Any CSS color → "#RRGGBB" or "#RRGGBBAA" */
function toHex(value) {
  const { r, g, b, a } = parseColor(value);
  const hh = (n) => Math.round(n).toString(16).padStart(2, "0").toUpperCase();
  const base = `#${hh(r)}${hh(g)}${hh(b)}`;
  return a >= 0.999 ? base : base + hh(a * 255);
}
function camel(s) {
  return s.split("-").map((p, i) => (i === 0 ? p : p.charAt(0).toUpperCase() + p.slice(1))).join("");
}
// Swift-safe case name: a leading digit is moved to the end (4xs -> xs4, 2xl -> xl2).
function caseName(key) {
  let c = camel(key);
  const m = c.match(/^([0-9]+)(.+)$/);
  if (m) c = m[2] + m[1];
  return c;
}
const fmt = (n) => (Number.isInteger(n) ? String(n) : String(Number(n.toFixed(4))));
const brandCase = (b) => `.${BRAND_CASES[b]}`;
const themeCase = (t) => `.${t}`;
const HEADER = (name) =>
  `//\n//  ${name}\n//  DrydockKit — GENERATED FILE. Do not edit by hand.\n` +
  `//  Source: Drydock tokens/ → generate-drydock-swift.mjs\n//\n\n`;
const enumCases = (keys) => keys.map((k) => (caseName(k) === k ? `    case ${k}\n` : `    case ${caseName(k)} = "${k}"\n`)).join("");

// ---------------------------------------------------------------------------
// Color model
// ---------------------------------------------------------------------------
const colorByCombo = {}; // "brand|theme" -> { varName: hex }
const colorVarOrder = [];
{
  const seen = new Set();
  for (const b of BRAND_KEYS) {
    for (const t of THEME_KEYS) {
      const map = {};
      for (const [vn, val] of Object.entries(R.colorVars(b, t))) {
        map[vn] = toHex(val);
        if (!seen.has(vn)) (seen.add(vn), colorVarOrder.push(vn));
      }
      colorByCombo[`${b}|${t}`] = map;
    }
  }
}
if (R.warnings.length) {
  console.error("✗ Token resolution problems:\n  - " + R.warnings.join("\n  - "));
  process.exit(1);
}
const colorProp = {};
{
  const propSeen = new Map();
  for (const vn of colorVarOrder) {
    const p = camel(vn);
    if (propSeen.has(p) && propSeen.get(p) !== vn) throw new Error(`Swift property collision: "${vn}" and "${propSeen.get(p)}" both -> ${p}`);
    propSeen.set(p, vn);
    colorProp[vn] = p;
  }
}

// ---------------------------------------------------------------------------
// Scale models — brand values override breakpoint desktop defaults (CSS cascade)
// ---------------------------------------------------------------------------
function mergedScale(group) {
  const out = {};
  for (const b of BRAND_KEYS) out[b] = { ...R.breakpointScale("desktop", group), ...R.brandScale(b, group) };
  return out;
}
const spacing = mergedScale("spacing");
const corners = mergedScale("corners");
const fontSize = mergedScale("font-size");
const fontWeight = mergedScale("font-weight");
const lineHeight = {}; // unitless multipliers
for (const b of BRAND_KEYS) lineHeight[b] = R.lineHeights(b);

function unionKeys(table) {
  const order = [];
  const seen = new Set();
  for (const b of BRAND_KEYS) for (const k of Object.keys(table[b])) if (!seen.has(k)) (seen.add(k), order.push(k));
  return order;
}

// ---------------------------------------------------------------------------
// Emitters
// ---------------------------------------------------------------------------
function emitColors() {
  let s = HEADER("Colors.swift") + "import SwiftUI\n\n";
  s += "/// Every semantic color token, resolved per brand × appearance.\n";
  s += "///\n";
  s += "/// A class on purpose. A theme travels with every themed view and modifier\n";
  s += "/// (`@Environment(\\.drydockTheme)`, `.drydockText`, `.drydockShadow`), and as a\n";
  s += "/// struct this many colors made each of those copies about 1.6 KB. A screen\n";
  s += "/// with a few dozen of them needed more stack to build than an iPhone's main\n";
  s += "/// thread has (1 MB), and crashed on open. As a reference a theme is 16 bytes,\n";
  s += "/// and each brand × appearance is resolved once and shared.\n";
  s += "public final class DrydockColors: Sendable {\n";
  for (const vn of colorVarOrder) s += `    public let ${colorProp[vn]}: Color\n`;
  s += "\n    init(\n";
  s += colorVarOrder.map((vn) => `        ${colorProp[vn]}: Color`).join(",\n");
  s += "\n    ) {\n";
  for (const vn of colorVarOrder) s += `        self.${colorProp[vn]} = ${colorProp[vn]}\n`;
  s += "    }\n}\n\n";
  const comboName = (b, t) => caseName(`${b}-${t}`);
  s += "public extension DrydockColors {\n";
  s += "    /// The full color set for a brand + appearance. Built once, then shared.\n";
  s += "    static func resolve(brand: DrydockBrand, appearance: DrydockAppearance) -> DrydockColors {\n";
  s += "        switch (brand, appearance) {\n";
  for (const b of BRAND_KEYS) {
    for (const t of THEME_KEYS) s += `        case (${brandCase(b)}, ${themeCase(t)}): return ${comboName(b, t)}\n`;
  }
  s += "        }\n    }\n}\n\n";
  s += "private extension DrydockColors {\n";
  for (const b of BRAND_KEYS) {
    for (const t of THEME_KEYS) {
      const map = colorByCombo[`${b}|${t}`];
      s += `    static let ${comboName(b, t)} = DrydockColors(\n`;
      s += colorVarOrder.map((vn) => `        ${colorProp[vn]}: Color(hex: "${map[vn] ?? "#00000000"}")`).join(",\n");
      s += "\n    )\n";
    }
  }
  s += "}\n";
  s += "\npublic extension DrydockColors {\n";
  s += "    /// Every color token as (cssName, color), in declaration order.\n";
  s += "    var all: [(name: String, color: Color)] {\n        [\n";
  s += colorVarOrder.map((vn) => `            ("${vn}", ${colorProp[vn]})`).join(",\n");
  s += "\n        ]\n    }\n}\n";
  return s;
}

function emitScale(fileName, doc, enumName, table) {
  const keys = unionKeys(table);
  let s = HEADER(fileName) + "import CoreGraphics\n\n";
  s += `/// ${doc}\npublic enum ${enumName}: String, CaseIterable, Sendable {\n${enumCases(keys)}}\n\n`;
  s += `public extension DrydockBrand {\n    func value(_ token: ${enumName}) -> CGFloat {\n        switch self {\n`;
  for (const b of BRAND_KEYS) {
    s += `        case ${brandCase(b)}:\n            switch token {\n`;
    for (const k of keys) s += `            case .${caseName(k)}: return ${fmt(table[b][k] ?? 0)}\n`;
    s += "            }\n";
  }
  s += "        }\n    }\n}\n";
  return s;
}

function emitTypography() {
  let s = HEADER("Typography.swift") + "import SwiftUI\n\n";

  s += "/// The four font-family roles for a brand.\n";
  s += "public struct DrydockFontFamilies: Sendable {\n";
  s += "    public let display: String\n    public let header: String\n    public let body: String\n    public let accent: String\n}\n\n";
  s += "public extension DrydockBrand {\n    var fontFamilies: DrydockFontFamilies {\n        switch self {\n";
  for (const b of BRAND_KEYS) {
    const ty = brands[b].typography || {};
    const q = (k) => JSON.stringify(ty[k] || "");
    s += `        case ${brandCase(b)}:\n            return DrydockFontFamilies(display: ${q("display")}, header: ${q("header")}, body: ${q("body")}, accent: ${q("accent")})\n`;
  }
  s += "        }\n    }\n}\n\n";

  const sizeKeys = unionKeys(fontSize);
  s += "/// A font-size token. `.role` reflects the family it belongs to.\n";
  s += `public enum DrydockFontSize: String, CaseIterable, Sendable {\n${enumCases(sizeKeys)}\n`;
  s += "    public enum Role: Sendable { case body, header, display }\n\n";
  s += "    public var role: Role {\n        switch self {\n";
  for (const k of sizeKeys) {
    const role = k.startsWith("display") ? "display" : k.startsWith("header") ? "header" : "body";
    s += `        case .${caseName(k)}: return .${role}\n`;
  }
  s += "        }\n    }\n\n";
  s += "    public func points(for brand: DrydockBrand) -> CGFloat {\n        switch (brand, self) {\n";
  for (const b of BRAND_KEYS) for (const k of sizeKeys) s += `        case (${brandCase(b)}, .${caseName(k)}): return ${fmt(fontSize[b][k] ?? 0)}\n`;
  s += "        }\n    }\n}\n\n";

  // The type ladder (type-scale.mjs): one size per name in every family, desktop points.
  const ladder = ladderPixels(R, "desktop");
  s += "/// A step of the type ladder: one size per name in every family (`md` = 16). Desktop points.\n";
  s += `public enum DrydockTypeSize: String, CaseIterable, Sendable {\n${enumCases(STEPS)}\n`;
  s += "    public var points: CGFloat {\n        switch self {\n";
  for (const k of STEPS) s += `        case .${caseName(k)}: return ${fmt(ladder[k])}\n`;
  s += "        }\n    }\n}\n\n";

  // Each brand's display / accent factor (type-factors.json), so a face fills the same space in every brand.
  const factors = factorsFor(BRAND_KEYS);
  s += "/// The families whose size a brand's factor multiplies (type-scale.mjs).\n";
  s += "public enum DrydockTypeFactor: String, CaseIterable, Sendable {\n    case display\n    case accent\n}\n\n";
  s += "public extension DrydockBrand {\n";
  s += "    /// Display / accent sizes × this, measured so the brand's face covers the same area as CombJelly's.\n";
  s += "    func typeFactor(_ family: DrydockTypeFactor) -> CGFloat {\n        switch (self, family) {\n";
  for (const b of BRAND_KEYS) for (const f of ["display", "accent"]) s += `        case (${brandCase(b)}, .${f}): return ${fmt(factors[b][f])}\n`;
  s += "        }\n    }\n}\n\n";

  const weightKeys = unionKeys(fontWeight);
  s += "/// A named font-weight token.\n";
  s += `public enum DrydockFontWeight: String, CaseIterable, Sendable {\n${enumCases(weightKeys)}\n`;
  s += "    public func numeric(for brand: DrydockBrand) -> Int {\n        switch (brand, self) {\n";
  for (const b of BRAND_KEYS) for (const k of weightKeys) s += `        case (${brandCase(b)}, .${caseName(k)}): return ${fontWeight[b][k] ?? 400}\n`;
  s += "        }\n    }\n}\n\n";

  const lhKeys = unionKeys(lineHeight);
  s += "/// A line-height token — a unitless multiplier of the font size (CSS `line-height: 1.5`).\n";
  s += "/// The breakpoint defines the full scale; each brand picks its own tight / normal / loose.\n";
  s += `public enum DrydockLineHeight: String, CaseIterable, Sendable {\n${enumCases(lhKeys)}\n`;
  s += "    public func multiplier(for brand: DrydockBrand) -> CGFloat {\n        switch (brand, self) {\n";
  for (const b of BRAND_KEYS) for (const k of lhKeys) s += `        case (${brandCase(b)}, .${caseName(k)}): return ${fmt(lineHeight[b][k] ?? 1)}\n`;
  s += "        }\n    }\n}\n";
  return s;
}

// ---------------------------------------------------------------------------
// Density — every density token is a REFERENCE into the brand's spacing /
// line-height tokens (mirrors the CSS `var(--dd-space-*)` chain), so density
// resolves through the active brand.
// ---------------------------------------------------------------------------
function emitDensity() {
  const keys = Object.keys(R.densitySpacing("normal"));
  const spaceKeys = new Set(unionKeys(spacing));
  const lhKeys = new Set(unionKeys(lineHeight));

  const spaceRefOf = (lvl, k) => {
    const def = R.densitySpacing(lvl)[k];
    if (!def?.spaceRef) throw new Error(`density ${lvl}.${k} has no spaceRef (must alias a brand spacing token)`);
    if (!spaceKeys.has(def.spaceRef)) throw new Error(`density ${lvl}.${k} → spacing "${def.spaceRef}" is not a DrydockSpace token`);
    return def.spaceRef;
  };
  const lhRefOf = (lvl) => {
    const lh = R.densityLineHeight(lvl);
    if (!lh?.lineHeightRef) throw new Error(`density ${lvl} has no line-height alias`);
    if (!lhKeys.has(lh.lineHeightRef)) throw new Error(`density ${lvl} → line-height "${lh.lineHeightRef}" is not a DrydockLineHeight token`);
    return lh.lineHeightRef;
  };

  let s = HEADER("Density.swift") + "import CoreGraphics\n\n";
  s += "/// Density mode — the y-axis spacing + line-height scale (mirrors `data-density` on web).\n";
  s += "public enum DrydockDensity: String, CaseIterable, Sendable {\n";
  for (const lvl of DENSITY_LEVELS) s += `    case ${lvl}\n`;
  s += "\n    public static let `default`: DrydockDensity = .normal\n}\n\n";

  s += "/// A density spacing token. Resolves to a brand spacing token per density mode.\n";
  s += `public enum DrydockDensitySpace: String, CaseIterable, Sendable {\n${enumCases(keys)}}\n\n`;

  s += "public extension DrydockDensity {\n";
  s += "    /// The brand spacing token this density token maps to in this mode.\n";
  s += "    func spaceToken(_ token: DrydockDensitySpace) -> DrydockSpace {\n        switch (self, token) {\n";
  for (const lvl of DENSITY_LEVELS) for (const k of keys) s += `        case (.${lvl}, .${caseName(k)}): return .${caseName(spaceRefOf(lvl, k))}\n`;
  s += "        }\n    }\n\n";
  s += "    /// Resolve a density spacing token to points for this mode and brand.\n";
  s += "    func value(_ token: DrydockDensitySpace, brand: DrydockBrand) -> CGFloat {\n";
  s += "        brand.value(spaceToken(token))\n    }\n\n";
  s += "    /// The brand line-height token this density mode selects.\n";
  s += "    var lineHeightToken: DrydockLineHeight {\n        switch self {\n";
  for (const lvl of DENSITY_LEVELS) s += `        case .${lvl}: return .${caseName(lhRefOf(lvl))}\n`;
  s += "        }\n    }\n\n";
  s += "    /// The line-height multiplier for this mode, resolved through the brand.\n";
  s += "    func lineHeight(brand: DrydockBrand) -> CGFloat {\n        lineHeightToken.multiplier(for: brand)\n    }\n}\n";
  return s;
}

// ---------------------------------------------------------------------------
// Composite text styles — parsed from the @utility blocks in src/drydock.css.
// ---------------------------------------------------------------------------
function parseTextStyles() {
  const css = readFileSync(DRYDOCK_CSS_PATH, "utf-8");
  const styles = [];
  const re = /@utility\s+([a-z0-9-]+)\s*\{([\s\S]*?)\}/g;
  let m;
  while ((m = re.exec(css))) {
    const [, name, body] = m;
    const fam = body.match(/font-family:\s*var\(--dd-font-([a-z]+)\)/);
    // The ladder step, and whether the brand's factor multiplies it (display / accent): see type-scale.mjs.
    const size = body.match(/font-size:\s*(?:calc\()?var\(--dd-type-([a-z0-9]+)\)(\s*\*\s*var\(--dd-type-factor-([a-z]+), 1\)\))?/);
    const lh = body.match(/line-height:\s*([^;]+);/);
    const wt = body.match(/font-weight:\s*var\(--dd-weight-([a-z0-9-]+)\)/);
    if (!(fam && size && lh && wt)) continue; // not a full text style (shadows, gradients…)
    let lineHeightSource;
    if (/--dd-density-line-height/.test(lh[1])) lineHeightSource = { density: true };
    else {
      const t = lh[1].match(/var\(--dd-lh-([a-z0-9-]+)\)/);
      if (!t) throw new Error(`text style "${name}": unrecognised line-height "${lh[1].trim()}"`);
      lineHeightSource = { token: t[1] };
    }
    styles.push({ name, role: fam[1], size: size[1], factor: size[3] ?? null, lineHeight: lineHeightSource, weight: wt[1] });
  }
  return styles;
}

function emitTextStyles() {
  const styles = parseTextStyles();
  if (!styles.length) throw new Error(`No @utility text styles found in ${DRYDOCK_CSS_PATH}`);

  const sizeKeys = new Set(STEPS);
  const lhKeys = new Set(unionKeys(lineHeight));
  const weightKeys = new Set(unionKeys(fontWeight));
  const ROLES = new Set(["display", "header", "body", "accent"]);
  const caseSeen = new Map();
  for (const st of styles) {
    if (!ROLES.has(st.role)) throw new Error(`text style "${st.name}": unknown family role "${st.role}"`);
    if (!sizeKeys.has(st.size)) throw new Error(`text style "${st.name}": size "${st.size}" isn't a step of the type ladder`);
    if (st.factor && !["display", "accent"].includes(st.factor)) throw new Error(`text style "${st.name}": unknown type factor "${st.factor}"`);
    if (st.lineHeight.token && !lhKeys.has(st.lineHeight.token)) throw new Error(`text style "${st.name}": line-height token "${st.lineHeight.token}" not in DrydockLineHeight`);
    if (!weightKeys.has(st.weight)) throw new Error(`text style "${st.name}": weight token "${st.weight}" not in DrydockFontWeight`);
    const c = caseName(st.name);
    if (caseSeen.has(c) && caseSeen.get(c) !== st.name) throw new Error(`DrydockTextStyle case collision: "${st.name}" and "${caseSeen.get(c)}" both -> ${c}`);
    caseSeen.set(c, st.name);
  }

  let s = HEADER("TextStyles.swift") + "import CoreGraphics\n\n";
  s += "/// A Drydock composite text style (`{role}-{size}[-{weight}]`), mirroring the\n";
  s += "/// @utility classes in src/drydock.css. Each case references the underlying\n";
  s += "/// font-size / line-height / weight tokens (resolved live per brand and density) —\n";
  s += "/// values are never baked, so a token change cascades to every style.\n";
  s += "public enum DrydockTextStyle: String, CaseIterable, Sendable {\n";
  s += enumCases(styles.map((st) => st.name));
  s += "\n    public enum Family: String, Sendable { case display, header, body, accent }\n\n";
  s += "    /// Where a style's line height comes from: the active density's line-height\n";
  s += "    /// (the default — `var(--dd-density-line-height)` on web) or a fixed token.\n";
  s += "    public enum LineHeight: Sendable, Equatable {\n        case density\n        case token(DrydockLineHeight)\n    }\n\n";

  const block = (doc, name, type, pick) => {
    let b = `    ${doc}\n    public var ${name}: ${type} {\n        switch self {\n`;
    for (const st of styles) b += `        case .${caseName(st.name)}: return ${pick(st)}\n`;
    return b + "        }\n    }\n\n";
  };
  s += block("/// The font-family role this style uses.", "family", "Family", (st) => `.${st.role}`);
  s += block("/// The type-ladder step this style is set at.", "size", "DrydockTypeSize", (st) => `.${caseName(st.size)}`);
  s += block(
    "/// The brand factor its size is multiplied by: display and accent styles, so each face fills the same space\n    /// in every brand (type-scale.mjs). `nil` for the rest.",
    "factor",
    "DrydockTypeFactor?",
    (st) => (st.factor ? `.${st.factor}` : "nil")
  );
  s += block("/// The line-height source this style references.", "lineHeight", "LineHeight", (st) =>
    st.lineHeight.density ? ".density" : `.token(.${caseName(st.lineHeight.token)})`
  );
  s += block("/// The font-weight token this style references.", "weight", "DrydockFontWeight", (st) => `.${caseName(st.weight)}`);
  s = s.replace(/\n\n$/, "\n") + "}\n\n";
  s += "public extension DrydockTextStyle {\n";
  s += "    /// The style's size in points for a brand: its step, × the brand's factor for display and accent.\n";
  s += "    func points(for brand: DrydockBrand) -> CGFloat {\n";
  s += "        size.points * (factor.map { brand.typeFactor($0) } ?? 1)\n    }\n}\n";
  return s;
}

// ---------------------------------------------------------------------------
// Verify parity against generated/drydock.css
// ---------------------------------------------------------------------------
function verify() {
  const cssPath = join(TOKENS_DIR, "..", "generated", "drydock.css");
  // --verify is asked for proof; with nothing to compare against, there is none.
  if (!existsSync(cssPath)) {
    console.error(`    ✗ ${cssPath} not found — run node build.mjs first.`);
    return false;
  }
  const css = readFileSync(cssPath, "utf-8");
  let mismatches = 0;
  let checked = 0;
  for (const b of BRAND_KEYS) {
    for (const t of THEME_KEYS) {
      const sel = `[data-brand="${b}"][data-theme="${t}"]`;
      const idx = css.indexOf(sel + " {");
      if (idx === -1) {
        console.error(`    ✗ ${sel} missing from drydock.css`);
        mismatches++;
        continue;
      }
      const block = css.slice(idx, css.indexOf("}", idx));
      for (const [vn, hex] of Object.entries(colorByCombo[`${b}|${t}`])) {
        const re = new RegExp(`--dd-${vn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}:\\s*([^;]+);`);
        const m = block.match(re);
        checked++;
        if (!m) {
          mismatches++;
          if (mismatches <= 20) console.error(`    ✗ ${b}/${t} --dd-${vn}: missing in css`);
          continue;
        }
        if (toHex(m[1]) !== hex) {
          mismatches++;
          if (mismatches <= 20) console.error(`    ✗ ${b}/${t} --dd-${vn}: css=${toHex(m[1])} swift=${hex}`);
        }
      }
    }
  }
  console.log(`  Parity: ${checked - mismatches}/${checked} color values match.`);
  if (checked === 0) {
    console.error("    ✗ No color values were checked (no brand × theme pair resolved any token), so nothing was proved.");
    return false;
  }
  return mismatches === 0;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
function main() {
  console.log("\n🛠  DrydockKit generator\n");
  console.log(`  tokens: ${TOKENS_DIR}\n  out:    ${OUT_DIR}\n`);
  mkdirSync(OUT_DIR, { recursive: true });

  const files = {
    "Colors.swift": emitColors(),
    "Spacing.swift": emitScale("Spacing.swift", "A spacing token (points). Brand-scoped.", "DrydockSpace", spacing),
    "Corners.swift": emitScale("Corners.swift", "A corner-radius token (points). Brand-scoped.", "DrydockCorner", corners),
    "Typography.swift": emitTypography(),
    "Density.swift": emitDensity(),
    "TextStyles.swift": emitTextStyles(),
  };
  for (const [name, src] of Object.entries(files)) {
    writeFileSync(join(OUT_DIR, name), src);
    console.log(`  ✓ ${name}`);
  }
  console.log(
    `\n  ${BRAND_KEYS.length} brands × ${THEME_KEYS.length} themes × ${colorVarOrder.length} color tokens = ${
      BRAND_KEYS.length * THEME_KEYS.length * colorVarOrder.length
    } resolved colors`
  );

  if (VERIFY) {
    console.log("\n  Verifying against generated/drydock.css …");
    if (!verify()) {
      console.error("\n✗ Parity check FAILED.\n");
      process.exit(1);
    }
    console.log("  ✓ Parity OK — Swift output matches drydock.css.\n");
  } else {
    console.log("");
  }
}

main();
