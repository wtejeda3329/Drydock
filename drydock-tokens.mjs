/**
 * drydock-tokens.mjs — shared token loading + resolution.
 *
 * Used by build.mjs (web) and generate-drydock-swift.mjs (native) so both
 * outputs resolve every token through the SAME rules and can never disagree.
 *
 * Token shapes under tokens/ (written by normalize.mjs):
 *   primitives/colors.json   { group: { step: "#RRGGBB" | "rgba(...)" } }
 *   primitives/numbers.json  { "4-scale": { "300": 12, ... }, "opacity": { "25": 25, ... } }
 *   brands/<brand>.json      { name, colors: { key: BrandColor }, typography,
 *                              "font-weight" | "font-size" | "line-height" (percent) | corners | spacing:
 *                                { key: { value, breakpointRef? } }   ← alias into the Breakpoint scale
 *                              opacity: { key: { value (percent), numberRef? } } }
 *   themes/<theme>.json      { name, <section>: { key: Ref } }
 *   breakpoints/<bp>.json    { name, corners, spacing, "font-size", "line-height" (percent) }
 *   density/<mode>.json      { name, spacing: { key: { value, spaceRef } },
 *                              "line-height": { value (percent), lineHeightRef } }
 *
 *   BrandColor = { value, primitiveRef?, brandRef?, composed? }
 *   Ref        = { brandRef } | { primitiveRef } | { themeRef: "section.key" } | { value }
 *              | { composed: { color: Ref, opacity: OpacityRef } }      ← Figma composed color
 *   OpacityRef = { numberRef: "opacity.80" } | { brandOpacityRef: "primary-stroke" } | { value: 0..100 }
 *
 * Line heights and opacities are stored as Figma percentages (150, 25) and
 * exposed here as unitless multipliers (1.5, 0.25).
 */
export * from "./drydock-tokens-core.mjs";

import { readFileSync, readdirSync } from "fs";
import { join, basename } from "path";

export function readJSON(filepath) {
  return JSON.parse(readFileSync(filepath, "utf-8"));
}

export function loadAllInDir(dir) {
  const results = {};
  let files;
  try {
    files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  } catch {
    return results;
  }
  for (const file of files) results[basename(file, ".json")] = readJSON(join(dir, file));
  return results;
}

export function loadTokens(tokensDir) {
  return {
    primitiveColors: readJSON(join(tokensDir, "primitives/colors.json")),
    primitiveNumbers: readJSON(join(tokensDir, "primitives/numbers.json")),
    brands: loadAllInDir(join(tokensDir, "brands")),
    breakpoints: loadAllInDir(join(tokensDir, "breakpoints")),
    densities: loadAllInDir(join(tokensDir, "density")),
    themes: loadAllInDir(join(tokensDir, "themes")),
  };
}
