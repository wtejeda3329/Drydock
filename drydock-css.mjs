/**
 * Drydock CSS builders — the pure half of build.mjs. Every function takes the
 * loaded token set and its resolver explicitly, so the site's Builder can
 * generate a custom brand's `[data-brand][data-theme]` blocks in the browser
 * with the same code that writes generated/drydock.css.
 */
import { num, pct } from "./drydock-tokens-core.mjs";

// Below Tailwind's `md` (48rem = 768px), the same line the components switch on (useMediaQuery's PHONE_QUERY):
// at exactly 768 the sizes are desktop, like the layout (Tej, 2026-12-11; it was `max-width: 768px`).
export const MOBILE_QUERY = "@media (width < 48rem)";
export const DENSITY_ORDER = ["tight", "normal", "loose"];

const px = (v) => `${v}px`;
// A token's name and a typeface's name are written into the stylesheet as they are, so neither may hold what would
// end the declaration and start another (a quote, ;, }, url(…)): a Figma variable or a pull request could otherwise
// add rules, or a request to another site, to the CSS every app loads (the security reviews, 2026-12-17). The six
// brands' faces and all 84 of the Builder's fit.
const FONT_NAME = /^[A-Za-z0-9][A-Za-z0-9 .&+-]{0,63}$/;
export function fontName(v) {
  if (typeof v !== "string" || !FONT_NAME.test(v)) throw new Error(`not a typeface name: ${JSON.stringify(v)}`);
  return v;
}
const cssKey = (k) => k.replace(/\s+/g, "-").toLowerCase();
export const indent = (lines, n = 2) => lines.map((l) => " ".repeat(n) + l);

export const BRAND_SCALE_GROUPS = [
  ["corners", (k) => `--dd-corner-${k}`, px],
  ["spacing", (k) => `--dd-space-${k}`, px],
  ["font-size", (k) => `--dd-text-${cssKey(k)}`, px],
  ["line-height", (k) => `--dd-lh-${k}`, pct],
  ["font-weight", (k) => `--dd-weight-${k}`, String],
];

// ---------------------------------------------------------------------------
// Brand × theme block
// ---------------------------------------------------------------------------
export function brandThemeVars(tokens, R, b, t) {
  const brandData = tokens.brands[b];
  const vars = [];
  for (const [vn, val] of Object.entries(R.colorVars(b, t))) vars.push(`--dd-${vn}: ${val};`);
  for (const [k, v] of Object.entries(brandData.typography || {})) vars.push(`--dd-font-${k}: '${fontName(v)}', sans-serif;`);
  vars.push(...brandScaleVars(R, b, "desktop"));
  for (const [k, v] of Object.entries(R.brandOpacities(b))) vars.push(`--dd-opacity-${k}: ${v};`);
  return vars;
}

// ---------------------------------------------------------------------------
// Breakpoint vars (desktop = :root defaults, mobile = overrides)
// ---------------------------------------------------------------------------
export function breakpointVars(R, bpKey, { corners = true, spacing = true } = {}) {
  const vars = [];
  if (corners) for (const [k, v] of Object.entries(R.breakpointScale(bpKey, "corners"))) vars.push(`--dd-corner-${k}: ${px(v)};`);
  if (spacing) for (const [k, v] of Object.entries(R.breakpointScale(bpKey, "spacing"))) vars.push(`--dd-space-${k}: ${px(v)};`);
  for (const [k, v] of Object.entries(R.breakpointScale(bpKey, "font-size"))) vars.push(`--dd-text-${cssKey(k)}: ${px(v)};`);
  for (const [k, v] of Object.entries(R.breakpointScale(bpKey, "font-weight"))) vars.push(`--dd-weight-${k}: ${v};`);
  for (const [k, v] of Object.entries(R.breakpointScale(bpKey, "line-height"))) vars.push(`--dd-lh-${k}: ${pct(v)};`);
  return vars;
}

export function brandScaleVars(R, b, bpKey, onlyIfChangedFrom = null) {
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
export function densityVars(R, d) {
  const vars = [];
  for (const [k, def] of Object.entries(R.densitySpacing(d))) {
    vars.push(def.spaceRef ? `--dd-density-${k}: var(--dd-space-${def.spaceRef});` : `--dd-density-${k}: ${px(num(def))};`);
  }
  const lh = R.densityLineHeight(d);
  if (lh) vars.push(lh.lineHeightRef ? `--dd-density-line-height: var(--dd-lh-${lh.lineHeightRef});` : `--dd-density-line-height: ${lh.value};`);
  return vars;
}

/**
 * The `[data-brand][data-theme]` blocks (desktop values plus the mobile
 * re-declarations) for a set of brands — what a consumer needs to add one
 * brand to a page that already has generated/drydock.css.
 */
export function brandBlocksCss(tokens, R, brandKeys, themeKeys) {
  const out = [];
  for (const b of brandKeys) {
    for (const t of themeKeys) {
      out.push(`[data-brand="${b}"][data-theme="${t}"] {`);
      out.push(...indent(brandThemeVars(tokens, R, b, t)));
      out.push("}\n");
    }
  }
  if (tokens.breakpoints.mobile) {
    const mobile = [];
    for (const b of brandKeys) {
      for (const t of themeKeys) {
        const vars = brandScaleVars(R, b, "mobile", "desktop");
        if (!vars.length) continue;
        mobile.push(`  [data-brand="${b}"][data-theme="${t}"] {`);
        mobile.push(...indent(vars, 4));
        mobile.push("  }");
      }
    }
    if (mobile.length) out.push(`${MOBILE_QUERY} {`, ...mobile, "}\n");
  }
  return out.join("\n");
}
