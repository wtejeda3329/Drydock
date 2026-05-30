//
//  Density+Environment.swift
//  DrydockKit
//
//  Density (tight/normal/loose) flows through the environment like the theme, and
//  drives y-axis padding. The Drydock rule:
//
//      • Y-axis padding  → density tokens  (.drydockPaddingY) — responds to density
//      • X-axis padding  → spacing tokens  (.drydockPaddingX) — brand-scoped, fixed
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
    /// Apply a density mode to this view subtree (affects `.drydockPaddingY`).
    func drydockDensity(_ density: DrydockDensity) -> some View {
        environment(\.drydockDensity, density)
    }
}

// MARK: - Token-driven padding

public extension View {
    /// Vertical padding from a **density** token (responds to the active density).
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
    func body(content: Content) -> some View {
        content.padding(.vertical, density.value(token))
    }
}

private struct DrydockPaddingX: ViewModifier {
    let token: DrydockSpace
    @Environment(\.drydockTheme) private var theme
    func body(content: Content) -> some View {
        content.padding(.horizontal, theme.brand.value(token))
    }
}
