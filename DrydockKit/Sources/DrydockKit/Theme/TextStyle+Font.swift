//
//  TextStyle+Font.swift
//  DrydockKit
//
//  Turns a generated DrydockTextStyle (a reference to font-size / line-height /
//  weight / family tokens) into a live SwiftUI font + line spacing, resolved for
//  a brand. Because the style holds token *references*, changing a token value
//  and regenerating cascades to every style — nothing here is baked.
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

    /// The line-height (points) for a composite text style.
    func lineHeight(_ style: DrydockTextStyle) -> CGFloat {
        style.lineHeightToken.points(for: self)
    }
}

public extension DrydockTheme {
    func font(_ style: DrydockTextStyle) -> Font { brand.font(style) }
    func lineHeight(_ style: DrydockTextStyle) -> CGFloat { brand.lineHeight(style) }
}

// MARK: - View modifier

/// Applies a composite Drydock text style (font family/size/weight + line height)
/// using the brand from the surrounding `\.drydockTheme`.
public extension View {
    func drydockText(_ style: DrydockTextStyle) -> some View {
        modifier(DrydockTextModifier(style: style))
    }
}

private struct DrydockTextModifier: ViewModifier {
    let style: DrydockTextStyle
    @Environment(\.drydockTheme) private var theme

    func body(content: Content) -> some View {
        let size = style.size.points(for: theme.brand)
        let lineHeight = style.lineHeightToken.points(for: theme.brand)
        // SwiftUI lineSpacing is the gap *between* lines; CSS line-height is the
        // total line box. Approximate the box by adding the leading (lh - size).
        return content
            .font(theme.brand.font(style))
            .lineSpacing(max(0, lineHeight - size))
    }
}
