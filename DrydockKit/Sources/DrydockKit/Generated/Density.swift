//
//  Density.swift
//  DrydockKit — GENERATED FILE. Do not edit by hand.
//  Source: Drydock tokens/ → generate-drydock-swift.mjs
//

import CoreGraphics

/// Density mode — the y-axis spacing scale (mirrors `data-density` on web).
public enum DrydockDensity: String, CaseIterable, Sendable {
    case tight
    case normal
    case loose

    public static let `default`: DrydockDensity = .normal
}

/// A density spacing token (points). Global — not brand-scoped.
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
    /// Resolve a density spacing token to points for this density mode.
    func value(_ token: DrydockDensitySpace) -> CGFloat {
        switch (self, token) {
        case (.tight, .none): return 0
        case (.tight, .xs4): return 1
        case (.tight, .xs3): return 1
        case (.tight, .xs2): return 2
        case (.tight, .xs): return 4
        case (.tight, .sm): return 8
        case (.tight, .md): return 12
        case (.tight, .lg): return 16
        case (.tight, .xl): return 16
        case (.tight, .xl2): return 20
        case (.tight, .xl3): return 24
        case (.tight, .xl4): return 28
        case (.tight, .xl5): return 32
        case (.tight, .xl6): return 36
        case (.tight, .xl7): return 36
        case (.tight, .xl8): return 40
        case (.tight, .xl9): return 44
        case (.tight, .xl10): return 48
        case (.tight, .xl11): return 48
        case (.tight, .xl12): return 52
        case (.tight, .xl13): return 52
        case (.tight, .xl14): return 56
        case (.tight, .xl15): return 56
        case (.tight, .xl16): return 60
        case (.tight, .xl17): return 60
        case (.tight, .xl18): return 64
        case (.tight, .xl19): return 64
        case (.tight, .xl20): return 68
        case (.tight, .xl21): return 72
        case (.tight, .xl22): return 76
        case (.tight, .xl23): return 80
        case (.normal, .none): return 0
        case (.normal, .xs4): return 1
        case (.normal, .xs3): return 2
        case (.normal, .xs2): return 4
        case (.normal, .xs): return 8
        case (.normal, .sm): return 12
        case (.normal, .md): return 16
        case (.normal, .lg): return 20
        case (.normal, .xl): return 24
        case (.normal, .xl2): return 28
        case (.normal, .xl3): return 32
        case (.normal, .xl4): return 36
        case (.normal, .xl5): return 40
        case (.normal, .xl6): return 44
        case (.normal, .xl7): return 48
        case (.normal, .xl8): return 52
        case (.normal, .xl9): return 56
        case (.normal, .xl10): return 60
        case (.normal, .xl11): return 64
        case (.normal, .xl12): return 68
        case (.normal, .xl13): return 72
        case (.normal, .xl14): return 76
        case (.normal, .xl15): return 80
        case (.normal, .xl16): return 84
        case (.normal, .xl17): return 88
        case (.normal, .xl18): return 92
        case (.normal, .xl19): return 96
        case (.normal, .xl20): return 100
        case (.normal, .xl21): return 120
        case (.normal, .xl22): return 144
        case (.normal, .xl23): return 200
        case (.loose, .none): return 0
        case (.loose, .xs4): return 1
        case (.loose, .xs3): return 4
        case (.loose, .xs2): return 4
        case (.loose, .xs): return 12
        case (.loose, .sm): return 16
        case (.loose, .md): return 20
        case (.loose, .lg): return 28
        case (.loose, .xl): return 32
        case (.loose, .xl2): return 36
        case (.loose, .xl3): return 40
        case (.loose, .xl4): return 44
        case (.loose, .xl5): return 48
        case (.loose, .xl6): return 52
        case (.loose, .xl7): return 60
        case (.loose, .xl8): return 64
        case (.loose, .xl9): return 68
        case (.loose, .xl10): return 72
        case (.loose, .xl11): return 80
        case (.loose, .xl12): return 84
        case (.loose, .xl13): return 88
        case (.loose, .xl14): return 96
        case (.loose, .xl15): return 120
        case (.loose, .xl16): return 200
        case (.loose, .xl17): return 200
        case (.loose, .xl18): return 200
        case (.loose, .xl19): return 200
        case (.loose, .xl20): return 200
        case (.loose, .xl21): return 200
        case (.loose, .xl22): return 200
        case (.loose, .xl23): return 200
        }
    }
}
