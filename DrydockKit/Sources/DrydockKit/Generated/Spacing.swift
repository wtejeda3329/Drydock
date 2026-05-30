//
//  Spacing.swift
//  DrydockKit — GENERATED FILE. Do not edit by hand.
//  Source: Drydock tokens/ → generate-drydock-swift.mjs
//

import CoreGraphics

/// A spacing-scale token (points).
public enum DrydockSpace: String, CaseIterable, Sendable {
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

public extension DrydockBrand {
    func value(_ token: DrydockSpace) -> CGFloat {
        switch self {
        case .combjelly:
            switch token {
            case .none: return 0
            case .xs4: return 1
            case .xs3: return 2
            case .xs2: return 4
            case .xs: return 8
            case .sm: return 12
            case .md: return 16
            case .lg: return 20
            case .xl: return 24
            case .xl2: return 28
            case .xl3: return 32
            case .xl4: return 36
            case .xl5: return 40
            case .xl6: return 44
            case .xl7: return 48
            case .xl8: return 52
            case .xl9: return 56
            case .xl10: return 60
            case .xl11: return 64
            case .xl12: return 68
            case .xl13: return 72
            case .xl14: return 76
            case .xl15: return 80
            case .xl16: return 84
            case .xl17: return 88
            case .xl18: return 92
            case .xl19: return 96
            case .xl20: return 100
            case .xl21: return 120
            case .xl22: return 144
            case .xl23: return 200
            }
        case .lyfeboat:
            switch token {
            case .none: return 0
            case .xs4: return 1
            case .xs3: return 2
            case .xs2: return 4
            case .xs: return 8
            case .sm: return 12
            case .md: return 16
            case .lg: return 20
            case .xl: return 24
            case .xl2: return 28
            case .xl3: return 32
            case .xl4: return 36
            case .xl5: return 40
            case .xl6: return 44
            case .xl7: return 48
            case .xl8: return 52
            case .xl9: return 56
            case .xl10: return 60
            case .xl11: return 64
            case .xl12: return 68
            case .xl13: return 72
            case .xl14: return 76
            case .xl15: return 80
            case .xl16: return 84
            case .xl17: return 88
            case .xl18: return 92
            case .xl19: return 96
            case .xl20: return 100
            case .xl21: return 120
            case .xl22: return 144
            case .xl23: return 200
            }
        case .swaytide:
            switch token {
            case .none: return 0
            case .xs4: return 1
            case .xs3: return 2
            case .xs2: return 4
            case .xs: return 8
            case .sm: return 12
            case .md: return 16
            case .lg: return 20
            case .xl: return 24
            case .xl2: return 28
            case .xl3: return 32
            case .xl4: return 36
            case .xl5: return 40
            case .xl6: return 44
            case .xl7: return 48
            case .xl8: return 52
            case .xl9: return 56
            case .xl10: return 60
            case .xl11: return 64
            case .xl12: return 68
            case .xl13: return 72
            case .xl14: return 76
            case .xl15: return 80
            case .xl16: return 84
            case .xl17: return 88
            case .xl18: return 92
            case .xl19: return 96
            case .xl20: return 100
            case .xl21: return 120
            case .xl22: return 144
            case .xl23: return 200
            }
        case .drydock:
            switch token {
            case .none: return 0
            case .xs4: return 1
            case .xs3: return 2
            case .xs2: return 4
            case .xs: return 8
            case .sm: return 12
            case .md: return 16
            case .lg: return 20
            case .xl: return 24
            case .xl2: return 28
            case .xl3: return 32
            case .xl4: return 36
            case .xl5: return 40
            case .xl6: return 44
            case .xl7: return 48
            case .xl8: return 52
            case .xl9: return 56
            case .xl10: return 60
            case .xl11: return 64
            case .xl12: return 68
            case .xl13: return 72
            case .xl14: return 76
            case .xl15: return 80
            case .xl16: return 84
            case .xl17: return 88
            case .xl18: return 92
            case .xl19: return 96
            case .xl20: return 100
            case .xl21: return 120
            case .xl22: return 144
            case .xl23: return 200
            }
        case .deadbyte:
            switch token {
            case .none: return 0
            case .xs4: return 1
            case .xs3: return 2
            case .xs2: return 4
            case .xs: return 8
            case .sm: return 12
            case .md: return 16
            case .lg: return 20
            case .xl: return 24
            case .xl2: return 28
            case .xl3: return 32
            case .xl4: return 36
            case .xl5: return 40
            case .xl6: return 44
            case .xl7: return 48
            case .xl8: return 52
            case .xl9: return 56
            case .xl10: return 60
            case .xl11: return 64
            case .xl12: return 68
            case .xl13: return 72
            case .xl14: return 76
            case .xl15: return 80
            case .xl16: return 84
            case .xl17: return 88
            case .xl18: return 92
            case .xl19: return 96
            case .xl20: return 100
            case .xl21: return 120
            case .xl22: return 144
            case .xl23: return 200
            }
        case .ddMonoSharp:
            switch token {
            case .none: return 0
            case .xs4: return 1
            case .xs3: return 1
            case .xs2: return 2
            case .xs: return 4
            case .sm: return 4
            case .md: return 8
            case .lg: return 12
            case .xl: return 12
            case .xl2: return 16
            case .xl3: return 20
            case .xl4: return 24
            case .xl5: return 28
            case .xl6: return 28
            case .xl7: return 32
            case .xl8: return 36
            case .xl9: return 40
            case .xl10: return 40
            case .xl11: return 44
            case .xl12: return 48
            case .xl13: return 52
            case .xl14: return 56
            case .xl15: return 56
            case .xl16: return 60
            case .xl17: return 60
            case .xl18: return 64
            case .xl19: return 68
            case .xl20: return 72
            case .xl21: return 76
            case .xl22: return 80
            case .xl23: return 84
            }
        case .roo:
            switch token {
            case .none: return 0
            case .xs4: return 1
            case .xs3: return 2
            case .xs2: return 4
            case .xs: return 8
            case .sm: return 12
            case .md: return 16
            case .lg: return 20
            case .xl: return 24
            case .xl2: return 28
            case .xl3: return 32
            case .xl4: return 36
            case .xl5: return 40
            case .xl6: return 44
            case .xl7: return 48
            case .xl8: return 52
            case .xl9: return 56
            case .xl10: return 60
            case .xl11: return 64
            case .xl12: return 68
            case .xl13: return 72
            case .xl14: return 76
            case .xl15: return 80
            case .xl16: return 84
            case .xl17: return 88
            case .xl18: return 92
            case .xl19: return 96
            case .xl20: return 100
            case .xl21: return 120
            case .xl22: return 144
            case .xl23: return 200
            }
        }
    }
}
