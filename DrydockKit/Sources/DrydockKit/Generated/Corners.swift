//
//  Corners.swift
//  DrydockKit — GENERATED FILE. Do not edit by hand.
//  Source: Drydock tokens/ → generate-drydock-swift.mjs
//

import CoreGraphics

/// A corner-radius token (points).
public enum DrydockCorner: String, CaseIterable, Sendable {
    case sharp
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
    case pill
    case buttonSharp = "button-sharp"
    case button3xs = "button-3xs"
    case button2xs = "button-2xs"
    case buttonXs = "button-xs"
    case buttonSm = "button-sm"
    case buttonMd = "button-md"
    case buttonLg = "button-lg"
    case buttonXl = "button-xl"
    case button2xl = "button-2xl"
    case button3xl = "button-3xl"
    case button4xl = "button-4xl"
    case buttonPill = "button-pill"
}

public extension DrydockBrand {
    func value(_ token: DrydockCorner) -> CGFloat {
        switch self {
        case .combjelly:
            switch token {
            case .sharp: return 0
            case .xs3: return 2
            case .xs2: return 4
            case .xs: return 6
            case .sm: return 8
            case .md: return 12
            case .lg: return 16
            case .xl: return 20
            case .xl2: return 24
            case .xl3: return 32
            case .xl4: return 40
            case .pill: return 500
            case .buttonSharp: return 0
            case .button3xs: return 2
            case .button2xs: return 4
            case .buttonXs: return 6
            case .buttonSm: return 8
            case .buttonMd: return 12
            case .buttonLg: return 16
            case .buttonXl: return 20
            case .button2xl: return 24
            case .button3xl: return 32
            case .button4xl: return 40
            case .buttonPill: return 500
            }
        case .lyfeboat:
            switch token {
            case .sharp: return 0
            case .xs3: return 4
            case .xs2: return 6
            case .xs: return 8
            case .sm: return 12
            case .md: return 16
            case .lg: return 24
            case .xl: return 32
            case .xl2: return 40
            case .xl3: return 40
            case .xl4: return 40
            case .pill: return 500
            case .buttonSharp: return 0
            case .button3xs: return 4
            case .button2xs: return 6
            case .buttonXs: return 8
            case .buttonSm: return 12
            case .buttonMd: return 16
            case .buttonLg: return 24
            case .buttonXl: return 32
            case .button2xl: return 40
            case .button3xl: return 40
            case .button4xl: return 40
            case .buttonPill: return 500
            }
        case .swaytide:
            switch token {
            case .sharp: return 0
            case .xs3: return 2
            case .xs2: return 4
            case .xs: return 6
            case .sm: return 8
            case .md: return 12
            case .lg: return 16
            case .xl: return 20
            case .xl2: return 24
            case .xl3: return 32
            case .xl4: return 40
            case .pill: return 500
            case .buttonSharp: return 0
            case .button3xs: return 2
            case .button2xs: return 4
            case .buttonXs: return 6
            case .buttonSm: return 8
            case .buttonMd: return 12
            case .buttonLg: return 16
            case .buttonXl: return 20
            case .button2xl: return 24
            case .button3xl: return 32
            case .button4xl: return 40
            case .buttonPill: return 500
            }
        case .drydock:
            switch token {
            case .sharp: return 0
            case .xs3: return 4
            case .xs2: return 6
            case .xs: return 8
            case .sm: return 16
            case .md: return 24
            case .lg: return 32
            case .xl: return 40
            case .xl2: return 40
            case .xl3: return 40
            case .xl4: return 40
            case .pill: return 500
            case .buttonSharp: return 0
            case .button3xs: return 4
            case .button2xs: return 6
            case .buttonXs: return 8
            case .buttonSm: return 12
            case .buttonMd: return 16
            case .buttonLg: return 20
            case .buttonXl: return 24
            case .button2xl: return 32
            case .button3xl: return 40
            case .button4xl: return 40
            case .buttonPill: return 500
            }
        case .deadbyte:
            switch token {
            case .sharp: return 0
            case .xs3: return 0
            case .xs2: return 0
            case .xs: return 0
            case .sm: return 0
            case .md: return 0
            case .lg: return 0
            case .xl: return 0
            case .xl2: return 0
            case .xl3: return 0
            case .xl4: return 0
            case .pill: return 500
            case .buttonSharp: return 0
            case .button3xs: return 0
            case .button2xs: return 0
            case .buttonXs: return 0
            case .buttonSm: return 0
            case .buttonMd: return 0
            case .buttonLg: return 0
            case .buttonXl: return 0
            case .button2xl: return 0
            case .button3xl: return 0
            case .button4xl: return 0
            case .buttonPill: return 500
            }
        case .ddMonoSharp:
            switch token {
            case .sharp: return 0
            case .xs3: return 0
            case .xs2: return 0
            case .xs: return 0
            case .sm: return 0
            case .md: return 0
            case .lg: return 0
            case .xl: return 0
            case .xl2: return 0
            case .xl3: return 0
            case .xl4: return 0
            case .pill: return 500
            case .buttonSharp: return 0
            case .button3xs: return 0
            case .button2xs: return 0
            case .buttonXs: return 0
            case .buttonSm: return 0
            case .buttonMd: return 0
            case .buttonLg: return 0
            case .buttonXl: return 0
            case .button2xl: return 0
            case .button3xl: return 0
            case .button4xl: return 0
            case .buttonPill: return 500
            }
        case .roo:
            switch token {
            case .sharp: return 0
            case .xs3: return 2
            case .xs2: return 4
            case .xs: return 6
            case .sm: return 8
            case .md: return 12
            case .lg: return 16
            case .xl: return 20
            case .xl2: return 24
            case .xl3: return 32
            case .xl4: return 40
            case .pill: return 500
            case .buttonSharp: return 0
            case .button3xs: return 2
            case .button2xs: return 4
            case .buttonXs: return 6
            case .buttonSm: return 8
            case .buttonMd: return 12
            case .buttonLg: return 16
            case .buttonXl: return 20
            case .button2xl: return 24
            case .button3xl: return 32
            case .button4xl: return 40
            case .buttonPill: return 500
            }
        }
    }
}
