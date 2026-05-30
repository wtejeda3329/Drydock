//
//  DrydockShadow.swift
//  DrydockKit
//
//  Swift port of the 4 shadow families defined in `src/drydock.css` as
//  @utility blocks. Each family expresses a distinct elevation language:
//
//    • primary — themed drop shadow (1-2 layers). The general-purpose elevation.
//    • paper   — symmetric up/down spread (3 layers). For surfaces that read as
//                "floating paper" — visible spread above AND below.
//    • mist    — atmospheric 3-layer with lighter→darker→darkest mist colors.
//                The Drydock-signature "soft glow" look. (CSS adds inset + a
//                backdrop blur; we skip those — SwiftUI insets need a known
//                clip shape and a backdrop blur changes the surface fill.)
//    • neu     — pixel-step retro. Three solid offset shadows at 1/2/3pt.
//                The DeadByte default; the look you see on the Delete button.
//
//  Usage:
//      MyCard()
//          .drydockShadow(family: .neu, size: .sm)
//
//  Shadow colors come from the active brand's theme — for the four mist colors
//  and the themed shadow color, they all resolve through DrydockColors.
//

import SwiftUI

// MARK: - Public types

public enum DrydockShadowFamily: String, CaseIterable, Sendable, Identifiable {
    case primary, paper, mist, neu
    public var id: String { rawValue }
    public var displayName: String {
        switch self {
        case .primary: return "Primary"
        case .paper:   return "Paper"
        case .mist:    return "Mist"
        case .neu:     return "Neu"
        }
    }
}

public enum DrydockShadowSize: String, CaseIterable, Sendable, Identifiable {
    case xs, sm, md, lg
    public var id: String { rawValue }
}

// MARK: - Public view modifier

public extension View {
    /// Apply a Drydock shadow style. Shadow colors are resolved from the
    /// active `\.drydockTheme`.
    func drydockShadow(family: DrydockShadowFamily, size: DrydockShadowSize) -> some View {
        modifier(DrydockShadowModifier(family: family, size: size))
    }
}

// MARK: - Modifier

private struct DrydockShadowModifier: ViewModifier {
    let family: DrydockShadowFamily
    let size: DrydockShadowSize
    @Environment(\.drydockTheme) private var theme

    func body(content: Content) -> some View {
        let layers = family.layers(size: size)
        // Chain N .shadow() calls — SwiftUI composes them naturally.
        return layers.reduce(AnyView(content)) { acc, layer in
            AnyView(
                acc.shadow(
                    color: layer.color.resolve(theme: theme),
                    radius: layer.radius,
                    x: layer.x,
                    y: layer.y
                )
            )
        }
    }
}

// MARK: - Shadow definition

private struct ShadowLayer {
    let x: CGFloat
    let y: CGFloat
    let radius: CGFloat
    let color: ShadowColor
}

private enum ShadowColor {
    case themed
    case mistLighter
    case mistDarker
    case mistDarkest
    case surfaceInverted   // for neu — the only family that uses a non-shadow token

    func resolve(theme: DrydockTheme) -> Color {
        switch self {
        case .themed:           return theme.colors.shadowColorsThemedShadowColor
        case .mistLighter:      return theme.colors.shadowColorsMistShadowColorLighter
        case .mistDarker:       return theme.colors.shadowColorsMistShadowColorDarker
        case .mistDarkest:      return theme.colors.shadowColorsMistShadowColorDarkest
        case .surfaceInverted:  return theme.colors.surfaceElevation0Inverted
        }
    }
}

// MARK: - Per-family layer tables (translated 1:1 from src/drydock.css)

private extension DrydockShadowFamily {
    func layers(size: DrydockShadowSize) -> [ShadowLayer] {
        switch (self, size) {
        // ---- primary-shadow ----------------------------------------------
        // CSS blur values halved → SwiftUI radius (CSS blur ≈ 2× sigma)
        case (.primary, .xs):
            return [.init(x: 0, y: 1, radius: 1, color: .themed)]
        case (.primary, .sm):
            return [
                .init(x: 0, y: 1, radius: 1.5, color: .themed),
                .init(x: 0, y: 1, radius: 1,   color: .themed),
            ]
        case (.primary, .md):
            return [
                .init(x: 0, y: 4, radius: 4, color: .themed),
                .init(x: 0, y: 2, radius: 2, color: .themed),
            ]
        case (.primary, .lg):
            return [
                .init(x: 0, y: 12, radius: 8, color: .themed),
                .init(x: 0, y: 4,  radius: 3, color: .themed),
            ]

        // ---- paper-shadow (symmetric up/down) ----------------------------
        case (.paper, .xs):
            return [
                .init(x: 0, y: -4, radius: 4, color: .themed),
                .init(x: 0, y:  4, radius: 4, color: .themed),
                .init(x: 0, y:  2, radius: 1, color: .themed),
            ]
        case (.paper, .sm):
            return [
                .init(x: 0, y: -6, radius: 6,   color: .themed),
                .init(x: 0, y:  6, radius: 5,   color: .themed),
                .init(x: 0, y:  2, radius: 1.5, color: .themed),
            ]
        case (.paper, .md):
            return [
                .init(x: 0, y: -8, radius: 8, color: .themed),
                .init(x: 0, y:  8, radius: 6, color: .themed),
                .init(x: 0, y:  3, radius: 2, color: .themed),
            ]
        case (.paper, .lg):
            return [
                .init(x: 0, y: -12, radius: 12, color: .themed),
                .init(x: 0, y:  12, radius: 8,  color: .themed),
                .init(x: 0, y:  4,  radius: 3,  color: .themed),
            ]

        // ---- mist-shadow (atmospheric 3-layer) ---------------------------
        case (.mist, .xs):
            return [
                .init(x: 2, y: 4, radius: 2, color: .mistLighter),
                .init(x: 1, y: 6, radius: 6, color: .mistDarker),
                .init(x: 1, y: 2, radius: 2, color: .mistDarkest),
            ]
        case (.mist, .sm):
            return [
                .init(x: 4, y: 6, radius: 3, color: .mistLighter),
                .init(x: 2, y: 8, radius: 8, color: .mistDarker),
                .init(x: 1, y: 2, radius: 3, color: .mistDarkest),
            ]
        case (.mist, .md):
            return [
                .init(x: 6, y: 8,  radius: 5,    color: .mistLighter),
                .init(x: 4, y: 11, radius: 12,   color: .mistDarker),
                .init(x: 2, y: 3,  radius: 3.5,  color: .mistDarkest),
            ]
        case (.mist, .lg):
            return [
                .init(x: 8, y: 10, radius: 6,  color: .mistLighter),
                .init(x: 6, y: 14, radius: 16, color: .mistDarker),
                .init(x: 4, y: 4,  radius: 8,  color: .mistDarkest),
            ]

        // ---- neu-shadow (pixel-step) -------------------------------------
        // sm = stepped at 1/2/3pt. lg = stepped wider. Both use the
        // theme-adaptive surface-elevation-0-inverted color.
        case (.neu, .xs):
            return [
                .init(x: 1, y: 1, radius: 0, color: .surfaceInverted),
                .init(x: 2, y: 2, radius: 0, color: .surfaceInverted),
            ]
        case (.neu, .sm):
            return [
                .init(x: 1, y: 1, radius: 0, color: .surfaceInverted),
                .init(x: 2, y: 2, radius: 0, color: .surfaceInverted),
                .init(x: 3, y: 3, radius: 0, color: .surfaceInverted),
            ]
        case (.neu, .md):
            return [
                .init(x: 2, y: 2, radius: 0, color: .surfaceInverted),
                .init(x: 4, y: 4, radius: 0, color: .surfaceInverted),
                .init(x: 6, y: 6, radius: 0, color: .surfaceInverted),
            ]
        case (.neu, .lg):
            return [
                .init(x: 2, y: 2, radius: 0, color: .surfaceInverted),
                .init(x: 4, y: 4, radius: 0, color: .surfaceInverted),
                .init(x: 6, y: 6, radius: 0, color: .surfaceInverted),
                .init(x: 8, y: 8, radius: 0, color: .surfaceInverted),
            ]
        }
    }
}
