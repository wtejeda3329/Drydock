//
//  DrydockIcon.swift
//  DrydockKit
//
//  The brand-agnostic icon abstraction. UI code names *what* an icon means
//  (`.library`, `.queue`, …) and the active brand resolves it to a glyph:
//
//   • Most brands  → a Phosphor icon (via the PhosphorSwift package dependency)
//   • DeadByte     → a named SVG from the app's 8-bit Streamline Pixel set,
//                    resolved from a bundle registered via
//                    `DrydockKit.register(brandAssetsBundle:)`
//
//  Add new icon cases here as new screens need them — and the corresponding
//  Phosphor + DeadByte mappings below. Other brands are not pre-mapped beyond
//  Phosphor; they get a sensible Phosphor default automatically.
//

import Foundation
import PhosphorSwift

/// Semantic icon — what the icon *means*, not what it looks like.
public enum DrydockIcon: String, CaseIterable, Sendable {
    case library
    case queue
    case `import`
    case settings
    // Settings screen
    case modeLight
    case modeDark
    case delete
}

/// Where the glyph for a `DrydockIcon` comes from, for a given brand.
public enum DrydockIconSource {
    /// Render via the PhosphorSwift package at the given weight.
    case phosphor(Ph, weight: DrydockPhosphorWeight)
    /// Render an asset from the registered brand-assets bundle.
    case asset(name: String)
}

/// A Phosphor weight, exposed without leaking the Phosphor enum into UI code.
public enum DrydockPhosphorWeight: Sendable {
    case thin, light, regular, bold, fill, duotone
}

// MARK: - Per-brand resolution

public extension DrydockBrand {
    /// Resolve a semantic icon to its source glyph for this brand.
    func iconSource(for icon: DrydockIcon) -> DrydockIconSource {
        switch self {
        case .deadbyte:
            return .asset(name: icon.deadbyte8BitAssetName)
        default:
            return .phosphor(icon.phosphorIcon, weight: .light)
        }
    }
}

// MARK: - Mappings (extend as new icons are added)

private extension DrydockIcon {
    /// Phosphor mapping — used by every brand that doesn't override.
    var phosphorIcon: Ph {
        switch self {
        case .library:   return .musicNotes
        case .queue:     return .notepad
        case .import:    return .boxArrowDown
        case .settings:  return .slidersHorizontal
        case .modeLight: return .sun
        case .modeDark:  return .moonStars
        case .delete:    return .trash
        }
    }

    /// DeadByte 8-bit Streamline Pixel asset name (without `.imageset`).
    /// Must exactly match the imageset folder name in DeadByte's `Assets.xcassets`.
    var deadbyte8BitAssetName: String {
        switch self {
        case .library:   return "Music-Notes-Music-2--Streamline-Pixel"
        case .queue:     return "Content-Files-Notepad--Streamline-Pixel"
        case .import:    return "Shopping-Shipping-Loading-Box--Streamline-Pixel"
        case .settings:  return "Interface-Essential-Settings-Toggle-Horizontal--Streamline-Pixel"
        case .modeLight: return "Photography-Photo-Image--Streamline-Pixel"
        case .modeDark:  return "Weather-Cresent-Moon-Stars--Streamline-Pixel"
        case .delete:    return "Interface-Essential-Bin--Streamline-Pixel"
        }
    }
}
