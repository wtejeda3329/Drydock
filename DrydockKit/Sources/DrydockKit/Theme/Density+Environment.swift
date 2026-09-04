//
//  Density+Environment.swift
//  DrydockKit
//
//  Density (tight/normal/loose) flows through the environment like the theme, and
//  drives y-axis padding and text line height. The Drydock rule:
//
//      • Y-axis padding  → density tokens  (.drydockPaddingY) — responds to density
//      • X-axis padding  → spacing tokens  (.drydockPaddingX) — brand-scoped, fixed
//
//  Every density token is a REFERENCE into the brand's own spacing / line-height
//  tokens (web: `--dd-density-sm: var(--dd-space-xs)`), so density always
//  resolves through the active brand — which is why the padding modifier reads
//  both `\.drydockDensity` and `\.drydockTheme`.
//
//  Always prefer these over raw `.padding(_:)` so spacing stays token-controlled.
//

import SwiftUI

// MARK: - Density environment

private struct DrydockDensityKey: EnvironmentKey {
    static let defaultValue: DrydockDensity = .default
}

public extension EnvironmentValues {
    var drydockDensity: DrydockDensity {
        get { self[DrydockDensityKey.self] }
        set { self[DrydockDensityKey.self] = newValue }
    }
}

public extension View {
    /// Apply a density mode to this view subtree (affects `.drydockPaddingY` and `.drydockText`).
    func drydockDensity(_ density: DrydockDensity) -> some View {
        environment(\.drydockDensity, density)
    }
}

// MARK: - Token-driven padding

public extension View {
    /// Vertical padding from a **density** token (responds to the active density, via the brand).
    func drydockPaddingY(_ token: DrydockDensitySpace) -> some View {
        modifier(DrydockPaddingY(token: token))
    }

    /// Horizontal padding from a **spacing** token (brand-scoped, density-independent).
    func drydockPaddingX(_ token: DrydockSpace) -> some View {
        modifier(DrydockPaddingX(token: token))
    }

    /// Convenience: x from a spacing token, y from a density token.
    func drydockPadding(x: DrydockSpace, y: DrydockDensitySpace) -> some View {
        drydockPaddingX(x).drydockPaddingY(y)
    }
}

private struct DrydockPaddingY: ViewModifier {
    let token: DrydockDensitySpace
    @Environment(\.drydockDensity) private var density
    @Environment(\.drydockTheme) private var theme
    func body(content: Content) -> some View {
        content.padding(.vertical, density.value(token, brand: theme.brand))
    }
}

private struct DrydockPaddingX: ViewModifier {
    let token: DrydockSpace
    @Environment(\.drydockTheme) private var theme
    func body(content: Content) -> some View {
        content.padding(.horizontal, theme.brand.value(token))
    }
}
