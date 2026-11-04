//
//  Typography.swift
//  DrydockKit — GENERATED FILE. Do not edit by hand.
//  Source: Drydock tokens/ → generate-drydock-swift.mjs
//

import SwiftUI

/// The four font-family roles for a brand.
public struct DrydockFontFamilies: Sendable {
    public let display: String
    public let header: String
    public let body: String
    public let accent: String
}

public extension DrydockBrand {
    var fontFamilies: DrydockFontFamilies {
        switch self {
        case .combjelly:
            return DrydockFontFamilies(display: "Alice", header: "Space Grotesk", body: "IBM Plex Sans", accent: "Paris Script")
        case .lyfeboat:
            return DrydockFontFamilies(display: "Raleway", header: "Raleway", body: "Open Sans", accent: "Hamilton Script")
        case .swaytide:
            return DrydockFontFamilies(display: "Futura", header: "Space Grotesk", body: "Open Sans", accent: "Charlotte")
        case .drydock:
            return DrydockFontFamilies(display: "Refrigerator Deluxe", header: "Helvetica", body: "IBM Plex Sans", accent: "Paris Script")
        case .deadbyte:
            return DrydockFontFamilies(display: "Snowbell", header: "IBM 3270 Semi-Condensed", body: "Oxanium", accent: "Paris Script")
        case .ddMonoSharp:
            return DrydockFontFamilies(display: "Refrigerator Deluxe", header: "Helvetica", body: "IBM Plex Sans", accent: "Paris Script")
        }
    }
}

/// A font-size token. `.role` reflects the family it belongs to.
public enum DrydockFontSize: String, CaseIterable, Sendable {
    case body3xs = "body-3xs"
    case body2xs = "body-2xs"
    case bodyXs = "body-xs"
    case bodySm = "body-sm"
    case bodyDefault = "body-default"
    case bodyLg = "body-lg"
    case bodyXl = "body-xl"
    case body2xl = "body-2xl"
    case body3xl = "body-3xl"
    case body4xl = "body-4xl"
    case body5xl = "body-5xl"
    case header5xs = "header-5xs"
    case header4xs = "header-4xs"
    case header3xs = "header-3xs"
    case header2xs = "header-2xs"
    case headerXs = "header-xs"
    case headerSm = "header-sm"
    case headerDefault = "header-default"
    case headerLg = "header-lg"
    case headerXl = "header-xl"
    case header2xl = "header-2xl"
    case header3xl = "header-3xl"
    case header4xl = "header-4xl"
    case header5xl = "header-5xl"
    case display3xs = "display-3xs"
    case display2xs = "display-2xs"
    case displayXs = "display-xs"
    case displaySm = "display-sm"
    case displayDefault = "display-default"
    case displayLg = "display-lg"
    case displayXl = "display-xl"
    case display2xl = "display-2xl"

    public enum Role: Sendable { case body, header, display }

    public var role: Role {
        switch self {
        case .body3xs: return .body
        case .body2xs: return .body
        case .bodyXs: return .body
        case .bodySm: return .body
        case .bodyDefault: return .body
        case .bodyLg: return .body
        case .bodyXl: return .body
        case .body2xl: return .body
        case .body3xl: return .body
        case .body4xl: return .body
        case .body5xl: return .body
        case .header5xs: return .header
        case .header4xs: return .header
        case .header3xs: return .header
        case .header2xs: return .header
        case .headerXs: return .header
        case .headerSm: return .header
        case .headerDefault: return .header
        case .headerLg: return .header
        case .headerXl: return .header
        case .header2xl: return .header
        case .header3xl: return .header
        case .header4xl: return .header
        case .header5xl: return .header
        case .display3xs: return .display
        case .display2xs: return .display
        case .displayXs: return .display
        case .displaySm: return .display
        case .displayDefault: return .display
        case .displayLg: return .display
        case .displayXl: return .display
        case .display2xl: return .display
        }
    }

    public func points(for brand: DrydockBrand) -> CGFloat {
        switch (brand, self) {
        case (.combjelly, .body3xs): return 8
        case (.combjelly, .body2xs): return 10
        case (.combjelly, .bodyXs): return 12
        case (.combjelly, .bodySm): return 14
        case (.combjelly, .bodyDefault): return 16
        case (.combjelly, .bodyLg): return 18
        case (.combjelly, .bodyXl): return 20
        case (.combjelly, .body2xl): return 24
        case (.combjelly, .body3xl): return 28
        case (.combjelly, .body4xl): return 32
        case (.combjelly, .body5xl): return 36
        case (.combjelly, .header5xs): return 12
        case (.combjelly, .header4xs): return 16
        case (.combjelly, .header3xs): return 20
        case (.combjelly, .header2xs): return 24
        case (.combjelly, .headerXs): return 28
        case (.combjelly, .headerSm): return 32
        case (.combjelly, .headerDefault): return 36
        case (.combjelly, .headerLg): return 40
        case (.combjelly, .headerXl): return 44
        case (.combjelly, .header2xl): return 48
        case (.combjelly, .header3xl): return 56
        case (.combjelly, .header4xl): return 60
        case (.combjelly, .header5xl): return 72
        case (.combjelly, .display3xs): return 28
        case (.combjelly, .display2xs): return 36
        case (.combjelly, .displayXs): return 48
        case (.combjelly, .displaySm): return 60
        case (.combjelly, .displayDefault): return 72
        case (.combjelly, .displayLg): return 84
        case (.combjelly, .displayXl): return 100
        case (.combjelly, .display2xl): return 120
        case (.lyfeboat, .body3xs): return 8
        case (.lyfeboat, .body2xs): return 10
        case (.lyfeboat, .bodyXs): return 12
        case (.lyfeboat, .bodySm): return 14
        case (.lyfeboat, .bodyDefault): return 16
        case (.lyfeboat, .bodyLg): return 18
        case (.lyfeboat, .bodyXl): return 20
        case (.lyfeboat, .body2xl): return 24
        case (.lyfeboat, .body3xl): return 28
        case (.lyfeboat, .body4xl): return 32
        case (.lyfeboat, .body5xl): return 36
        case (.lyfeboat, .header5xs): return 12
        case (.lyfeboat, .header4xs): return 16
        case (.lyfeboat, .header3xs): return 20
        case (.lyfeboat, .header2xs): return 24
        case (.lyfeboat, .headerXs): return 28
        case (.lyfeboat, .headerSm): return 32
        case (.lyfeboat, .headerDefault): return 36
        case (.lyfeboat, .headerLg): return 40
        case (.lyfeboat, .headerXl): return 44
        case (.lyfeboat, .header2xl): return 48
        case (.lyfeboat, .header3xl): return 56
        case (.lyfeboat, .header4xl): return 60
        case (.lyfeboat, .header5xl): return 72
        case (.lyfeboat, .display3xs): return 28
        case (.lyfeboat, .display2xs): return 36
        case (.lyfeboat, .displayXs): return 48
        case (.lyfeboat, .displaySm): return 60
        case (.lyfeboat, .displayDefault): return 72
        case (.lyfeboat, .displayLg): return 84
        case (.lyfeboat, .displayXl): return 100
        case (.lyfeboat, .display2xl): return 120
        case (.swaytide, .body3xs): return 8
        case (.swaytide, .body2xs): return 10
        case (.swaytide, .bodyXs): return 12
        case (.swaytide, .bodySm): return 14
        case (.swaytide, .bodyDefault): return 16
        case (.swaytide, .bodyLg): return 18
        case (.swaytide, .bodyXl): return 20
        case (.swaytide, .body2xl): return 24
        case (.swaytide, .body3xl): return 28
        case (.swaytide, .body4xl): return 32
        case (.swaytide, .body5xl): return 36
        case (.swaytide, .header5xs): return 12
        case (.swaytide, .header4xs): return 16
        case (.swaytide, .header3xs): return 20
        case (.swaytide, .header2xs): return 24
        case (.swaytide, .headerXs): return 28
        case (.swaytide, .headerSm): return 32
        case (.swaytide, .headerDefault): return 36
        case (.swaytide, .headerLg): return 40
        case (.swaytide, .headerXl): return 44
        case (.swaytide, .header2xl): return 48
        case (.swaytide, .header3xl): return 56
        case (.swaytide, .header4xl): return 60
        case (.swaytide, .header5xl): return 72
        case (.swaytide, .display3xs): return 28
        case (.swaytide, .display2xs): return 36
        case (.swaytide, .displayXs): return 48
        case (.swaytide, .displaySm): return 60
        case (.swaytide, .displayDefault): return 72
        case (.swaytide, .displayLg): return 84
        case (.swaytide, .displayXl): return 100
        case (.swaytide, .display2xl): return 120
        case (.drydock, .body3xs): return 8
        case (.drydock, .body2xs): return 10
        case (.drydock, .bodyXs): return 12
        case (.drydock, .bodySm): return 14
        case (.drydock, .bodyDefault): return 16
        case (.drydock, .bodyLg): return 18
        case (.drydock, .bodyXl): return 20
        case (.drydock, .body2xl): return 24
        case (.drydock, .body3xl): return 28
        case (.drydock, .body4xl): return 32
        case (.drydock, .body5xl): return 36
        case (.drydock, .header5xs): return 12
        case (.drydock, .header4xs): return 16
        case (.drydock, .header3xs): return 20
        case (.drydock, .header2xs): return 24
        case (.drydock, .headerXs): return 28
        case (.drydock, .headerSm): return 32
        case (.drydock, .headerDefault): return 36
        case (.drydock, .headerLg): return 40
        case (.drydock, .headerXl): return 44
        case (.drydock, .header2xl): return 48
        case (.drydock, .header3xl): return 56
        case (.drydock, .header4xl): return 60
        case (.drydock, .header5xl): return 72
        case (.drydock, .display3xs): return 36
        case (.drydock, .display2xs): return 48
        case (.drydock, .displayXs): return 60
        case (.drydock, .displaySm): return 72
        case (.drydock, .displayDefault): return 84
        case (.drydock, .displayLg): return 100
        case (.drydock, .displayXl): return 120
        case (.drydock, .display2xl): return 120
        case (.deadbyte, .body3xs): return 8
        case (.deadbyte, .body2xs): return 10
        case (.deadbyte, .bodyXs): return 12
        case (.deadbyte, .bodySm): return 14
        case (.deadbyte, .bodyDefault): return 16
        case (.deadbyte, .bodyLg): return 18
        case (.deadbyte, .bodyXl): return 20
        case (.deadbyte, .body2xl): return 24
        case (.deadbyte, .body3xl): return 28
        case (.deadbyte, .body4xl): return 32
        case (.deadbyte, .body5xl): return 36
        case (.deadbyte, .header5xs): return 12
        case (.deadbyte, .header4xs): return 16
        case (.deadbyte, .header3xs): return 20
        case (.deadbyte, .header2xs): return 24
        case (.deadbyte, .headerXs): return 28
        case (.deadbyte, .headerSm): return 32
        case (.deadbyte, .headerDefault): return 36
        case (.deadbyte, .headerLg): return 40
        case (.deadbyte, .headerXl): return 44
        case (.deadbyte, .header2xl): return 48
        case (.deadbyte, .header3xl): return 56
        case (.deadbyte, .header4xl): return 60
        case (.deadbyte, .header5xl): return 72
        case (.deadbyte, .display3xs): return 28
        case (.deadbyte, .display2xs): return 36
        case (.deadbyte, .displayXs): return 48
        case (.deadbyte, .displaySm): return 60
        case (.deadbyte, .displayDefault): return 72
        case (.deadbyte, .displayLg): return 84
        case (.deadbyte, .displayXl): return 84
        case (.deadbyte, .display2xl): return 120
        case (.ddMonoSharp, .body3xs): return 8
        case (.ddMonoSharp, .body2xs): return 10
        case (.ddMonoSharp, .bodyXs): return 12
        case (.ddMonoSharp, .bodySm): return 14
        case (.ddMonoSharp, .bodyDefault): return 16
        case (.ddMonoSharp, .bodyLg): return 18
        case (.ddMonoSharp, .bodyXl): return 20
        case (.ddMonoSharp, .body2xl): return 24
        case (.ddMonoSharp, .body3xl): return 28
        case (.ddMonoSharp, .body4xl): return 32
        case (.ddMonoSharp, .body5xl): return 36
        case (.ddMonoSharp, .header5xs): return 12
        case (.ddMonoSharp, .header4xs): return 16
        case (.ddMonoSharp, .header3xs): return 20
        case (.ddMonoSharp, .header2xs): return 24
        case (.ddMonoSharp, .headerXs): return 28
        case (.ddMonoSharp, .headerSm): return 32
        case (.ddMonoSharp, .headerDefault): return 36
        case (.ddMonoSharp, .headerLg): return 40
        case (.ddMonoSharp, .headerXl): return 44
        case (.ddMonoSharp, .header2xl): return 48
        case (.ddMonoSharp, .header3xl): return 56
        case (.ddMonoSharp, .header4xl): return 60
        case (.ddMonoSharp, .header5xl): return 72
        case (.ddMonoSharp, .display3xs): return 36
        case (.ddMonoSharp, .display2xs): return 48
        case (.ddMonoSharp, .displayXs): return 60
        case (.ddMonoSharp, .displaySm): return 72
        case (.ddMonoSharp, .displayDefault): return 84
        case (.ddMonoSharp, .displayLg): return 100
        case (.ddMonoSharp, .displayXl): return 120
        case (.ddMonoSharp, .display2xl): return 120
        }
    }
}

/// A step of the type ladder: one size per name in every family (`md` = 16). Desktop points.
public enum DrydockTypeSize: String, CaseIterable, Sendable {
    case xs3 = "3xs"
    case xs2 = "2xs"
    case xs
    case sm
    case md
    case lg
    case xl
    case xl2 = "2xl"
    case xl3 = "3xl"
    case xl4 = "4xl"
    case xl5 = "5xl"
    case xl6 = "6xl"
    case xl7 = "7xl"
    case xl8 = "8xl"
    case xl9 = "9xl"
    case xl10 = "10xl"
    case xl11 = "11xl"

    public var points: CGFloat {
        switch self {
        case .xs3: return 8
        case .xs2: return 10
        case .xs: return 12
        case .sm: return 14
        case .md: return 16
        case .lg: return 18
        case .xl: return 20
        case .xl2: return 24
        case .xl3: return 28
        case .xl4: return 32
        case .xl5: return 36
        case .xl6: return 40
        case .xl7: return 48
        case .xl8: return 60
        case .xl9: return 72
        case .xl10: return 84
        case .xl11: return 100
        }
    }
}

/// The families whose size a brand's factor multiplies (type-scale.mjs).
public enum DrydockTypeFactor: String, CaseIterable, Sendable {
    case display
    case accent
}

public extension DrydockBrand {
    /// Display / accent sizes × this, measured so the brand's face covers the same area as CombJelly's.
    func typeFactor(_ family: DrydockTypeFactor) -> CGFloat {
        switch (self, family) {
        case (.combjelly, .display): return 1
        case (.combjelly, .accent): return 1
        case (.lyfeboat, .display): return 0.93
        case (.lyfeboat, .accent): return 1.13
        case (.swaytide, .display): return 0.9
        case (.swaytide, .accent): return 1.34
        case (.drydock, .display): return 1.13
        case (.drydock, .accent): return 1
        case (.deadbyte, .display): return 0.65
        case (.deadbyte, .accent): return 1
        case (.ddMonoSharp, .display): return 1.13
        case (.ddMonoSharp, .accent): return 1
        }
    }
}

/// A named font-weight token.
public enum DrydockFontWeight: String, CaseIterable, Sendable {
    case bodyLight = "body-light"
    case bodyRegular = "body-regular"
    case bodyMedium = "body-medium"
    case bodySemibold = "body-semibold"
    case bodyBold = "body-bold"
    case bodyExtraBold = "body-extra-bold"
    case headerLight = "header-light"
    case headerRegular = "header-regular"
    case headerMedium = "header-medium"
    case headerSemibold = "header-semibold"
    case headerBold = "header-bold"
    case headerExtraBold = "header-extra-bold"
    case displayLight = "display-light"
    case displayRegular = "display-regular"
    case displayMedium = "display-medium"
    case displaySemibold = "display-semibold"
    case displayBold = "display-bold"
    case displayExtraBold = "display-extra-bold"
    case accent
    case labelTextWeight = "label-text-weight"

    public func numeric(for brand: DrydockBrand) -> Int {
        switch (brand, self) {
        case (.combjelly, .bodyLight): return 300
        case (.combjelly, .bodyRegular): return 400
        case (.combjelly, .bodyMedium): return 500
        case (.combjelly, .bodySemibold): return 600
        case (.combjelly, .bodyBold): return 700
        case (.combjelly, .bodyExtraBold): return 800
        case (.combjelly, .headerLight): return 300
        case (.combjelly, .headerRegular): return 400
        case (.combjelly, .headerMedium): return 500
        case (.combjelly, .headerSemibold): return 600
        case (.combjelly, .headerBold): return 700
        case (.combjelly, .headerExtraBold): return 800
        case (.combjelly, .displayLight): return 400
        case (.combjelly, .displayRegular): return 400
        case (.combjelly, .displayMedium): return 400
        case (.combjelly, .displaySemibold): return 400
        case (.combjelly, .displayBold): return 400
        case (.combjelly, .displayExtraBold): return 400
        case (.combjelly, .accent): return 400
        case (.combjelly, .labelTextWeight): return 600
        case (.lyfeboat, .bodyLight): return 300
        case (.lyfeboat, .bodyRegular): return 400
        case (.lyfeboat, .bodyMedium): return 500
        case (.lyfeboat, .bodySemibold): return 600
        case (.lyfeboat, .bodyBold): return 700
        case (.lyfeboat, .bodyExtraBold): return 800
        case (.lyfeboat, .headerLight): return 300
        case (.lyfeboat, .headerRegular): return 400
        case (.lyfeboat, .headerMedium): return 500
        case (.lyfeboat, .headerSemibold): return 600
        case (.lyfeboat, .headerBold): return 700
        case (.lyfeboat, .headerExtraBold): return 800
        case (.lyfeboat, .displayLight): return 300
        case (.lyfeboat, .displayRegular): return 400
        case (.lyfeboat, .displayMedium): return 500
        case (.lyfeboat, .displaySemibold): return 600
        case (.lyfeboat, .displayBold): return 700
        case (.lyfeboat, .displayExtraBold): return 800
        case (.lyfeboat, .accent): return 400
        case (.lyfeboat, .labelTextWeight): return 600
        case (.swaytide, .bodyLight): return 300
        case (.swaytide, .bodyRegular): return 400
        case (.swaytide, .bodyMedium): return 500
        case (.swaytide, .bodySemibold): return 600
        case (.swaytide, .bodyBold): return 700
        case (.swaytide, .bodyExtraBold): return 800
        case (.swaytide, .headerLight): return 300
        case (.swaytide, .headerRegular): return 400
        case (.swaytide, .headerMedium): return 500
        case (.swaytide, .headerSemibold): return 600
        case (.swaytide, .headerBold): return 700
        case (.swaytide, .headerExtraBold): return 800
        case (.swaytide, .displayLight): return 300
        case (.swaytide, .displayRegular): return 400
        case (.swaytide, .displayMedium): return 500
        case (.swaytide, .displaySemibold): return 600
        case (.swaytide, .displayBold): return 700
        case (.swaytide, .displayExtraBold): return 800
        case (.swaytide, .accent): return 400
        case (.swaytide, .labelTextWeight): return 500
        case (.drydock, .bodyLight): return 300
        case (.drydock, .bodyRegular): return 400
        case (.drydock, .bodyMedium): return 500
        case (.drydock, .bodySemibold): return 600
        case (.drydock, .bodyBold): return 700
        case (.drydock, .bodyExtraBold): return 800
        case (.drydock, .headerLight): return 300
        case (.drydock, .headerRegular): return 400
        case (.drydock, .headerMedium): return 500
        case (.drydock, .headerSemibold): return 600
        case (.drydock, .headerBold): return 700
        case (.drydock, .headerExtraBold): return 800
        case (.drydock, .displayLight): return 400
        case (.drydock, .displayRegular): return 400
        case (.drydock, .displayMedium): return 500
        case (.drydock, .displaySemibold): return 600
        case (.drydock, .displayBold): return 700
        case (.drydock, .displayExtraBold): return 800
        case (.drydock, .accent): return 400
        case (.drydock, .labelTextWeight): return 700
        case (.deadbyte, .bodyLight): return 300
        case (.deadbyte, .bodyRegular): return 400
        case (.deadbyte, .bodyMedium): return 500
        case (.deadbyte, .bodySemibold): return 600
        case (.deadbyte, .bodyBold): return 700
        case (.deadbyte, .bodyExtraBold): return 800
        case (.deadbyte, .headerLight): return 300
        case (.deadbyte, .headerRegular): return 400
        case (.deadbyte, .headerMedium): return 500
        case (.deadbyte, .headerSemibold): return 600
        case (.deadbyte, .headerBold): return 700
        case (.deadbyte, .headerExtraBold): return 800
        case (.deadbyte, .displayLight): return 400
        case (.deadbyte, .displayRegular): return 400
        case (.deadbyte, .displayMedium): return 500
        case (.deadbyte, .displaySemibold): return 600
        case (.deadbyte, .displayBold): return 700
        case (.deadbyte, .displayExtraBold): return 800
        case (.deadbyte, .accent): return 400
        case (.deadbyte, .labelTextWeight): return 500
        case (.ddMonoSharp, .bodyLight): return 300
        case (.ddMonoSharp, .bodyRegular): return 400
        case (.ddMonoSharp, .bodyMedium): return 500
        case (.ddMonoSharp, .bodySemibold): return 600
        case (.ddMonoSharp, .bodyBold): return 700
        case (.ddMonoSharp, .bodyExtraBold): return 800
        case (.ddMonoSharp, .headerLight): return 300
        case (.ddMonoSharp, .headerRegular): return 400
        case (.ddMonoSharp, .headerMedium): return 500
        case (.ddMonoSharp, .headerSemibold): return 600
        case (.ddMonoSharp, .headerBold): return 700
        case (.ddMonoSharp, .headerExtraBold): return 800
        case (.ddMonoSharp, .displayLight): return 400
        case (.ddMonoSharp, .displayRegular): return 400
        case (.ddMonoSharp, .displayMedium): return 500
        case (.ddMonoSharp, .displaySemibold): return 600
        case (.ddMonoSharp, .displayBold): return 700
        case (.ddMonoSharp, .displayExtraBold): return 800
        case (.ddMonoSharp, .accent): return 400
        case (.ddMonoSharp, .labelTextWeight): return 700
        }
    }
}

/// A line-height token — a unitless multiplier of the font size (CSS `line-height: 1.5`).
/// The breakpoint defines the full scale; each brand picks its own tight / normal / loose.
public enum DrydockLineHeight: String, CaseIterable, Sendable {
    case extraTight = "extra-tight"
    case tight
    case normal
    case loose
    case extraLoose = "extra-loose"

    public func multiplier(for brand: DrydockBrand) -> CGFloat {
        switch (brand, self) {
        case (.combjelly, .extraTight): return 1
        case (.combjelly, .tight): return 1.25
        case (.combjelly, .normal): return 1.5
        case (.combjelly, .loose): return 1.75
        case (.combjelly, .extraLoose): return 2
        case (.lyfeboat, .extraTight): return 1
        case (.lyfeboat, .tight): return 1.25
        case (.lyfeboat, .normal): return 1.5
        case (.lyfeboat, .loose): return 1.75
        case (.lyfeboat, .extraLoose): return 2
        case (.swaytide, .extraTight): return 1
        case (.swaytide, .tight): return 1.25
        case (.swaytide, .normal): return 1.5
        case (.swaytide, .loose): return 1.75
        case (.swaytide, .extraLoose): return 2
        case (.drydock, .extraTight): return 1
        case (.drydock, .tight): return 1.25
        case (.drydock, .normal): return 1.5
        case (.drydock, .loose): return 1.75
        case (.drydock, .extraLoose): return 2
        case (.deadbyte, .extraTight): return 1
        case (.deadbyte, .tight): return 1.25
        case (.deadbyte, .normal): return 1.5
        case (.deadbyte, .loose): return 1.75
        case (.deadbyte, .extraLoose): return 2
        case (.ddMonoSharp, .extraTight): return 1
        case (.ddMonoSharp, .tight): return 1.25
        case (.ddMonoSharp, .normal): return 1.5
        case (.ddMonoSharp, .loose): return 1.75
        case (.ddMonoSharp, .extraLoose): return 2
        }
    }
}
