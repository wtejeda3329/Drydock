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
    init() { DrydockKit.registerFonts() }   // load 36 bundled brand fonts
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

- **Colors** — `theme.colors.<token>` (161 tokens). Iterate `theme.colors.all` for the full ordered list.
- **Compound text styles** — `.drydockText(_:)` with one of 98 `DrydockTextStyle` cases (`displayLg`, `headerMd`, `bodyMdSemibold`, `accentLg`, …). Mirrors `@utility` classes in `src/drydock.css` 1:1 and references the underlying tokens, so a token change cascades. **Always prefer this over composing family + size + weight by hand.**
- **Padding rule (Y = density · X = spacing)** — use `.drydockPaddingY(_:)` (density token) and `.drydockPaddingX(_:)` (spacing token), never raw `.padding(_:)`. `.drydockPadding(x:y:)` is a convenience.
- **Spacing / corners** — `theme.space(.md)`, `theme.corner(.lg)` (brand-scoped `CGFloat`) when you need the raw value.
- **Density** — `theme.colors` is brand+appearance-scoped; `.drydockPaddingY` reads density from the environment.

Brands: `combjelly`, `lyfeboat`, `swaytide`, `drydock`, `deadbyte`, `ddMonoSharp`, `roo`. Appearances: `light`, `dark`. Densities: `tight`, `normal`, `loose`.

### Brand fonts

`DrydockKit.registerFonts()` loads all bundled `.ttf` / `.otf` / `.ttc` files under `Resources/Fonts/`. Brand tokens declare families by **display name** (e.g. `"IBM 3270 Semi-Condensed"`), which `DrydockFontAlias` translates to the actual **PostScript name** iOS needs (`3270SemiCondensed`). When adding a new brand font, drop the file into `Resources/Fonts/` and add the mapping in `Theme/FontAlias.swift`.

## Regenerating from tokens

The generated Swift (`Sources/DrydockKit/Generated/*.swift`) is produced from
Drydock's `tokens/` by `generate-drydock-swift.mjs` at the repo root. After any
token change:

```bash
# from the Drydock repo root (sibling of build.mjs)
node generate-drydock-swift.mjs --verify
```

`--verify` resolves every color the same way `build.mjs` does and diffs it against
`generated/drydock.css` — currently **2254/2254 values match** (7 brands × 2 themes
× 161 tokens). Never edit `Generated/*.swift` by hand. The generator hard-fails if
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
swift build

# Tests need XCTest, which ships with Xcode (not the Command Line Tools).
# If `swift test` reports "no such module 'XCTest'", point at the Xcode toolchain:
DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer swift test
```
