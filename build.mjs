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
import { MOBILE_QUERY, DENSITY_ORDER, indent, brandThemeVars, breakpointVars, brandScaleVars, densityVars } from "./drydock-css.mjs";
import { STEPS, factorVar, factorsFor, ladderPixels, typeVar } from "./type-scale.mjs";
import { writeTypeStyles } from "./scripts/build-type-styles.mjs";

const TOKENS_DIR = "./tokens";
const DIST_DIR = "./generated";

const tokens = loadTokens(TOKENS_DIR);
const R = createResolver(tokens);
const { brands, breakpoints, densities, themes } = tokens;

const brandKeys = Object.keys(brands); // loadAllInDir sorts → stable output
const themeKeys = Object.keys(themes);
const densityKeys = [
  ...DENSITY_ORDER.filter((k) => densities[k]),
  ...Object.keys(densities).filter((k) => !DENSITY_ORDER.includes(k)),
];

// An empty or partial set would still "build": CSS with no brand × theme blocks, or no density blocks, and
// Tailwind maps read from a theme or density that isn't there. Stop instead.
{
  const sameSet = (keys, want) => keys.length === want.length && want.every((k) => keys.includes(k));
  const problems = [];
  if (!sameSet(themeKeys, ["light", "dark"])) problems.push(`tokens/themes holds [${themeKeys.join(", ")}]; the build needs exactly light and dark`);
  if (!sameSet(densityKeys, DENSITY_ORDER)) problems.push(`tokens/density holds [${densityKeys.join(", ")}]; the build needs exactly ${DENSITY_ORDER.join(", ")}`);
  if (problems.length) {
    console.error("\n  ✗ Token set problems:");
    for (const p of problems) console.error(`    - ${p}`);
    console.error("\n❌ Build aborted — re-run node normalize.mjs on a complete Figma export.\n");
    process.exit(1);
  }
}

const cssKey = (k) => k.replace(/\s+/g, "-").toLowerCase();

// Tailwind v4's default container scale (--container-3xs … --container-7xl in tailwindcss/theme.css).
const TAILWIND_CONTAINER_KEYS = ["3xs", "2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl"];

// The type ladder (type-scale.mjs): one variable per size name, and each brand's display / accent factor.
const typeFactors = factorsFor(brandKeys);
const ladderVars = (bpKey) => {
  const px = ladderPixels(R, bpKey);
  return STEPS.map((step) => `${typeVar(step)}: ${px[step]}px;`);
};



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
      out.push(...indent(brandThemeVars(tokens, R, b, t)));
      out.push("}\n");
    }
  }

  // Type factors (type-scale.mjs) — theme-independent, so on the brand alone. A brand the build doesn't know
  // (a Builder brand) has none and falls back to 1 in the text styles.
  out.push("/* Type factors: a display / accent style is its step × these, so each face fills the same space (type-scale.mjs) */");
  for (const b of brandKeys) {
    out.push(`[data-brand="${b}"] {`);
    out.push(`  ${factorVar("display")}: ${typeFactors[b].display};`);
    out.push(`  ${factorVar("accent")}: ${typeFactors[b].accent};`);
    out.push("}");
  }
  out.push("");

  // Breakpoints — desktop is the default
  const desktopVars = breakpointVars(R, "desktop");
  if (desktopVars.length) {
    out.push(":root {");
    out.push(...indent(desktopVars));
    out.push("  /* The type ladder: one size per name, in every family (type-scale.mjs) */");
    out.push(...indent(ladderVars("desktop")));
    out.push("}\n");
  }

  if (breakpoints.mobile) {
    out.push(`${MOBILE_QUERY} {`);
    out.push("  :root {");
    out.push(...indent(breakpointVars(R, "mobile"), 4));
    out.push(...indent(ladderVars("mobile"), 4));
    out.push("  }");

    // [data-brand][data-theme] outranks :root, so mobile values must be
    // re-applied per brand at the same specificity. Each brand token aliases
    // a Breakpoint token, so resolve the brand's OWN chain in mobile mode
    // (Drydock display-default → display-lg → 56px), never the generic key.
    for (const b of brandKeys) {
      for (const t of themeKeys) {
        const vars = brandScaleVars(R, b, "mobile", "desktop");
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
    out.push(...indent(densityVars(R, d)));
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
  // v4 resolves max-w-* through --max-width-*, then --spacing-*, then --container-*, so the named spacing above
  // would turn max-w-md into the 16px spacing token. Keep Tailwind's container widths (max-w-md = 28rem), as v3
  // does for xs … 7xl (v3 has no 3xs / 2xs containers, so those two read spacing there). min-w-* and w-* stay on
  // spacing: that is what they are in v3.
  const maxWidth = {};
  for (const k of Object.keys(m.spacing)) if (TAILWIND_CONTAINER_KEYS.includes(k)) maxWidth[k] = `var(--container-${k})`;
  section("Max widths — Tailwind's container sizes, not the spacing tokens of the same name", "max-width", maxWidth);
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

  // Every custom property is `--dd-<name>: <value>;` with nothing in the value that could close it or reach out of it,
  // and every other line is one of the few this build writes: a value carrying a line break and a rule of its own after
  // it (`#f00;\n}\nhtml{background:url(…)}`) passed a check of the declarations alone (round 5).
  const DECLARATION = /^\s*--[a-z0-9*-]+:\s[^;{}@\\<>"]*;\s*$/;
  const SCOPE = /^\s*(?::root|(?:\[data-(?:brand="[a-z0-9-]+"|theme="(?:light|dark)"|density="(?:tight|normal|loose)")\])+)\s*\{\s*$/;
  const OTHER = /^\s*(?:\}|@media \(width < 48rem\) \{|@theme inline \{|)\s*$/;
  const plainLines = (text) => {
    let comment = false;
    return text.split("\n").filter((l) => {
      if (comment) {
        if (l.includes("*/")) comment = false;
        return l.includes("*/") && !/\*\/\s*$/.test(l);
      }
      if (/^\s*\/\*(?:(?!\*\/).)*\*\/\s*$/.test(l)) return false;
      if (/^\s*\/\*(?:(?!\*\/).)*$/.test(l)) return !(comment = true);
      return !(OTHER.test(l) || SCOPE.test(l) || (DECLARATION.test(l) && !/url\(|\/\*|\bimport\b|expression\(/i.test(l)));
    });
  };
  for (const [file, text] of [["drydock.css", css], ["tailwind.theme.css", themeCSS]]) {
    const bad = plainLines(text);
    if (bad.length) {
      console.error(`\n❌ Build aborted — generated/${file} would hold declarations that aren't plain token values:\n    ${bad.slice(0, 5).join("\n    ")}\n`);
      process.exit(1);
    }
  }

  writeFileSync(join(DIST_DIR, "drydock.css"), css);
  console.log("  ✓ generated/drydock.css");
  writeFileSync(join(DIST_DIR, "tailwind.preset.js"), preset);
  console.log("  ✓ generated/tailwind.preset.js");
  writeFileSync(join(DIST_DIR, "tailwind.theme.css"), themeCSS);
  console.log("  ✓ generated/tailwind.theme.css");
  console.log(`  ✓ src/styles/utilities.css (${writeTypeStyles(R)} text styles on the type ladder)`);

  console.log("\n✅ Build complete.\n");
}

main();
