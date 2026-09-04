//
//  TextStyle+Font.swift
//  DrydockKit
//
//  Turns a generated DrydockTextStyle (a reference to font-size / line-height /
//  weight / family tokens) into a live SwiftUI font + line spacing, resolved for
//  a brand AND a density. Because the style holds token *references*, changing a
//  token value and regenerating cascades to every style — nothing here is baked.
//
//  Line height: styles default to `.density` (web: `var(--dd-density-line-height)`),
//  so tight / normal / loose density changes the type rhythm, and each density
//  level resolves to the BRAND's own tight / normal / loose multiplier.
//
//  Usage:
//      Text("Title").drydockText(.headerLg)
//      Text("Body").drydockText(.bodyMdSemibold)
//

import SwiftUI

public extension DrydockBrand {
    /// The font-family name for a text style's family role.
    func familyName(for family: DrydockTextStyle.Family) -> String {
        switch family {
        case .display: return fontFamilies.display
        case .header: return fontFamilies.header
        case .body: return fontFamilies.body
        case .accent: return fontFamilies.accent
        }
    }

    /// Build the SwiftUI `Font` for a composite text style (family + size + weight).
    func font(_ style: DrydockTextStyle) -> Font {
        Font.drydockCustom(familyName(for: style.family), size: style.size.points(for: self))
            .weight(Self.swiftWeight(style.weight.numeric(for: self)))
    }

    /// The unitless line-height multiplier for a text style (CSS `line-height: 1.5`).
    func lineHeightMultiplier(_ style: DrydockTextStyle, density: DrydockDensity = .default) -> CGFloat {
        switch style.lineHeight {
        case .density: return density.lineHeight(brand: self)
        case .token(let token): return token.multiplier(for: self)
        }
    }

    /// The line-height (points) for a composite text style: font size × multiplier.
    func lineHeight(_ style: DrydockTextStyle, density: DrydockDensity = .default) -> CGFloat {
        style.size.points(for: self) * lineHeightMultiplier(style, density: density)
    }
}

public extension DrydockTheme {
    func font(_ style: DrydockTextStyle) -> Font { brand.font(style) }
    func lineHeight(_ style: DrydockTextStyle, density: DrydockDensity = .default) -> CGFloat {
        brand.lineHeight(style, density: density)
    }
}

// MARK: - View modifier

/// Applies a composite Drydock text style (font family/size/weight + line height)
/// using the brand from `\.drydockTheme` and the density from `\.drydockDensity`.
public extension View {
    func drydockText(_ style: DrydockTextStyle) -> some View {
        modifier(DrydockTextModifier(style: style))
    }
}

private struct DrydockTextModifier: ViewModifier {
    let style: DrydockTextStyle
    @Environment(\.drydockTheme) private var theme
    @Environment(\.drydockDensity) private var density

    func body(content: Content) -> some View {
        let size = style.size.points(for: theme.brand)
        let lineHeight = theme.brand.lineHeight(style, density: density)
        // SwiftUI lineSpacing is the gap *between* lines; CSS line-height is the
        // total line box. Approximate the box by adding the leading (lh - size).
        return content
            .font(theme.brand.font(style))
            .lineSpacing(max(0, lineHeight - size))
    }
}
