/**
 * The type ladder (Tej, 2026-11-03): one size name means one size in every family. `header-md`, `body-md`,
 * `label-md` and `accent-md` are all 16; `display-7xl` and `header-7xl` would both be 48. The names are
 * Tailwind's from `xs` to `2xl` (12 … 24), so a size an agent guesses from Tailwind lands where it expects,
 * and they keep counting up from there.
 *
 * Shared by build.mjs (the `--dd-type-*` variables and the brand factors), scripts/build-type-styles.mjs
 * (the composite classes in src/styles/utilities.css) and generate-drydock-swift.mjs (DrydockKit), so the
 * web and native ladders can't disagree.
 *
 * Each step takes its pixels from a Breakpoint font-size token, desktop and mobile, so the values still come
 * from Figma. Breakpoint, never brand: a brand's display tokens alias other steps (Drydock's display ran one
 * step bigger), and that per-brand difference is now the display factor below.
 *
 * ★ The display and accent factors (Tej, 2026-11-03: "the display typefaces differ so much... when you
 * translate from brand to brand on the same page, they need to fill a similar amount of space"). The faces
 * are too different for one pixel size to read as one size: Refrigerator Deluxe is condensed, Snowbell is
 * 1.7× as wide as Alice. So a display or accent style is the step's pixels × the brand's factor, measured so
 * a headline covers the same area (width × cap height) as it does in CombJelly's Alice / Paris Script, the
 * reference faces (factor 1). Matched area was Tej's pick from Anchors → Display Across Brands.
 *
 * ⚠️ EVERY NEW BRAND NEEDS ITS FACTORS: `npm run type:factors -- --write` measures the brand's display and
 * accent faces and writes type-factors.json. The build stops for a brand without them. A brand that changes
 * its display or accent face needs a re-measure too.
 *
 * ⚠️ Figma can't do this: its text styles carry the same names (Tej moved them to this ladder, 2026-11-03),
 * but a Figma text style is one size in every brand mode, so a non-CombJelly brand's display and accent text
 * in Figma shows the step's plain pixels, not the factored size the code renders. Expect that difference.
 */
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const here = dirname(fileURLToPath(import.meta.url));

/** The ladder and the families live in src/lib/typeLadder.json, so the stories and the site read the same data. */
const data = JSON.parse(readFileSync(join(here, "src/lib/typeLadder.json"), "utf8"));

/** Step → the Breakpoint font-size token that holds its pixels (3xs body-3xs 8/8 … 11xl display-xl 100/60). */
export const LADDER = data.ladder;
export const STEPS = LADDER.map(([step]) => step);

const range = (from, to) => STEPS.slice(STEPS.indexOf(from), STEPS.indexOf(to) + 1);

/**
 * Each family's steps (the sizes it was already used at, without gaps), its font role and weights.
 * `weights` are [class suffix, `--dd-weight-*` key]; the empty suffix is the plain class (`header-md` = regular).
 * `factor` marks the families whose size is multiplied by the brand's factor. Labels are the header face at the
 * brand's label weight, for button / chip / tab labels.
 */
export const FAMILIES = Object.fromEntries(
  Object.entries(data.families).map(([name, f]) => [name, { ...f, steps: range(f.from, f.to), factor: Boolean(f.factor) }]),
);

/** The CSS variable a step's pixels live in. */
export const typeVar = (step) => `--dd-type-${step}`;
/** The CSS variable a brand's factor for a family lives in (display / accent). */
export const factorVar = (family) => `--dd-type-factor-${family}`;

export const FACTORS_FILE = join(here, "type-factors.json");

/** { brand: { display, accent } }, measured by scripts/measure-type-factors.mjs. */
export function loadFactors() {
  return JSON.parse(readFileSync(FACTORS_FILE, "utf8")).brands;
}

/** Stops the build for a brand with no factors (see the warning at the top of this file). */
export function factorsFor(brandKeys) {
  const factors = loadFactors();
  const missing = brandKeys.filter((b) => !factors[b] || !(factors[b].display > 0) || !(factors[b].accent > 0));
  if (missing.length)
    throw new Error(
      `No display / accent type factors for ${missing.join(", ")}. Every brand needs them: run ` +
        "`npm run type:factors -- --write` (type-scale.mjs explains why).",
    );
  return factors;
}

/** Each step's pixels at a breakpoint, from the resolver (`R`) of drydock-tokens.mjs. */
export function ladderPixels(R, bpKey) {
  const scale = R.breakpointScale(bpKey, "font-size");
  const out = {};
  for (const [step, token] of LADDER) {
    const v = scale[token];
    if (v === undefined) throw new Error(`type ladder: ${step} → Breakpoint font-size "${token}" is missing in ${bpKey}`);
    out[step] = typeof v === "object" ? v.value : v;
  }
  return out;
}
