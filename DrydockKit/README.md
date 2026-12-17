# DrydockKit

The SwiftUI port of the [Drydock Design System](../). DrydockKit exposes the same
brand × theme tokens that drive Drydock's web output (`generated/drydock.css`) as
strongly-typed Swift, so iOS/macOS apps render with guaranteed parity to the web.

It lives **inside the Drydock repo** because it is generated from the same
`tokens/` source of truth — when the tokens change, the Swift regenerates here.

## Install

Add the package by path (or via this repo's URL) and depend on `DrydockKit`:

```swift
.package(path: "../Drydock/1. Drydock Design System/DrydockKit")
// then, in your target:
.product(name: "DrydockKit", package: "DrydockKit")
```

## Usage

```swift
import DrydockKit

@main
struct MyApp: App {
    init() { DrydockKit.registerFonts() }   // load the bundled open-license brand fonts
    var body: some Scene {
        WindowGroup {
            ContentView()
                .drydockTheme(.deadbyte, .dark)   // brand + appearance
                .drydockDensity(.normal)          // tight | normal | loose
        }
    }
}

struct ContentView: View {
    @Environment(\.drydockTheme) private var theme
    var body: some View {
        Text("Hello")
            .drydockText(.headerLg)                       // compound text style
            .foregroundStyle(theme.colors.textPrimary)
            .drydockPaddingY(.md)                         // y → density token
            .drydockPaddingX(.md)                         // x → spacing token
            .background(theme.colors.surfaceElevation1)
            .clipShape(RoundedRectangle(cornerRadius: theme.corner(.md)))
    }
}
```

- **Colors** — `theme.colors.<token>` (208 tokens, including Figma composed colors resolved per brand). Iterate `theme.colors.all` for the full ordered list.
- **Compound text styles** — `.drydockText(_:)` with one of 102 `DrydockTextStyle` cases (`displayLg`, `headerMd`, `bodyMdSemibold`, `accentLg`, `labelMd`, …). Mirrors `@utility` classes in `src/drydock.css` 1:1 and references the underlying tokens, so a token change cascades. Line height is `.density` by default: the environment's `DrydockDensity` selects the brand's `tight` / `normal` / `loose` multiplier (`DrydockLineHeight.multiplier(for:)`) × font size, the CSS line box. SwiftUI adds `lineSpacing` to a face's own line height (ascent + descent, without the font's leading), so `.drydockText` pads by the line height minus that (`DrydockFontAlias.naturalLineHeight`), and wrapped text matches the web's line pitch. **Always prefer this over composing family + size + weight by hand.**
- **Desktop sizes on every device, on purpose** — the web drops to its Mobile sizes below 768 px; DrydockKit doesn't (`body-md` is 16 pt on an iPhone, where the web's phone width has 12), because 12 pt body text is small in a native app (Tej, 2026-12-11).
- **Padding rule (Y = density · X = spacing)** — use `.drydockPaddingY(_:)` (density token) and `.drydockPaddingX(_:)` (spacing token), never raw `.padding(_:)`. `.drydockPadding(x:y:)` is a convenience.
- **Spacing / corners** — `theme.space(.md)`, `theme.corner(.lg)` (brand-scoped `CGFloat`) when you need the raw value.
- **Density** — every density token is a reference into the brand's own spacing / line-height tokens (`DrydockDensity.spaceToken(_:)`, `.value(_:brand:)`, `.lineHeight(brand:)`), mirroring `--dd-density-sm: var(--dd-space-xs)` on web. `.drydockPaddingY` and `.drydockText` read both `\.drydockDensity` and `\.drydockTheme`.

Brands: `combjelly`, `lyfeboat`, `swaytide`, `drydock`, `deadbyte`, `ddMonoSharp`. Appearances: `light`, `dark`. Densities: `tight`, `normal`, `loose`.

### Brand fonts

`DrydockKit.registerFonts()` loads all bundled `.ttf` / `.otf` / `.ttc` files under `Resources/Fonts/`. Brand tokens declare families by **display name** (e.g. `"IBM 3270 Semi-Condensed"`), which `DrydockFontAlias` translates to the actual **PostScript name** iOS needs (`3270SemiCondensed`). When adding a new brand font, drop the file into `Resources/Fonts/` and add the mapping in `Theme/FontAlias.swift`.

The commercial faces (Refrigerator Deluxe, Paris Script, Hamilton Script, Charlotte, Snowbell, Futura) aren't in the repository: they're licensed. `registerFonts()` registers whatever is in `Resources/Fonts/`, so without them the brands that use them render in the system font (Futura comes with iOS and macOS). To use them, add your own licensed copies to `Resources/Fonts/` (`.gitignore` keeps them out of git) or register them from your app's bundle.

## Regenerating from tokens

The generated Swift (`Sources/DrydockKit/Generated/*.swift`) is produced from
Drydock's `tokens/` by `generate-drydock-swift.mjs` at the repo root. After any
token change:

```bash
# from the Drydock repo root (sibling of build.mjs)
node generate-drydock-swift.mjs --verify
```

`--verify` resolves every color through the same `drydock-tokens.mjs` module `build.mjs`
uses and diffs it against `generated/drydock.css` — currently **2496/2496 values match**
(6 brands × 2 themes × 208 tokens). Never edit `Generated/*.swift` by hand. The generator hard-fails if
`tokens/brands/` diverges from the `DrydockBrand` enum, keeping the two in lockstep.

## Demo

`DrydockGallery` is an executable target that renders the tokens (color swatches,
type scale, spacing/corner scales) with a live brand + appearance picker:

```bash
DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer swift run DrydockGallery
```

Or open `Package.swift` in Xcode and run the **DrydockGallery** scheme — the
SwiftUI `#Preview` in `GalleryView.swift` also renders in the canvas.

## Building & testing

```bash
# Preferred — Xcode's build system handles PhosphorSwift's asset catalog:
xcodebuild test -scheme DrydockKit -destination 'platform=macOS'

# Command-line SwiftPM also works for the package itself, but the PhosphorSwift
# dependency ships an asset catalog without declaring it as a resource, so on
# Swift 6.2+ `swift build` fails inside .build/checkouts/swift with
# "type 'Bundle?' has no member 'module'". Tests need XCTest (Xcode, not CLT):
DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer swift test
```
