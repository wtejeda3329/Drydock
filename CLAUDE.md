# Drydock Design System — Claude / Figma MCP Guide

## Project Overview

Multi-brand token-driven design system supporting three public brands: **CombJelly**, **Lyfeboat**, **Swaytide** (plus internal brands: Drydock, DeadByte, DD-Mono-Sharp, Roo — 7 total).

**Stack (web):** React 19, TypeScript, Tailwind CSS v4, Vite, Storybook, CVA (class-variance-authority), Phosphor Icons

**Native consumer:** The same tokens are ported to SwiftUI via **DrydockKit** (in this repo — see the DrydockKit section below). When building iOS/macOS UI, use DrydockKit, not the CSS.

---

## Token Pipeline

### Source → Generated

```
tokens/                        → build.mjs → generated/drydock.css
  primitives/colors.json                     generated/tailwind.preset.js
  primitives/numbers.json
  brands/{brand}.json
  themes/light.json
  themes/dark.json
  breakpoints/desktop.json
  breakpoints/mobile.json
  density/loose|normal|tight.json
```

Run `node build.mjs` after any token change. **Never edit `generated/` manually.**

### Token Layers (resolution order)

1. **Primitives** (`tokens/primitives/`) — raw color palette + numbers. Named by color family + shade (e.g. `phthalo green.500`).
2. **Brands** (`tokens/brands/{brand}.json`) — semantic brand colors referencing primitives via `primitiveRef`. Keys like `primary`, `primary-hover`, `tertiary`, `splash-1`, etc.
3. **Themes** (`tokens/themes/light.json`, `dark.json`) — semantic UI tokens referencing brand via `brandRef` or primitives via `primitiveRef`. Keys like `primary-action`, `surface-elevation-0`, `text-primary`.
4. **Breakpoints** (`tokens/breakpoints/`) — spacing, corners, font-size, font-weight, line-height. Desktop is default; mobile overrides at `max-width: 768px`.
5. **Density** (`tokens/density/`) — density spacing tokens (`tight`, `normal`, `loose`).

### CSS Output Structure

Tokens become CSS custom properties prefixed `--dd-`:
- Colors: `--dd-{token-name}` (e.g. `--dd-primary-action`, `--dd-text-primary`, `--dd-surface-elevation-0`)
- Spacing: `--dd-space-{key}`
- Corners: `--dd-corner-{key}`
- Font size: `--dd-text-{key}`
- Font weight: `--dd-weight-{key}`
- Line height: `--dd-lh-{key}`
- Density: `--dd-density-{key}`
- Font families: `--dd-font-display`, `--dd-font-header`, `--dd-font-body`

Brand × theme scoping uses data attributes:
```html
<div data-brand="combjelly" data-theme="light">
<div data-brand="lyfeboat" data-theme="dark">
```

Density scoping:
```html
<div data-density="tight">
```

### Tailwind Mapping

`generated/tailwind.preset.js` maps CSS vars to Tailwind utilities:
- `text-text-primary` → `--dd-text-primary`
- `bg-surface-elevation-0` → `--dd-surface-elevation-0`
- `border-stroke-primary` → `--dd-stroke-primary`
- `p-sm`, `gap-md` → spacing vars
- `rounded-sm` → corner vars
- `p-density-sm`, `gap-density-md` → density vars
- `font-display`, `font-header`, `font-body` → font family vars

---

## DrydockKit (SwiftUI port)

`DrydockKit/` is a Swift package that mirrors the Drydock tokens for iOS/macOS, with
guaranteed parity to `generated/drydock.css`. It lives in this repo because it is
generated from the same `tokens/` source of truth.

### Source → Generated (Swift)

```
tokens/  → node generate-drydock-swift.mjs → DrydockKit/Sources/DrydockKit/Generated/*.swift
            (repo root, sibling of build.mjs)   Colors / Spacing / Corners / Typography
```

Run `node generate-drydock-swift.mjs --verify` after any token change. `--verify`
resolves every color the same way `build.mjs` does and diffs against
`generated/drydock.css` — parity is **2254/2254** (7 brands × 2 themes × 161 tokens).
**Never edit `DrydockKit/Sources/DrydockKit/Generated/*.swift` by hand.** The generator
hard-fails if `tokens/brands/` diverges from the `DrydockBrand` enum.

### Usage (the Swift equivalent of `data-brand` / `data-theme` / `data-density`)

```swift
import DrydockKit

ContentView()
    .drydockTheme(.deadbyte, .dark)   // == data-brand / data-theme
    .drydockDensity(.normal)          // == data-density

// inside a view:
@Environment(\.drydockTheme) private var theme

Text("Hi")
    .drydockText(.headerLg)                      // compound text style (family+size+weight+lh)
    .foregroundStyle(theme.colors.textPrimary)   // 161 semantic color tokens
    .drydockPaddingY(.md)                        // y-axis → density token (scales w/ density)
    .drydockPaddingX(.md)                        // x-axis → spacing token (brand-scoped)
    .clipShape(RoundedRectangle(cornerRadius: theme.corner(.md)))   // corner token
```

**Always** use the compound text styles (`DrydockTextStyle` — `displayLg`, `headerXl`, `bodyMdSemibold`, `accentLg`, etc.) via `.drydockText(_:)`. These mirror the `@utility` classes in `src/drydock.css` 1:1 and reference the underlying tokens, so a token change cascades to every style. Don't compose family + size + weight by hand.

**Padding rule (Y = density · X = spacing):** mirrors the web. Use `.drydockPaddingY(_:)` / `.drydockPaddingX(_:)` / `.drydockPadding(x:y:)`, never raw `.padding(_:)`, so spacing stays token-controlled and density-aware.

Call `DrydockKit.registerFonts()` once at app launch — this loads the 36 bundled brand-font files and routes through the display-name→PostScript-name alias map (`DrydockFontAlias`). Brands: `combjelly, lyfeboat, swaytide, drydock, deadbyte, ddMonoSharp, roo`. Appearances: `light, dark`. Densities: `tight, normal, loose`. Iterate `theme.colors.all` for an ordered list of every color token.

### Demo, build & test

- **Demo:** `swift run DrydockGallery` — a live token gallery (swatches, type scale,
  spacing/corners) with brand + appearance pickers. Also previewable in Xcode via the
  `#Preview` in `DrydockGallery/GalleryView.swift`.
- **Test:** `swift test` needs XCTest, which ships with Xcode (not Command Line Tools).
  If it reports `no such module 'XCTest'`, run with
  `DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer swift test`, or set the
  default once: `sudo xcode-select -s /Applications/Xcode.app/Contents/Developer`.

See `DrydockKit/README.md` for the full package docs.

---

## Component Architecture

### Pattern: CVA + Tailwind + `cn()`

All UI components use [CVA](https://cva.style) for variant management + `cn()` (clsx + tailwind-merge) for class composition.

```tsx
// src/lib/cn.ts
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
export function cn(...inputs) { return twMerge(clsx(inputs)) }
```

Example component pattern (see `src/Components/UI/Button/Button.tsx`):
```tsx
const styles = cva(["base-classes"], {
  variants: {
    hierarchy: { primary: "...", secondary: "..." },
    size: { xl: "...", lg: "...", md: "...", sm: "..." },
  },
  compoundVariants: [...],
  defaultVariants: { hierarchy: "primary", size: "md" },
})

export const Component = forwardRef<HTMLElement, Props>(({ ...variants, className, ...props }, ref) => (
  <element ref={ref} className={cn(styles({ ...variants }), className)} {...props} />
))
```

### Component Locations

- **UI Components:** `src/Components/UI/{ComponentName}/{ComponentName}.tsx`
- **Brand Components:** `src/Components/Brand/{ComponentName}/`
- **Stories:** co-located as `{ComponentName}.stories.tsx` + `{ComponentName}.mdx`
- **Foundation Stories:** `src/FoundationStories/`

### Icons

Phosphor Icons via `@phosphor-icons/react`. Import individual icons:
```tsx
import { ArrowRightIcon, SpinnerGapIcon } from '@phosphor-icons/react'
// Use: <ArrowRightIcon size={16} weight="regular" />
```
Never import from the barrel `@phosphor-icons/react` for large icon sets; import named exports only.

---

## Figma MCP Integration

### Figma Export Location

Raw Figma token exports land in `figma-export/`. These are **source exports only** — do not use them directly. The canonical token source is `tokens/`.

Current figma-export files:
- `All Primitive Colors.tokens.json`, `All Primitive Numbers.tokens.json`
- `CombJelly.tokens.json`, `Lyfeboat.tokens.json`, `Swaytide.tokens.json`
- `Light.tokens.json`, `Dark.tokens.json`
- `Desktop.tokens.json`, `Mobile.tokens.json`
- `Tight.tokens.json`, `Normal.tokens.json`, `Loose.tokens.json`
- `Drydock.tokens.json`, `DeadByte.tokens.json`, `DD-Mono-Sharp.tokens.json`

### When Translating Figma Designs to Code

1. **Never hardcode colors.** Always use `--dd-*` CSS vars via Tailwind utilities.
2. **Map Figma color tokens → semantic `--dd-` vars**, not primitives. E.g. Figma "Primary/Action" → `bg-primary-action`.
3. **Spacing** must use `--dd-space-*` or `--dd-density-*` via Tailwind (`p-sm`, `gap-md`, `p-density-sm`).
4. **Typography** classes follow the pattern `{role}-{size}-{weight}` (e.g. `header-lg-medium`, `body-md-regular`) — these are defined in Storybook Typography stories and the Tailwind preset.
5. **Border radius** uses `rounded-{key}` from the corner tokens.
6. **New components** must follow the CVA + Tailwind + `cn()` pattern. No inline styles, no hardcoded hex values, no Styled Components.
7. **Set data attributes** on the root element when previewing: `data-brand="combjelly" data-theme="light"`.

### Token Naming Reference

| Figma Layer | Token file | CSS var prefix | Tailwind class prefix |
|---|---|---|---|
| Primitive colors | `primitives/colors.json` | (not exposed directly) | — |
| Brand colors | `brands/{brand}.json` | — | — |
| Semantic (themed) | `themes/light|dark.json` | `--dd-` | varies |
| Spacing | `breakpoints/desktop.json` | `--dd-space-` | `p-`, `m-`, `gap-` |
| Corners | `breakpoints/desktop.json` | `--dd-corner-` | `rounded-` |
| Density | `density/*.json` | `--dd-density-` | `p-density-`, `gap-density-` |
| Typography | `breakpoints/desktop.json` | `--dd-text-`, `--dd-weight-`, `--dd-lh-` | `text-`, `font-` |

---

## Storybook

- Config: `.storybook/main.ts`, `.storybook/preview.tsx`
- Run: `npm run storybook` (port 6006)
- Stories use `@storybook/addon-themes` for brand/theme switching
- Each component has both `.stories.tsx` (controls) and `.mdx` (docs)

---

## Key Files

| File | Purpose |
|---|---|
| `build.mjs` | Token build script — runs `tokens/` → `generated/` |
| `generated/drydock.css` | All CSS custom properties (do not edit) |
| `generated/tailwind.preset.js` | Tailwind config preset (do not edit) |
| `tokens/primitives/colors.json` | Raw color palette |
| `tokens/brands/{brand}.json` | Per-brand semantic color mapping |
| `tokens/themes/light.json` | Light theme semantic token mapping |
| `tokens/themes/dark.json` | Dark theme semantic token mapping |
| `src/lib/cn.ts` | Class composition utility |
| `src/drydock.css` | Global font-face declarations + base styles |
| `normalize.mjs` | Token normalization helper |
| `figma-export/` | Raw Figma exports (reference only) |
| `generate-drydock-swift.mjs` | Generates DrydockKit Swift from `tokens/` (run with `--verify`) |
| `DrydockKit/` | SwiftUI port of the tokens (iOS/macOS) — see DrydockKit section + `DrydockKit/README.md` |
| `DrydockKit/Sources/DrydockKit/Generated/TextStyles.swift` | Compound text styles (`DrydockTextStyle`) — generated from `@utility` blocks in `src/drydock.css`, mirrors web 1:1 |
| `DrydockKit/Sources/DrydockKit/Generated/Density.swift` | Density scale (tight/normal/loose) — generated from `tokens/density/` |
| `DrydockKit/Sources/DrydockKit/Theme/FontAlias.swift` | Brand display-name → PostScript-name map for `Font.custom`. Add new brand fonts here. |
