//
//  FontAlias.swift
//  DrydockKit
//
//  Brand tokens carry human/Figma display names like "IBM 3270 Semi-Condensed",
//  but iOS resolves bundled fonts by their *PostScript* name (here, "3270SemiCondensed").
//  This file maps the display names used in `tokens/brands/*.json` to the actual
//  PostScript names exposed by the bundled .ttf/.otf files in Resources/Fonts.
//
//  When a brand adds a new font family, add its mapping here.
//

import SwiftUI
import CoreText

public enum DrydockFontAlias {
    /// Display name (as used in brand tokens) → PostScript name (as Font.custom expects).
    /// Keep entries lowercased on the key side; lookup is case-insensitive.
    private static let map: [String: String] = [
        // single-file families (one PostScript name covers the family)
        "snowbell":                  "Snowbell",
        "ibm 3270 semi-condensed":   "3270SemiCondensed",
        "paris script":              "ParisScript-Regular",
        "hamilton script":           "HamiltonScript-Regular",
        "charlotte":                 "Charlotte",
        "alice":                     "Alice-Regular",

        // multi-weight families: alias maps to the "Regular" PostScript name.
        // SwiftUI's .weight() modifier then synthesizes weights for the bundled face.
        // (We don't yet do per-weight PostScript selection — that's a follow-up if
        // synthesized weights look off for any specific brand.)
        "oxanium":                   "Oxanium-Regular",
        "ibm plex sans":             "IBMPlexSans-Regular",
        "open sans":                 "OpenSans-Regular",
        "space grotesk":             "SpaceGrotesk-Regular",
        "raleway":                   "Raleway-Regular",
        "refrigerator deluxe":       "RefrigeratorDeluxe",

        // system / TTC families — pass through; iOS resolves natively.
        "helvetica":                 "Helvetica",
        "futura":                    "Futura",

        // No iOS-renderable file bundled (woff2-only). Returns nil so the caller
        // can fall back to the system font.
        // "excon variable":         nil,
    ]

    /// Resolve a brand font display name to the PostScript name iOS expects.
    /// Returns the input unchanged when no mapping exists, so unknown families
    /// still get a best-effort lookup (and obvious in font inspection).
    public static func resolve(_ displayName: String) -> String {
        map[displayName.lowercased()] ?? displayName
    }

    /// The line height SwiftUI lays a face out at by itself at `size`: ascent + descent.
    /// SwiftUI leaves out the font's own leading (hhea lineGap), so counting it over-corrects
    /// every face that has one (Oxanium, IBM 3270, Snowbell); measured on iOS, 2026-12-11.
    /// This is what `lineSpacing` is added to. A face that isn't registered measures as the
    /// system's fallback, the face SwiftUI would draw instead.
    public static func naturalLineHeight(_ displayName: String, size: CGFloat) -> CGFloat {
        let font = CTFontCreateWithName(resolve(displayName) as CFString, size, nil)
        return CTFontGetAscent(font) + CTFontGetDescent(font)
    }
}

/// Convenience initializer used by DrydockKit's typography helpers.
public extension Font {
    /// Build a custom font from a Drydock brand display name (PostScript-aware).
    static func drydockCustom(_ displayName: String, size: CGFloat) -> Font {
        .custom(DrydockFontAlias.resolve(displayName), size: size)
    }
}
