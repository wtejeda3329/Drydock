# Type Scale Migration

Drydock's text styles share one size ladder (Tej, 2026-11-03), the way its controls share one height scale. Before
it, a size name meant something different in every family: `sm` was 10 in body, 16 in header, 24 in accent and 36 in
display. Now a name is one size everywhere: `header-md`, `body-md`, `label-md` and `accent-md` are all 16.

## The Ladder

The names are Tailwind's from `xs` to `2xl`, so a size guessed from Tailwind lands where it's expected, and they keep
counting up from there.

| Step | Desktop | Phones | Families |
|---|---|---|---|
| `3xs` | 8 | 8 | body |
| `2xs` | 10 | 10 | body |
| `xs` | 12 | 12 | body, header, label, accent |
| `sm` | 14 | 12 | body, header, label, accent |
| `md` | 16 | 12 | body, header, label, accent |
| `lg` | 18 | 14 | body, header, label, accent |
| `xl` | 20 | 16 | body, header, label, accent |
| `2xl` | 24 | 18 | body, header, label, accent |
| `3xl` | 28 | 22 | header, display, accent |
| `4xl` | 32 | 24 | header, display, accent |
| `5xl` | 36 | 28 | header, display, accent |
| `6xl` | 40 | 32 | header, display, accent |
| `7xl` | 48 | 32 | display, accent |
| `8xl` | 60 | 40 | display, accent |
| `9xl` | 72 | 48 | display, accent |
| `10xl` | 84 | 56 | display, accent |
| `11xl` | 100 | 60 | display, accent |

- **Every family reads the same variable**, `--dd-type-<step>`, written by `node build.mjs` from the Breakpoint
  font-size tokens (`type-scale.mjs` maps each step to its token), so the pixels still come from Figma and phones take
  the Mobile breakpoint's values.
- **Weights are unchanged**: `-light` / `-medium` / `-semibold` / `-bold` / `-extrabold` where a family had them.
- **The classes are generated** (`scripts/build-type-styles.mjs`, run by `node build.mjs`) into
  `src/styles/utilities.css` between the TEXT STYLES markers. Change the ladder or the families in `type-scale.mjs`,
  never the generated blocks.

## Display and Accent Take the Brand's Factor

Tej, 2026-11-03: "the display typefaces differ so much... when you translate from brand to brand on the same page,
they need to fill a similar amount of space." Refrigerator Deluxe is condensed and Snowbell is 1.7 times as wide as
Alice, so one pixel size can't read as one size. A display or accent style is the step's pixels × the brand's factor,
measured so a headline covers the same area (width × cap height) as in CombJelly's faces (factor 1). Tej picked
matched area from the comparison in Storybook, Anchors → Display Across Brands.

| Brand | Display face | Display | Accent face | Accent |
|---|---|---|---|---|
| CombJelly | Alice | 1 | Paris Script | 1 |
| Drydock | Refrigerator Deluxe | 1.13 | Paris Script | 1 |
| DD Mono Sharp | Refrigerator Deluxe | 1.13 | Paris Script | 1 |
| Lyfeboat | Raleway | 0.93 | Hamilton Script | 1.13 |
| Swaytide | Futura | 0.9 | Charlotte | 1.34 |
| DeadByte | Snowbell | 0.65 | Paris Script | 1 |

This replaces the old per-brand step-up (Drydock's display ran one step bigger than everyone else's), which only
helped the condensed face and left DeadByte's headlines half again as big as the rest.

> ⚠️ **Every new brand needs its factors.** Run `npm run type:factors -- --write` after adding a brand (or changing a
> brand's display or accent face). It measures the faces in Chromium and writes `type-factors.json`. `node build.mjs`
> stops for a brand without factors. A Builder brand has none and renders at factor 1.

> ⚠️ **Figma can't replicate the factors.** Figma's text styles use the same ladder names (Tej moved them on
> 2026-11-03), but a Figma text style is one size in every brand mode. In Figma, a non-CombJelly brand's display and
> accent text shows the step's plain pixels; the code renders them × the factor. Expect that difference when comparing
> a Drydock, Lyfeboat, Swaytide or DeadByte design with the build.

## Old to New

Header, label and body keep their pixels exactly:

| Family | Old → new |
|---|---|
| header | `xs`→`xs` · `sm`→`md` · `md`→`xl` · `lg`→`2xl` · `xl`→`3xl` · `2xl`→`4xl` · `3xl`→`5xl` · `4xl`→`6xl` |
| label | `xs`→`xs` · `sm`→`md` · `md`→`xl` · `lg`→`2xl` |
| body | `xs`→`3xs` · `sm`→`2xs` · `md`→`xs` · `lg`→`sm` · `xl`→`md` · `2xl`→`lg` · `3xl`→`xl` · `4xl`→`2xl` |

Display and accent depend on the brand an app shows them in. In CombJelly (and any brand that didn't step up) the
pixels match exactly; in Drydock the step whose factored size is closest:

| Old | CombJelly | Drydock |
|---|---|---|
| `display-sm` | `display-3xl` (28) | `display-4xl` (36.2, was 36) |
| `display-md` | `display-5xl` (36) | `display-6xl` (45.2, was 48) |
| `display-lg` | `display-7xl` (48) | `display-7xl` (54.2, was 60) |
| `display-xl` | `display-8xl` (60) | `display-8xl` (67.8, was 72) |
| `display-2xl` | `display-9xl` (72) | `display-9xl` (81.4, was 84) |
| `accent-2xs` · `xs` · `sm` · `md` | `xs` · `md` · `2xl` · `5xl` | the same |
| `accent-lg` · `xl` · `2xl` · `3xl` | `7xl` · `8xl` · `9xl` · `10xl` | `8xl` · `9xl` · `10xl` · `11xl` |

## How to Convert an App

```bash
node path/to/drydock/scripts/type-scale-migration.mjs src                       # what would change
node path/to/drydock/scripts/type-scale-migration.mjs src --brand drydock --write  # apply, for a Drydock-branded app
```

- **Run it once.** Old and new names overlap (`body-xl` was 16 and is now 20), so a second run moves every size again.
- `--brand` is the brand the app shows its display and accent text in: `combjelly` (the default) for CombJelly,
  Lyfeboat, Swaytide and DeadByte apps, `drydock` for Drydock and DD Mono Sharp ones.
- It renames classes wherever they're written out (TSX, CSS, MDX, Markdown) and skips Drydock's generated
  `utilities.css`. Check the rows after, as with the size scale: a display headline in a Drydock app moves a few
  pixels.
- **Fallback sizes** (when there's no design to follow): `body-md` (16) for primary copy, `body-sm` (14) for
  secondary. A design always wins.

## SwiftUI (DrydockKit)

`DrydockTextStyle` cases follow the class names (`.header2xl`, `.bodyMdSemibold`, `.display7xlBold`). `style.size` is
now a `DrydockTypeSize` (the ladder step), `style.factor` says whether the brand's factor applies, and
`style.points(for: brand)` gives the factored size; `.drydockText(_:)` uses it. The raw `DrydockFontSize` tokens are
unchanged.
