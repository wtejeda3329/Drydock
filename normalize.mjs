#!/usr/bin/env node

/**
 * Drydock Token Normalizer
 *
 * Transforms raw Figma variable exports into clean, structured token files
 * that the Drydock build system consumes.
 *
 * Usage:
 *   node normalize.mjs --input ./figma-export --output ./tokens
 *
 * Input: The 9 JSON files from Figma's variable export:
 *   - All_Primitive_Colors_tokens.json
 *   - All_Primitive_Numbers_tokens.json
 *   - Lyfeboat_tokens.json, Swaytide_tokens.json, CombJelly_tokens.json
 *   - Desktop_tokens.json, Mobile_tokens.json
 *   - Light_tokens.json, Dark_tokens.json
 *
 * Output: Normalized token files in /tokens:
 *   primitives/colors.json    — Hex values grouped by palette
 *   primitives/numbers.json   — Number scale as key→px map
 *   brands/<name>.json        — Brand colors (refs to primitives) + typography
 *   breakpoints/<name>.json   — Responsive tokens (refs to primitive numbers)
 *   themes/<name>.json        — Semantic tokens (refs to brand or primitives)
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "fs";
import { join, resolve } from "path";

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
  const dir = filepath.substring(0, filepath.lastIndexOf("/"));
  mkdirSync(dir, { recursive: true });
  writeFileSync(filepath, JSON.stringify(data, null, 2) + "\n");
}

function findFile(dir, pattern) {
  const files = readdirSync(dir);
  // Normalize both the filename and pattern by stripping underscores, spaces, dots, and dashes
  const normalize = (s) => s.toLowerCase().replace(/[\s_.\-]/g, "");
  const match = files.find((f) => normalize(f).includes(normalize(pattern)));
  if (!match) {
    console.error(`  ⚠  Could not find file matching "${pattern}" in ${dir}`);
    return null;
  }
  return join(dir, match);
}

/** Convert Figma color $value object to hex or rgba string */
function figmaColorToCSS(val) {
  if (typeof val === "string") return val; // Already a string (e.g., Figma reference)
  const hex = val.hex;
  const alpha = val.alpha;
  if (alpha !== undefined && alpha !== null && Math.abs(alpha - 1) > 0.001) {
    // Has meaningful alpha — output as rgba
    const r = Math.round(val.components[0] * 255);
    const g = Math.round(val.components[1] * 255);
    const b = Math.round(val.components[2] * 255);
    const a = Math.round(alpha * 100) / 100;
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }
  return `#${hex.replace("#", "")}`;
}

/**
 * Normalize a Figma alias target name into a clean dot-separated key.
 *   "Orange/4"       → "orange.4"
 *   "B&W/White"      → "bw.white"
 *   "B&W/Off-White"  → "bw.off-white"
 *   "Grey/800"       → "grey.800"
 *   "Colors/Primary"           → "primary"           (strip Colors/ prefix)
 *   "Colors/Primary-Accent"    → "primary-accent"
 *   "Colors/PrimaryDark"       → "primary-dark"
 */
function normalizeAliasName(name) {
  return name
    .replace(/^Colors\//, "") // Strip "Colors/" prefix (brand-layer refs)
    .replace(/B&W/g, "bw") // B&W → bw
    .replace(/\//g, ".") // Slashes → dots
    .replace(/([a-z])([A-Z])/g, "$1-$2") // camelCase → kebab-case
    .toLowerCase();
}

/** Kebab-case a token name */
function kebab(name) {
  return name
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/\s+/g, "-")
    .toLowerCase();
}

// ---------------------------------------------------------------------------
// 1. Normalize Primitive Colors
// ---------------------------------------------------------------------------
function normalizePrimitiveColors(inputPath) {
  console.log("  → Primitive Colors");
  const raw = readJSON(inputPath);
  const result = {};

  for (const [groupName, groupData] of Object.entries(raw)) {
    if (groupName === "$extensions") continue;
    const groupKey = groupName.replace(/B&W/g, "bw").toLowerCase();
    result[groupKey] = {};

    for (const [tokenName, tokenData] of Object.entries(groupData)) {
      if (tokenName === "$extensions" || !tokenData.$type) continue;
      const key = kebab(tokenName);
      result[groupKey][key] = figmaColorToCSS(tokenData.$value);
    }
  }

  return result;
}

// ---------------------------------------------------------------------------
// 2. Normalize Primitive Numbers
// ---------------------------------------------------------------------------
function normalizePrimitiveNumbers(inputPath) {
  console.log("  → Primitive Numbers");
  const raw = readJSON(inputPath);
  const result = {};

  for (const [tokenName, tokenData] of Object.entries(raw)) {
    if (tokenName === "$extensions" || !tokenData.$type) continue;
    result[tokenName] = tokenData.$value;
  }

  return result;
}

// ---------------------------------------------------------------------------
// 3. Normalize Brand files
// ---------------------------------------------------------------------------
function normalizeBrand(inputPath) {
  const raw = readJSON(inputPath);
  const brandName = raw.$extensions?.["com.figma.modeName"] || "Unknown";
  console.log(`  → Brand: ${brandName}`);

  const colors = {};
  for (const [tokenName, tokenData] of Object.entries(raw.Colors || {})) {
    if (tokenName === "$extensions" || !tokenData.$type) continue;

    const key = kebab(tokenName);
    const resolvedValue = figmaColorToCSS(tokenData.$value);
    const alias = tokenData.$extensions?.["com.figma.aliasData"];

    if (alias) {
      const ref = normalizeAliasName(alias.targetVariableName);
      colors[key] = { value: resolvedValue, primitiveRef: ref };
    } else {
      colors[key] = { value: resolvedValue };
    }
  }

  const typography = {};
  const typefaces = raw.Typography?.Typefaces || {};
  for (const [tokenName, tokenData] of Object.entries(typefaces)) {
    if (tokenName === "$extensions" || !tokenData.$type) continue;
    // "Typeface-Display" → "display", "Typeface-Header" → "header"
    const key = kebab(tokenName).replace("typeface-", "");
    typography[key] = tokenData.$value;
  }

  return { name: brandName, colors, typography };
}

// ---------------------------------------------------------------------------
// 4. Normalize Breakpoint files
// ---------------------------------------------------------------------------
function normalizeBreakpoint(inputPath) {
  const raw = readJSON(inputPath);
  const modeName = raw.$extensions?.["com.figma.modeName"] || "Unknown";
  console.log(`  → Breakpoint: ${modeName}`);

  function processNumberGroup(group) {
    const result = {};
    for (const [tokenName, tokenData] of Object.entries(group || {})) {
      if (tokenName === "$extensions" || !tokenData.$type) continue;
      const key = kebab(tokenName);
      const alias = tokenData.$extensions?.["com.figma.aliasData"];

      if (alias) {
        result[key] = {
          value: tokenData.$value,
          numberRef: alias.targetVariableName,
        };
      } else {
        result[key] = { value: tokenData.$value };
      }
    }
    return result;
  }

  const output = {
    name: modeName,
    corners: processNumberGroup(raw.Corners),
    spacing: processNumberGroup(raw.Spacing),
  };

  // Typography sub-groups
  const typo = raw.Typography || {};
  if (typo["Font Size"]) output["font-size"] = processNumberGroup(typo["Font Size"]);
  if (typo["Font Weight"]) output["font-weight"] = processNumberGroup(typo["Font Weight"]);
  if (typo["Line Height"]) output["line-height"] = processNumberGroup(typo["Line Height"]);

  return output;
}

// ---------------------------------------------------------------------------
// 5. Normalize Theme files (Light/Dark)
// ---------------------------------------------------------------------------
function normalizeTheme(inputPath) {
  const raw = readJSON(inputPath);
  const modeName = raw.$extensions?.["com.figma.modeName"] || "Unknown";
  console.log(`  → Theme: ${modeName}`);

  const output = { name: modeName };

  const semanticRoot = raw.SemanticColors || {};

  for (const [sectionName, sectionData] of Object.entries(semanticRoot)) {
    if (sectionName === "$extensions") continue;
    const sectionKey = kebab(sectionName);
    output[sectionKey] = {};

    for (const [tokenName, tokenData] of Object.entries(sectionData)) {
      if (tokenName === "$extensions" || !tokenData.$type) continue;
      const key = kebab(tokenName);
      const alias = tokenData.$extensions?.["com.figma.aliasData"];
      const rawValue = tokenData.$value;

      if (alias) {
        const targetName = alias.targetVariableName;
        // Determine if this references a Brand color or a Primitive color
        if (targetName.startsWith("Colors/")) {
          // Brand-layer reference: "Colors/PrimaryDark" → brand color "primary-dark"
          output[sectionKey][key] = {
            brandRef: normalizeAliasName(targetName),
          };
        } else {
          // Primitive-layer reference: "Grey/800" → primitive color "grey.800"
          output[sectionKey][key] = {
            primitiveRef: normalizeAliasName(targetName),
          };
        }
      } else if (typeof rawValue === "string" && rawValue.startsWith("{")) {
        // Figma internal reference like "{SemanticColors.Text.Text-Primary}"
        const refPath = rawValue
          .replace(/^\{/, "")
          .replace(/\}$/, "")
          .replace("SemanticColors.", "")
          .split(".")
          .map(kebab)
          .join(".");
        output[sectionKey][key] = { themeRef: refPath };
      } else {
        // Direct value (accents, links, transparents, scrim)
        output[sectionKey][key] = { value: figmaColorToCSS(rawValue) };
      }
    }
  }

  return output;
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

  mkdirSync(OUTPUT_DIR, { recursive: true });

  // --- Primitives ---
  console.log("Primitives:");
  const colorsFile = findFile(INPUT_DIR, "Primitive_Colors");
  const numbersFile = findFile(INPUT_DIR, "Primitive_Numbers");

  if (colorsFile) {
    const colors = normalizePrimitiveColors(colorsFile);
    writeJSON(join(OUTPUT_DIR, "primitives/colors.json"), colors);
  }

  if (numbersFile) {
    const numbers = normalizePrimitiveNumbers(numbersFile);
    writeJSON(join(OUTPUT_DIR, "primitives/numbers.json"), numbers);
  }

  // --- Brands ---
  console.log("\nBrands:");
  const brandPatterns = ["Lyfeboat", "Swaytide", "CombJelly"];
  for (const pattern of brandPatterns) {
    const file = findFile(INPUT_DIR, `${pattern}_tokens`);
    if (file) {
      const brand = normalizeBrand(file);
      writeJSON(
        join(OUTPUT_DIR, `brands/${brand.name.toLowerCase()}.json`),
        brand
      );
    }
  }

  // --- Breakpoints ---
  console.log("\nBreakpoints:");
  for (const pattern of ["Desktop", "Mobile"]) {
    const file = findFile(INPUT_DIR, `${pattern}_tokens`);
    if (file) {
      const bp = normalizeBreakpoint(file);
      writeJSON(
        join(OUTPUT_DIR, `breakpoints/${bp.name.toLowerCase()}.json`),
        bp
      );
    }
  }

  // --- Themes ---
  console.log("\nThemes:");
  for (const pattern of ["Light", "Dark"]) {
    const file = findFile(INPUT_DIR, `${pattern}_tokens`);
    if (file) {
      const theme = normalizeTheme(file);
      writeJSON(
        join(OUTPUT_DIR, `themes/${theme.name.toLowerCase()}.json`),
        theme
      );
    }
  }

  console.log(`\n✅ Done. Normalized tokens written to ${OUTPUT_DIR}\n`);
}

main();
