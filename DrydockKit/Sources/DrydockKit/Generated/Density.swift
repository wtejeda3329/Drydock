//
//  Density.swift
//  DrydockKit — GENERATED FILE. Do not edit by hand.
//  Source: Drydock tokens/ → generate-drydock-swift.mjs
//

import CoreGraphics

/// Density mode — the y-axis spacing + line-height scale (mirrors `data-density` on web).
public enum DrydockDensity: String, CaseIterable, Sendable {
    case tight
    case normal
    case loose

    public static let `default`: DrydockDensity = .normal
}

/// A density spacing token. Resolves to a brand spacing token per density mode.
public enum DrydockDensitySpace: String, CaseIterable, Sendable {
    case none
    case xs4 = "4xs"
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
    case xl12 = "12xl"
    case xl13 = "13xl"
    case xl14 = "14xl"
    case xl15 = "15xl"
    case xl16 = "16xl"
    case xl17 = "17xl"
    case xl18 = "18xl"
    case xl19 = "19xl"
    case xl20 = "20xl"
    case xl21 = "21xl"
    case xl22 = "22xl"
    case xl23 = "23xl"
}

public extension DrydockDensity {
    /// The brand spacing token this density token maps to in this mode.
    func spaceToken(_ token: DrydockDensitySpace) -> DrydockSpace {
        switch (self, token) {
        case (.tight, .none): return .none
        case (.tight, .xs4): return .xs4
        case (.tight, .xs3): return .xs4
        case (.tight, .xs2): return .xs3
        case (.tight, .xs): return .xs2
        case (.tight, .sm): return .xs
        case (.tight, .md): return .sm
        case (.tight, .lg): return .md
        case (.tight, .xl): return .md
        case (.tight, .xl2): return .lg
        case (.tight, .xl3): return .xl
        case (.tight, .xl4): return .xl2
        case (.tight, .xl5): return .xl3
        case (.tight, .xl6): return .xl4
        case (.tight, .xl7): return .xl4
        case (.tight, .xl8): return .xl5
        case (.tight, .xl9): return .xl6
        case (.tight, .xl10): return .xl7
        case (.tight, .xl11): return .xl7
        case (.tight, .xl12): return .xl8
        case (.tight, .xl13): return .xl8
        case (.tight, .xl14): return .xl9
        case (.tight, .xl15): return .xl9
        case (.tight, .xl16): return .xl10
        case (.tight, .xl17): return .xl10
        case (.tight, .xl18): return .xl11
        case (.tight, .xl19): return .xl11
        case (.tight, .xl20): return .xl12
        case (.tight, .xl21): return .xl13
        case (.tight, .xl22): return .xl14
        case (.tight, .xl23): return .xl15
        case (.normal, .none): return .none
        case (.normal, .xs4): return .xs4
        case (.normal, .xs3): return .xs3
        case (.normal, .xs2): return .xs2
        case (.normal, .xs): return .xs
        case (.normal, .sm): return .sm
        case (.normal, .md): return .md
        case (.normal, .lg): return .lg
        case (.normal, .xl): return .xl
        case (.normal, .xl2): return .xl2
        case (.normal, .xl3): return .xl3
        case (.normal, .xl4): return .xl4
        case (.normal, .xl5): return .xl5
        case (.normal, .xl6): return .xl6
        case (.normal, .xl7): return .xl7
        case (.normal, .xl8): return .xl8
        case (.normal, .xl9): return .xl9
        case (.normal, .xl10): return .xl10
        case (.normal, .xl11): return .xl11
        case (.normal, .xl12): return .xl12
        case (.normal, .xl13): return .xl13
        case (.normal, .xl14): return .xl14
        case (.normal, .xl15): return .xl15
        case (.normal, .xl16): return .xl16
        case (.normal, .xl17): return .xl17
        case (.normal, .xl18): return .xl18
        case (.normal, .xl19): return .xl19
        case (.normal, .xl20): return .xl20
        case (.normal, .xl21): return .xl21
        case (.normal, .xl22): return .xl22
        case (.normal, .xl23): return .xl23
        case (.loose, .none): return .none
        case (.loose, .xs4): return .xs4
        case (.loose, .xs3): return .xs2
        case (.loose, .xs2): return .xs2
        case (.loose, .xs): return .sm
        case (.loose, .sm): return .md
        case (.loose, .md): return .lg
        case (.loose, .lg): return .xl2
        case (.loose, .xl): return .xl3
        case (.loose, .xl2): return .xl4
        case (.loose, .xl3): return .xl5
        case (.loose, .xl4): return .xl6
        case (.loose, .xl5): return .xl7
        case (.loose, .xl6): return .xl8
        case (.loose, .xl7): return .xl10
        case (.loose, .xl8): return .xl11
        case (.loose, .xl9): return .xl12
        case (.loose, .xl10): return .xl13
        case (.loose, .xl11): return .xl15
        case (.loose, .xl12): return .xl16
        case (.loose, .xl13): return .xl17
        case (.loose, .xl14): return .xl19
        case (.loose, .xl15): return .xl21
        case (.loose, .xl16): return .xl23
        case (.loose, .xl17): return .xl23
        case (.loose, .xl18): return .xl23
        case (.loose, .xl19): return .xl23
        case (.loose, .xl20): return .xl23
        case (.loose, .xl21): return .xl23
        case (.loose, .xl22): return .xl23
        case (.loose, .xl23): return .xl23
        }
    }

    /// Resolve a density spacing token to points for this mode and brand.
    func value(_ token: DrydockDensitySpace, brand: DrydockBrand) -> CGFloat {
        brand.value(spaceToken(token))
    }

    /// The brand line-height token this density mode selects.
    var lineHeightToken: DrydockLineHeight {
        switch self {
        case .tight: return .tight
        case .normal: return .normal
        case .loose: return .loose
        }
    }

    /// The line-height multiplier for this mode, resolved through the brand.
    func lineHeight(brand: DrydockBrand) -> CGFloat {
        lineHeightToken.multiplier(for: brand)
    }
}
