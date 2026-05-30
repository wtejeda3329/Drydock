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
    init() { DrydockKit.registerFonts() }   // resolve bundled brand fonts
    var body: some Scene {
        WindowGroup {
            ContentView()
                .drydockTheme(.deadbyte, .dark)   // brand + appearance
        }
    }
}

struct ContentView: View {
    @Environment(\.drydockTheme) private var theme
    var body: some View {
        Text("Hello")
            .font(theme.font(.headerLg))
            .foregroundStyle(theme.colors.textPrimary)
            .padding(theme.space(.md))
            .background(theme.colors.surfaceElevation1)
            .clipShape(RoundedRectangle(cornerRadius: theme.corner(.md)))
    }
}
```

- **Colors** — `theme.colors.<token>` (161 semantic tokens, e.g. `textPrimary`,
  `surfaceElevation0`, `splash1`), resolved per brand × appearance.
- **Spacing / corners** — `theme.space(.md)`, `theme.corner(.lg)` (brand-scoped `CGFloat`).
- **Typography** — `theme.font(.bodyLg)` or `theme.font(.headerLg, weight: .headerMedium)`;
  the family is chosen from the size token's role (display/header/body).

Brands: `combjelly`, `lyfeboat`, `swaytide`, `drydock`, `deadbyte`, `ddMonoSharp`, `roo`.
Appearances: `light`, `dark`.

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
