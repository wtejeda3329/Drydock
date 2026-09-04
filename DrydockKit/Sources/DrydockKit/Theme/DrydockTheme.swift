//
//  DrydockTheme.swift
//  DrydockKit
//
//  Bundles a brand + appearance into a single resolved theme, and exposes it
//  through the SwiftUI environment so views read tokens contextually:
//
//      ContentView()
//          .drydockTheme(.deadbyte, .dark)
//
//      // inside a view:
//      @Environment(\.drydockTheme) private var theme
//      Text("Hi").foregroundStyle(theme.colors.textPrimary)
//

import SwiftUI

/// A fully-resolved theme: a brand, an appearance, and the color set for that pair.
/// Scales (spacing, corners, type) are brand-scoped and read via the brand directly.
public struct DrydockTheme: Sendable {
    public let brand: DrydockBrand
    public let appearance: DrydockAppearance
    public let colors: DrydockColors

    public init(brand: DrydockBrand, appearance: DrydockAppearance) {
        self.brand = brand
        self.appearance = appearance
        self.colors = DrydockColors.resolve(brand: brand, appearance: appearance)
    }

    // MARK: Scale convenience (brand-scoped)
    public func space(_ token: DrydockSpace) -> CGFloat { brand.value(token) }
    public func corner(_ token: DrydockCorner) -> CGFloat { brand.value(token) }
    public func fontSize(_ token: DrydockFontSize) -> CGFloat { token.points(for: brand) }
    /// Unitless line-height multiplier for a token (CSS `line-height: 1.5`).
    public func lineHeight(_ token: DrydockLineHeight) -> CGFloat { token.multiplier(for: brand) }
    /// Points for a density-driven padding token, resolved through this brand.
    public func densitySpace(_ token: DrydockDensitySpace, density: DrydockDensity) -> CGFloat { density.value(token, brand: brand) }

    /// The DeadByte default theme.
    public static let `default` = DrydockTheme(brand: .default, appearance: .dark)
}

// MARK: - Environment

private struct DrydockThemeKey: EnvironmentKey {
    static let defaultValue: DrydockTheme = .default
}

public extension EnvironmentValues {
    var drydockTheme: DrydockTheme {
        get { self[DrydockThemeKey.self] }
        set { self[DrydockThemeKey.self] = newValue }
    }
}

public extension View {
    /// Apply a Drydock brand + appearance to this view subtree.
    func drydockTheme(_ brand: DrydockBrand, _ appearance: DrydockAppearance) -> some View {
        environment(\.drydockTheme, DrydockTheme(brand: brand, appearance: appearance))
    }

    /// Apply a pre-built theme.
    func drydockTheme(_ theme: DrydockTheme) -> some View {
        environment(\.drydockTheme, theme)
    }
}
