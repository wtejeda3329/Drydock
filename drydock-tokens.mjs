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

// ---------------------------------------------------------------------------
// Color math
// ---------------------------------------------------------------------------
export function parseColor(css) {
  const v = String(css).trim();
  if (v.startsWith("#")) {
    let h = v.slice(1);
    if (h.length === 3 || h.length === 4) h = h.split("").map((c) => c + c).join("");
    if (h.length !== 6 && h.length !== 8) throw new Error(`Bad hex: ${css}`);
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
    };
  }
  const m = v.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i);
  if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
  throw new Error(`Unrecognized color value: ${css}`);
}

export function formatColor({ r, g, b, a }) {
  const hh = (n) => Math.round(n).toString(16).padStart(2, "0").toUpperCase();
  if (a >= 0.999) return `#${hh(r)}${hh(g)}${hh(b)}`;
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${Math.round(a * 100) / 100})`;
}

/** Multiply a CSS color's alpha by `alpha` (0..1). */
export function applyAlpha(css, alpha) {
  const c = parseColor(css);
  return formatColor({ ...c, a: c.a * alpha });
}

/** Figma percentage (125) → unitless multiplier (1.25). */
export const pct = (v) => Number((v / 100).toFixed(4));

/** Number token value (accepts { value } objects or bare numbers). */
export const num = (d) => (d && typeof d === "object" ? d.value : d);

/**
 * CSS custom-property name for a semantic token. Avoids stutter:
 *   themed.primary-action     → primary-action
 *   text.text-primary         → text-primary
 *   status.success            → status-success
 */
export function varNameFor(section, tokenKey) {
  if (section === "themed") return tokenKey;
  if (tokenKey.startsWith(section)) return tokenKey;
  return `${section}-${tokenKey}`;
}

// ---------------------------------------------------------------------------
// Resolver
// ---------------------------------------------------------------------------
export function createResolver(tokens) {
  const { primitiveColors, primitiveNumbers, brands, breakpoints, densities, themes } = tokens;
  const warnings = [];
  const warn = (m) => {
    if (!warnings.includes(m)) warnings.push(m);
  };

  function resolvePrimitiveColor(ref) {
    let cur = primitiveColors;
    for (const p of ref.split(".")) cur = cur?.[p];
    if (cur == null) warn(`primitive color not found: ${ref}`);
    return cur ?? null;
  }

  function resolveNumberRef(ref) {
    const [group, ...rest] = ref.split(".");
    const v = primitiveNumbers?.[group]?.[rest.join(".")];
    if (v === undefined) warn(`primitive number not found: ${ref}`);
    return v ?? null;
  }

  /** OpacityRef → 0..1 */
  function resolveOpacity(ref, brandData) {
    if (!ref) return 1;
    if (ref.numberRef) {
      const v = resolveNumberRef(ref.numberRef);
      return v == null ? 1 : v / 100;
    }
    if (ref.brandOpacityRef) {
      const e = brandData?.opacity?.[ref.brandOpacityRef];
      if (!e) {
        warn(`brand opacity not found: ${ref.brandOpacityRef} (${brandData?.name})`);
        return 1;
      }
      const v = e.numberRef ? resolveNumberRef(e.numberRef) ?? num(e) : num(e);
      return v / 100;
    }
    if (ref.value !== undefined) return ref.value / 100;
    return 1;
  }

  function resolveBrandColor(brandData, key, depth = 0) {
    const e = brandData?.colors?.[key];
    if (!e) {
      warn(`brand color not found: ${key} (${brandData?.name})`);
      return null;
    }
    if (e.composed) return resolveComposed(e.composed, brandData, null, depth + 1);
    return e.value ?? null;
  }

  function resolveComposed(c, brandData, themeData, depth) {
    const base = resolveRef(c.color, brandData, themeData, depth + 1);
    if (base == null) return null;
    return applyAlpha(base, resolveOpacity(c.opacity, brandData));
  }

  function resolveRef(ref, brandData, themeData, depth = 0) {
    if (!ref || typeof ref !== "object") return null;
    if (depth > 24) {
      warn(`reference cycle: ${JSON.stringify(ref)}`);
      return null;
    }
    if (ref.composed) return resolveComposed(ref.composed, brandData, themeData, depth);
    if (ref.brandRef) return resolveBrandColor(brandData, ref.brandRef, depth);
    if (ref.primitiveRef) return resolvePrimitiveColor(ref.primitiveRef);
    if (ref.themeRef) {
      const [section, ...rest] = ref.themeRef.split(".");
      const key = rest.join(".");
      const target = themeData?.[section]?.[key];
      if (!target) {
        warn(`theme ref not found: ${ref.themeRef}`);
        return null;
      }
      return resolveSemanticToken(target, section, key, brandData, themeData, depth + 1);
    }
    if (ref.value !== undefined) return ref.value;
    return null;
  }

  function resolveSemanticToken(def, section, key, brandData, themeData, depth = 0) {
    // Legacy quirk: a "themed" token exported as a bare value takes the brand's
    // same-named color (Figma used to bake brand-varying accents as values).
    if (section === "themed" && def?.value !== undefined && !def.composed && brandData?.colors?.[key]) {
      return resolveBrandColor(brandData, key, depth);
    }
    return resolveRef(def, brandData, themeData, depth);
  }

  /** Ordered { varName: cssColor } for one brand × theme. */
  function colorVars(brandKey, themeKey) {
    const brandData = brands[brandKey];
    const themeData = themes[themeKey];
    const out = {};
    for (const [section, toks] of Object.entries(themeData)) {
      if (section === "name" || typeof toks !== "object") continue;
      for (const [key, def] of Object.entries(toks)) {
        const v = resolveSemanticToken(def, section, key, brandData, themeData);
        if (v != null) out[varNameFor(section, key)] = v;
        else warn(`unresolved token: ${brandKey}/${themeKey} ${section}.${key}`);
      }
    }
    return out;
  }

  // --- numeric scales -----------------------------------------------------
  const scaleOf = (obj) => {
    const o = {};
    for (const [k, d] of Object.entries(obj || {})) o[k] = num(d);
    return o;
  };
  const breakpointScale = (bpKey, group) => scaleOf(breakpoints[bpKey]?.[group]);

  /**
   * A brand's scale for one breakpoint mode. Tokens that alias a Breakpoint
   * token (`breakpointRef`) follow that alias into the requested mode — so
   * Drydock's display-default (→ display-lg) is 84 on desktop and 56 on
   * mobile, exactly as Figma resolves it. Direct values stay fixed.
   * With no bpKey the stored (desktop-baked) value is returned.
   */
  function brandScale(brandKey, group, bpKey = null) {
    const o = {};
    for (const [k, d] of Object.entries(brands[brandKey]?.[group] || {})) {
      const stored = num(d);
      if (bpKey && d?.breakpointRef) {
        const target = breakpoints[bpKey]?.[group]?.[d.breakpointRef];
        if (target === undefined) warn(`brand ${brandKey} ${group}.${k} → breakpoint ${bpKey}.${group}.${d.breakpointRef} not found`);
        o[k] = target === undefined ? stored : num(target);
      } else {
        o[k] = stored;
      }
    }
    return o;
  }

  /** Line heights as unitless multipliers: breakpoint defaults, brand picks override. */
  function lineHeights(brandKey, bpKey = "desktop") {
    const o = {};
    for (const [k, v] of Object.entries(breakpointScale(bpKey, "line-height"))) o[k] = pct(v);
    if (brandKey) for (const [k, v] of Object.entries(brandScale(brandKey, "line-height"))) o[k] = pct(v);
    return o;
  }

  /** Brand opacity ingredients as 0..1. */
  function brandOpacities(brandKey) {
    const o = {};
    for (const [k, e] of Object.entries(brands[brandKey]?.opacity || {})) {
      const v = e?.numberRef ? resolveNumberRef(e.numberRef) ?? num(e) : num(e);
      o[k] = v / 100;
    }
    return o;
  }

  /** Density spacing: { key: { value, spaceRef } } */
  const densitySpacing = (densityKey) => densities[densityKey]?.spacing || {};
  /** Density line height: { value (multiplier), lineHeightRef } */
  function densityLineHeight(densityKey) {
    const lh = densities[densityKey]?.["line-height"];
    if (!lh) return null;
    return { value: pct(num(lh)), lineHeightRef: lh.lineHeightRef };
  }

  return {
    warnings,
    resolvePrimitiveColor,
    resolveNumberRef,
    resolveOpacity,
    resolveBrandColor,
    resolveRef,
    resolveSemanticToken,
    colorVars,
    breakpointScale,
    brandScale,
    lineHeights,
    brandOpacities,
    densitySpacing,
    densityLineHeight,
  };
}
