#!/usr/bin/env node

/**
 * Drydock Build Script
 *
 * Reads normalized tokens from ./tokens and generates:
 *   1. dist/drydock.css        — All CSS custom properties, scoped to data attributes
 *   2. dist/tailwind.preset.js — Tailwind preset mapping custom properties to utilities
 *
 * Usage:
 *   node build.mjs
 */

import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "fs";
import { join, basename } from "path";

const TOKENS_DIR = "./tokens";
const DIST_DIR = "./dist";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function readJSON(filepath) {
  return JSON.parse(readFileSync(filepath, "utf-8"));
}

function loadAllInDir(dir) {
  const results = {};
  let files;
  try {
    files = readdirSync(dir).filter((f) => f.endsWith(".json"));
  } catch {
    return results;
  }
  for (const file of files) {
    const key = basename(file, ".json");
    results[key] = readJSON(join(dir, file));
  }
  return results;
}

// ---------------------------------------------------------------------------
// Load all token layers
// ---------------------------------------------------------------------------
const primitiveColors = readJSON(join(TOKENS_DIR, "primitives/colors.json"));
const primitiveNumbers = readJSON(join(TOKENS_DIR, "primitives/numbers.json"));
const brands = loadAllInDir(join(TOKENS_DIR, "brands"));
const breakpoints = loadAllInDir(join(TOKENS_DIR, "breakpoints"));
const themes = loadAllInDir(join(TOKENS_DIR, "themes"));

// ---------------------------------------------------------------------------
// Resolution: resolve a primitive color ref like "grey.800" → "#1D2939"
// ---------------------------------------------------------------------------
function resolvePrimitiveColor(ref) {
  const parts = ref.split(".");
  let current = primitiveColors;
  for (const p of parts) {
    current = current?.[p];
  }
  return current || null;
}

// ---------------------------------------------------------------------------
// Resolution: resolve a brand color key → final hex value
// ---------------------------------------------------------------------------
function resolveBrandColor(brandData, colorKey) {
  const entry = brandData.colors[colorKey];
  if (!entry) return null;
  return entry.value; // Brand tokens always carry their resolved value
}

// ---------------------------------------------------------------------------
// Resolution: resolve a full semantic token → final CSS value
// Handles brandRef, primitiveRef, themeRef, direct value
// ---------------------------------------------------------------------------
function resolveSemanticToken(token, section, brandData, themeData) {
  if (!token || typeof token !== "object") return null;

  if (token.brandRef) {
    return resolveBrandColor(brandData, token.brandRef);
  }

  if (token.primitiveRef) {
    return resolvePrimitiveColor(token.primitiveRef);
  }

  if (token.themeRef) {
    // e.g. "text.text-primary" → look up themeData.text["text-primary"]
    const parts = token.themeRef.split(".");
    const targetSection = parts[0];
    const targetKey = parts.slice(1).join(".");
    const target = themeData[targetSection]?.[targetKey];
    if (target) {
      return resolveSemanticToken(target, targetSection, brandData, themeData);
    }
    return null;
  }

  if (token.value !== undefined) {
    // For tokens in the "themed" section, check if the brand has an override
    // This handles accents which Figma exports as direct values but vary per brand
    if (section === "themed") {
      // We need the token key to look it up in brand — caller handles this
      return token.value;
    }
    return token.value;
  }

  return null;
}

// ---------------------------------------------------------------------------
// Generate CSS for one brand × theme combination
// ---------------------------------------------------------------------------
function generateBrandThemeCSS(brandKey, themeKey) {
  const brandData = brands[brandKey];
  const themeData = themes[themeKey];
  if (!brandData || !themeData) return "";

  const vars = [];

  // Semantic color tokens
  for (const [section, tokens] of Object.entries(themeData)) {
    if (section === "name" || typeof tokens !== "object") continue;

    for (const [tokenKey, tokenDef] of Object.entries(tokens)) {
      // For "themed" section tokens with direct values, check brand overrides
      let value;
      if (
        section === "themed" &&
        tokenDef.value !== undefined &&
        brandData.colors[tokenKey]
      ) {
        // Use brand's value instead of the baked-in export value
        value = brandData.colors[tokenKey].value;
      } else {
        value = resolveSemanticToken(
          tokenDef,
          section,
          brandData,
          themeData
        );
      }

      if (value !== null && value !== undefined) {
        // Clean variable name: avoid stutter like "text-text-primary"
        let varName;
        if (section === "themed") {
          // "themed" is not a useful prefix — drop it entirely
          varName = tokenKey;
        } else if (tokenKey.startsWith(section)) {
          // Token already contains section name (e.g. section "text", key "text-primary")
          varName = tokenKey;
        } else {
          varName = `${section}-${tokenKey}`;
        }
        vars.push(`  --dd-${varName}: ${value};`);
      }
    }
  }

  // Brand typography (font families)
  for (const [key, value] of Object.entries(brandData.typography || {})) {
    vars.push(`  --dd-font-${key}: '${value}', sans-serif;`);
  }

  return vars.join("\n");
}

// ---------------------------------------------------------------------------
// Generate CSS for one breakpoint
// ---------------------------------------------------------------------------
function generateBreakpointCSS(bpKey) {
  const bp = breakpoints[bpKey];
  if (!bp) return "";

  const vars = [];

  // Corners
  for (const [key, def] of Object.entries(bp.corners || {})) {
    const val = typeof def === "object" ? def.value : def;
    vars.push(`  --dd-corner-${key}: ${val}px;`);
  }

  // Spacing
  for (const [key, def] of Object.entries(bp.spacing || {})) {
    const val = typeof def === "object" ? def.value : def;
    vars.push(`  --dd-space-${key}: ${val}px;`);
  }

  // Font sizes
  for (const [key, def] of Object.entries(bp["font-size"] || {})) {
    const val = typeof def === "object" ? def.value : def;
    const cssKey = key.replace(/\s+/g, "-").toLowerCase();
    vars.push(`  --dd-text-${cssKey}: ${val}px;`);
  }

  // Font weights
  for (const [key, def] of Object.entries(bp["font-weight"] || {})) {
    const val = typeof def === "object" ? def.value : def;
    vars.push(`  --dd-weight-${key}: ${val};`);
  }

  // Line heights
  for (const [key, def] of Object.entries(bp["line-height"] || {})) {
    const val = typeof def === "object" ? def.value : def;
    vars.push(`  --dd-lh-${key}: ${val}px;`);
  }

  return vars.join("\n");
}

// ---------------------------------------------------------------------------
// Build the full CSS file
// ---------------------------------------------------------------------------
function buildCSS() {
  const lines = [];

  lines.push("/* ================================================");
  lines.push("   Drydock Design System — Generated CSS");
  lines.push("   Do not edit manually. Run: node build.mjs");
  lines.push("   ================================================ */\n");

  // --- Brand × Theme combinations ---
  const brandKeys = Object.keys(brands);
  const themeKeys = Object.keys(themes);

  for (const brandKey of brandKeys) {
    for (const themeKey of themeKeys) {
      const selector = `[data-brand="${brandKey}"][data-theme="${themeKey}"]`;
      const vars = generateBrandThemeCSS(brandKey, themeKey);
      if (vars) {
        lines.push(`${selector} {`);
        lines.push(vars);
        lines.push("}\n");
      }
    }
  }

  // --- Breakpoints ---
  // Desktop is the default (mobile-first is standard, but since your Figma
  // uses desktop-first with mobile overrides, we'll match that)
  const desktopVars = generateBreakpointCSS("desktop");
  if (desktopVars) {
    lines.push(":root {");
    lines.push(desktopVars);
    lines.push("}\n");
  }

  const mobileVars = generateBreakpointCSS("mobile");
  if (mobileVars) {
    lines.push("@media (max-width: 768px) {");
    lines.push("  :root {");
    // Re-indent
    lines.push(
      mobileVars
        .split("\n")
        .map((l) => "  " + l)
        .join("\n")
    );
    lines.push("  }");
    lines.push("}\n");
  }

  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Build the Tailwind preset
// ---------------------------------------------------------------------------
function buildTailwindPreset() {
  // Collect all semantic color tokens and map to CSS vars
  // Flat namespace so Tailwind utilities read cleanly:
  //   text-text-primary, bg-surface-elevation-0, border-stroke-primary
  const colors = {};
  for (const themeData of Object.values(themes)) {
    for (const [section, tokens] of Object.entries(themeData)) {
      if (section === "name" || typeof tokens !== "object") continue;
      for (const tokenKey of Object.keys(tokens)) {
        let varName;
        if (section === "themed") {
          varName = tokenKey;
        } else if (tokenKey.startsWith(section)) {
          varName = tokenKey;
        } else {
          varName = `${section}-${tokenKey}`;
        }
        colors[varName] = `var(--dd-${varName})`;
      }
    }
  }

  // Spacing from CSS vars
  const spacingKeys = Object.keys(
    breakpoints.desktop?.spacing || {}
  );
  const spacing = {};
  for (const key of spacingKeys) {
    spacing[key] = `var(--dd-space-${key})`;
  }

  // Border radius from CSS vars
  const cornerKeys = Object.keys(
    breakpoints.desktop?.corners || {}
  );
  const borderRadius = {};
  for (const key of cornerKeys) {
    borderRadius[key] = `var(--dd-corner-${key})`;
  }

  // Font families
  const fontFamily = {
    display: "var(--dd-font-display)",
    header: "var(--dd-font-header)",
    caption: "var(--dd-font-caption)",
  };

  // Font sizes
  const fontSizeKeys = Object.keys(
    breakpoints.desktop?.["font-size"] || {}
  );
  const fontSize = {};
  for (const key of fontSizeKeys) {
    const cssKey = key.replace(/\s+/g, "-").toLowerCase();
    fontSize[cssKey] = `var(--dd-text-${cssKey})`;
  }

  // Font weights
  const weightKeys = Object.keys(
    breakpoints.desktop?.["font-weight"] || {}
  );
  const fontWeight = {};
  for (const key of weightKeys) {
    fontWeight[key] = `var(--dd-weight-${key})`;
  }

  const preset = {
    theme: {
      extend: {
        colors,
        spacing,
        borderRadius,
        fontFamily,
        fontSize,
        fontWeight,
      },
    },
  };

  return `/** Drydock Tailwind Preset — Generated. Do not edit. */\nmodule.exports = ${JSON.stringify(preset, null, 2)};\n`;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
function main() {
  console.log("\n🚢 Drydock Build\n");

  mkdirSync(DIST_DIR, { recursive: true });

  // Build CSS
  const css = buildCSS();
  writeFileSync(join(DIST_DIR, "drydock.css"), css);
  console.log("  ✓ dist/drydock.css");

  // Build Tailwind preset
  const preset = buildTailwindPreset();
  writeFileSync(join(DIST_DIR, "tailwind.preset.js"), preset);
  console.log("  ✓ dist/tailwind.preset.js");

  console.log("\n✅ Build complete.\n");
}

main();
