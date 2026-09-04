#!/usr/bin/env node

/**
 * Drydock Build Script — tokens/ → generated/
 *
 *   generated/drydock.css          every --dd-* custom property, scoped to
 *                                  [data-brand][data-theme], :root breakpoints,
 *                                  and [data-density]
 *   generated/tailwind.preset.js   Tailwind v3 preset (for consumers still on v3)
 *   generated/tailwind.theme.css   Tailwind v4 `@theme inline` map, imported by
 *                                  src/drydock.css
 *
 * Usage:  node build.mjs
 *
 * Resolution rules live in drydock-tokens.mjs and are shared with
 * generate-drydock-swift.mjs, so web and native output always agree.
 *
 * Reference chains that stay LIVE in CSS (never baked):
 *   density spacing  --dd-density-sm      → var(--dd-space-xs)   (brand-scoped)
 *   density line-hgt --dd-density-line-height → var(--dd-lh-tight) (brand-scoped)
 * so `data-density` resolves through the active brand. Put data-density on the
 * same element as data-brand (or below it) — a density attribute ABOVE the
 * brand element would resolve against :root defaults instead.
 */

import { writeFileSync, mkdirSync } from "fs";
import { join } from "path";
import { loadTokens, createResolver, num, pct } from "./drydock-tokens.mjs";

const TOKENS_DIR = "./tokens";
const DIST_DIR = "./generated";
const MOBILE_QUERY = "@media (max-width: 768px)";
const DENSITY_ORDER = ["tight", "normal", "loose"];

const tokens = loadTokens(TOKENS_DIR);
const R = createResolver(tokens);
const { brands, breakpoints, densities, themes } = tokens;

const brandKeys = Object.keys(brands); // loadAllInDir sorts → stable output
const themeKeys = Object.keys(themes);
const densityKeys = [
  ...DENSITY_ORDER.filter((k) => densities[k]),
  ...Object.keys(densities).filter((k) => !DENSITY_ORDER.includes(k)),
];

const px = (v) => `${v}px`;
const cssKey = (k) => k.replace(/\s+/g, "-").toLowerCase();
const indent = (lines, n = 2) => lines.map((l) => " ".repeat(n) + l);

// ---------------------------------------------------------------------------
// Brand × theme block
// ---------------------------------------------------------------------------
function brandThemeVars(b, t) {
  const brandData = brands[b];
  const vars = [];
  for (const [vn, val] of Object.entries(R.colorVars(b, t))) vars.push(`--dd-${vn}: ${val};`);
  for (const [k, v] of Object.entries(brandData.typography || {})) vars.push(`--dd-font-${k}: '${v}', sans-serif;`);
  vars.push(...brandScaleVars(b, "desktop"));
  for (const [k, v] of Object.entries(R.brandOpacities(b))) vars.push(`--dd-opacity-${k}: ${v};`);
  return vars;
}

// ---------------------------------------------------------------------------
// Breakpoint vars (desktop = :root defaults, mobile = overrides)
// ---------------------------------------------------------------------------
function breakpointVars(bpKey, { corners = true, spacing = true } = {}) {
  const vars = [];
  if (corners) for (const [k, v] of Object.entries(R.breakpointScale(bpKey, "corners"))) vars.push(`--dd-corner-${k}: ${px(v)};`);
  if (spacing) for (const [k, v] of Object.entries(R.breakpointScale(bpKey, "spacing"))) vars.push(`--dd-space-${k}: ${px(v)};`);
  for (const [k, v] of Object.entries(R.breakpointScale(bpKey, "font-size"))) vars.push(`--dd-text-${cssKey(k)}: ${px(v)};`);
  for (const [k, v] of Object.entries(R.breakpointScale(bpKey, "font-weight"))) vars.push(`--dd-weight-${k}: ${v};`);
  for (const [k, v] of Object.entries(R.breakpointScale(bpKey, "line-height"))) vars.push(`--dd-lh-${k}: ${pct(v)};`);
  return vars;
}

const BRAND_SCALE_GROUPS = [
  ["corners", (k) => `--dd-corner-${k}`, px],
  ["spacing", (k) => `--dd-space-${k}`, px],
  ["font-size", (k) => `--dd-text-${cssKey(k)}`, px],
  ["line-height", (k) => `--dd-lh-${k}`, pct],
  ["font-weight", (k) => `--dd-weight-${k}`, String],
];

/**
 * A brand's size vars resolved for one breakpoint mode (follows each token's
 * breakpointRef). With `onlyIfChangedFrom`, emit just the tokens whose value
 * differs from that mode — the mobile brand block only needs to re-declare
 * what actually changes; everything else keeps the desktop brand value.
 */
function brandScaleVars(b, bpKey, onlyIfChangedFrom = null) {
  const vars = [];
  for (const [group, name, fmt] of BRAND_SCALE_GROUPS) {
    const scale = R.brandScale(b, group, bpKey);
    const base = onlyIfChangedFrom ? R.brandScale(b, group, onlyIfChangedFrom) : null;
    for (const [k, v] of Object.entries(scale)) {
      if (base && base[k] === v) continue;
      vars.push(`${name(k)}: ${fmt(v)};`);
    }
  }
  return vars;
}

// ---------------------------------------------------------------------------
// Density — live references into the brand's spacing / line-height tokens
// ---------------------------------------------------------------------------
function densityVars(d) {
  const vars = [];
  for (const [k, def] of Object.entries(R.densitySpacing(d))) {
    vars.push(def.spaceRef ? `--dd-density-${k}: var(--dd-space-${def.spaceRef});` : `--dd-density-${k}: ${px(num(def))};`);
  }
  const lh = R.densityLineHeight(d);
  if (lh) vars.push(lh.lineHeightRef ? `--dd-density-line-height: var(--dd-lh-${lh.lineHeightRef});` : `--dd-density-line-height: ${lh.value};`);
  return vars;
}

// ---------------------------------------------------------------------------
// drydock.css
// ---------------------------------------------------------------------------
function buildCSS() {
  const out = [];
  out.push("/* ================================================");
  out.push("   Drydock Design System — Generated CSS");
  out.push("   Do not edit manually. Run: node build.mjs");
  out.push("   ================================================ */\n");

  // Brand × theme
  for (const b of brandKeys) {
    for (const t of themeKeys) {
      out.push(`[data-brand="${b}"][data-theme="${t}"] {`);
      out.push(...indent(brandThemeVars(b, t)));
      out.push("}\n");
    }
  }

  // Breakpoints — desktop is the default
  const desktopVars = breakpointVars("desktop");
  if (desktopVars.length) {
    out.push(":root {");
    out.push(...indent(desktopVars));
    out.push("}\n");
  }

  if (breakpoints.mobile) {
    out.push(`${MOBILE_QUERY} {`);
    out.push("  :root {");
    out.push(...indent(breakpointVars("mobile"), 4));
    out.push("  }");

    // [data-brand][data-theme] outranks :root, so mobile values must be
    // re-applied per brand at the same specificity. Each brand token aliases
    // a Breakpoint token, so resolve the brand's OWN chain in mobile mode
    // (Drydock display-default → display-lg → 56px), never the generic key.
    for (const b of brandKeys) {
      for (const t of themeKeys) {
        const vars = brandScaleVars(b, "mobile", "desktop");
        if (!vars.length) continue;
        out.push(`  [data-brand="${b}"][data-theme="${t}"] {`);
        out.push(...indent(vars, 4));
        out.push("  }");
      }
    }
    out.push("}\n");
  }

  // Density modes (references resolve through the active brand, incl. mobile)
  for (const d of densityKeys) {
    out.push(`[data-density="${d}"] {`);
    out.push(...indent(densityVars(d)));
    out.push("}\n");
  }

  return out.join("\n");
}

// ---------------------------------------------------------------------------
// Shared Tailwind maps (v3 preset + v4 @theme)
// ---------------------------------------------------------------------------
function tailwindMaps() {
  const colors = {};
  for (const t of themeKeys) for (const vn of Object.keys(R.colorVars(brandKeys[0], t))) colors[vn] = `var(--dd-${vn})`;

  const spacing = {};
  for (const k of Object.keys(R.breakpointScale("desktop", "spacing"))) spacing[k] = `var(--dd-space-${k})`;
  const densitySpacing = {};
  const firstDensity = densityKeys[0];
  for (const k of Object.keys(R.densitySpacing(firstDensity))) densitySpacing[`density-${k}`] = `var(--dd-density-${k})`;

  const radius = {};
  const cornerKeys = new Set(Object.keys(R.breakpointScale("desktop", "corners")));
  for (const b of brandKeys) for (const k of Object.keys(R.brandScale(b, "corners"))) cornerKeys.add(k);
  for (const k of cornerKeys) radius[k] = `var(--dd-corner-${k})`;

  const fontFamily = { display: "var(--dd-font-display)", header: "var(--dd-font-header)", body: "var(--dd-font-body)", accent: "var(--dd-font-accent)" };

  const fontSize = {};
  for (const k of Object.keys(R.breakpointScale("desktop", "font-size"))) fontSize[cssKey(k)] = `var(--dd-text-${cssKey(k)})`;

  const fontWeight = {};
  for (const b of brandKeys) for (const k of Object.keys(R.brandScale(b, "font-weight"))) fontWeight[k] = `var(--dd-weight-${k})`;

  const lineHeight = {};
  for (const k of Object.keys(R.lineHeights(brandKeys[0]))) lineHeight[k] = `var(--dd-lh-${k})`;
  if (R.densityLineHeight(firstDensity)) lineHeight.density = "var(--dd-density-line-height)";

  return { colors, spacing, densitySpacing, radius, fontFamily, fontSize, fontWeight, lineHeight };
}

function buildTailwindPreset() {
  const m = tailwindMaps();
  const preset = {
    theme: {
      extend: {
        colors: m.colors,
        spacing: { ...m.spacing, ...m.densitySpacing },
        borderRadius: m.radius,
        fontFamily: m.fontFamily,
        fontSize: m.fontSize,
        fontWeight: m.fontWeight,
        lineHeight: m.lineHeight,
      },
    },
  };
  return `/** Drydock Tailwind Preset — Generated. Do not edit. */\nmodule.exports = ${JSON.stringify(preset, null, 2)};\n`;
}

function buildTailwindThemeCSS() {
  const m = tailwindMaps();
  const lines = [];
  const section = (title, prefix, map, reset) => {
    lines.push(`  /* ${title} */`);
    if (reset) lines.push(`  --${prefix}-*: initial;`);
    for (const [k, v] of Object.entries(map)) lines.push(`  --${prefix}-${k}: ${v};`);
    lines.push("");
  };
  lines.push("/* ================================================");
  lines.push("   Drydock — Tailwind v4 theme map (generated)");
  lines.push("   Do not edit manually. Run: node build.mjs");
  lines.push("   Imported by src/drydock.css after generated/drydock.css.");
  lines.push("   ================================================ */\n");
  lines.push("@theme inline {");
  section("Colors — Tailwind's default palette is disabled; only Drydock tokens exist", "color", m.colors, true);
  section("Spacing (x-axis / fixed)", "spacing", m.spacing);
  section("Density spacing (y-axis, follows data-density)", "spacing", m.densitySpacing);
  section("Border radius", "radius", m.radius);
  section("Font families", "font", m.fontFamily);
  section("Line heights (unitless; `leading-density` follows data-density)", "leading", m.lineHeight);
  while (lines[lines.length - 1] === "") lines.pop();
  lines.push("}\n");
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
function main() {
  console.log("\n🚢 Drydock Build\n");
  console.log(`  brands: ${brandKeys.join(", ")}`);
  console.log(`  themes: ${themeKeys.join(", ")} · density: ${densityKeys.join(", ")}\n`);

  mkdirSync(DIST_DIR, { recursive: true });

  const css = buildCSS();
  const preset = buildTailwindPreset();
  const themeCSS = buildTailwindThemeCSS();

  // The brand file bakes the desktop resolution of every alias; if following
  // the alias into the desktop breakpoint gives a different number, the brand
  // and breakpoint exports are from different moments — re-export both.
  for (const b of brandKeys) {
    for (const g of ["corners", "spacing", "font-size", "line-height", "font-weight"]) {
      const stored = R.brandScale(b, g), live = R.brandScale(b, g, "desktop");
      for (const k of Object.keys(stored)) if (stored[k] !== live[k]) R.warnings.push(`stale export: ${b} ${g}.${k} baked ${stored[k]} but breakpoint desktop resolves ${live[k]}`);
    }
  }

  if (R.warnings.length) {
    console.error("  ✗ Token resolution problems:");
    for (const w of R.warnings) console.error(`    - ${w}`);
    console.error("\n❌ Build aborted — fix the tokens (or the Figma export) and re-run.\n");
    process.exit(1);
  }

  writeFileSync(join(DIST_DIR, "drydock.css"), css);
  console.log("  ✓ generated/drydock.css");
  writeFileSync(join(DIST_DIR, "tailwind.preset.js"), preset);
  console.log("  ✓ generated/tailwind.preset.js");
  writeFileSync(join(DIST_DIR, "tailwind.theme.css"), themeCSS);
  console.log("  ✓ generated/tailwind.theme.css");

  console.log("\n✅ Build complete.\n");
}

main();
