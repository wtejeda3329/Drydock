//
//  Typography+Font.swift
//  DrydockKit
//
//  Stable helpers (not generated) that turn the generated typography tables into
//  SwiftUI `Font` values. The `{role}-{size}-{weight}` model from Drydock maps to:
//
//      theme.font(.headerLg, weight: .headerMedium)
//      // role (header) comes from the size token; family picked from the brand.
//

import SwiftUI

public extension DrydockBrand {
    /// Family name for a typography role.
    func fontFamily(for role: DrydockFontSize.Role) -> String {
        switch role {
        case .display: return fontFamilies.display
        case .header: return fontFamilies.header
        case .body: return fontFamilies.body
        }
    }

    /// Build a Font for a size token, with an explicit weight token.
    func font(_ size: DrydockFontSize, weight: DrydockFontWeight) -> Font {
        let family = fontFamily(for: size.role)
        let points = size.points(for: self)
        return Font.drydockCustom(family, size: points).weight(Self.swiftWeight(weight.numeric(for: self)))
    }

    /// Build a Font for a size token using the role's regular weight.
    func font(_ size: DrydockFontSize) -> Font {
        Font.drydockCustom(fontFamily(for: size.role), size: size.points(for: self))
    }

    /// The accent (script) font at a given point size.
    func accentFont(size: CGFloat) -> Font {
        Font.drydockCustom(fontFamilies.accent, size: size)
    }

    static func swiftWeight(_ numeric: Int) -> Font.Weight {
        switch numeric {
        case ..<200: return .ultraLight
        case ..<300: return .thin
        case ..<400: return .light
        case ..<500: return .regular
        case ..<600: return .medium
        case ..<700: return .semibold
        case ..<800: return .bold
        case ..<900: return .heavy
        default: return .black
        }
    }
}

public extension DrydockTheme {
    /// Build a Font for this theme's brand.
    func font(_ size: DrydockFontSize, weight: DrydockFontWeight) -> Font {
        brand.font(size, weight: weight)
    }
    func font(_ size: DrydockFontSize) -> Font { brand.font(size) }
}
