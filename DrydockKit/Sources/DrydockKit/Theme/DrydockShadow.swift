//
//  DrydockShadow.swift
//  DrydockKit
//
//  Swift port of the shadow families defined in `src/drydock.css` as @utility
//  blocks. Two families are currently surfaced as user-pickable options:
//
//    • normal — themed drop shadow (1-2 layers). The general-purpose elevation.
//               Maps to CSS `primary-shadow-*` utilities.
//    • neu    — pixel-step retro. Three solid offset shadows at 1/2/3pt.
//               The DeadByte default; the look you see on the Delete button.
//
//  CSS also defines `paper-shadow-*` and `mist-shadow-*` families; they're
//  intentionally not exposed here (paper and mist were dropped from the
//  Settings shadow picker as redundant once normal + neu were dialed in).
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
    case normal, neu
    public var id: String { rawValue }
    public var displayName: String {
        switch self {
        case .normal: return "Normal"
        case .neu:    return "Neu"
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
    /// active `\.drydockTheme` unless `color` is provided — pass an explicit
    /// color when you need a semantic override (e.g. destructive surfaces
    /// using `statusError` for the shadow regardless of brand).
    func drydockShadow(
        family: DrydockShadowFamily,
        size: DrydockShadowSize,
        color: Color? = nil
    ) -> some View {
        modifier(DrydockShadowModifier(family: family, size: size, colorOverride: color))
    }
}

// MARK: - Modifier

private struct DrydockShadowModifier: ViewModifier {
    let family: DrydockShadowFamily
    let size: DrydockShadowSize
    let colorOverride: Color?
    @Environment(\.drydockTheme) private var theme

    func body(content: Content) -> some View {
        let layers = family.layers(size: size)
        // Chain N .shadow() calls — SwiftUI composes them naturally.
        return layers.reduce(AnyView(content)) { acc, layer in
            AnyView(
                acc.shadow(
                    color: colorOverride ?? layer.color.resolve(theme: theme),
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
        // ---- normal-shadow (themed drop; maps to CSS primary-shadow-*) ---
        // CSS blur values halved → SwiftUI radius (CSS blur ≈ 2× sigma)
        case (.normal, .xs):
            return [.init(x: 0, y: 1, radius: 1, color: .themed)]
        case (.normal, .sm):
            return [
                .init(x: 0, y: 1, radius: 1.5, color: .themed),
                .init(x: 0, y: 1, radius: 1,   color: .themed),
            ]
        case (.normal, .md):
            return [
                .init(x: 0, y: 4, radius: 4, color: .themed),
                .init(x: 0, y: 2, radius: 2, color: .themed),
            ]
        case (.normal, .lg):
            return [
                .init(x: 0, y: 12, radius: 8, color: .themed),
                .init(x: 0, y: 4,  radius: 3, color: .themed),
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
