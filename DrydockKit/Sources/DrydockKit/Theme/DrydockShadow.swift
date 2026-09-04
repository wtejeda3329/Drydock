//
//  DrydockShadow.swift
//  DrydockKit
//
//  Shadow families matching the Drydock elevation spec (Figma 3897-6143).
//
//  ── User-selectable (Settings picker) ──────────────────────────────────────
//  • normal  — Primary Shadow: soft themed drop shadow, up to xl size.
//  • neu     — Neu Shadow Regular: pixel-step offset, surface-inverted color.
//
//  ── Internal variants (not in picker, used at specific call sites) ─────────
//  • neuAlwaysBlack  — Neu step shadow, always black regardless of theme.
//  • neuAction       — Neu step shadow, primary-action color.
//  • neuDestructive  — Neu step shadow, status-error color.
//
//  ── Contextual mapping ─────────────────────────────────────────────────────
//  Call `.actionVariant` / `.destructiveVariant` at call sites so that
//  action buttons and destructive buttons automatically get the correct shadow
//  color when the user has "Neu" active, while falling back to Normal when
//  the user has "Normal" active:
//
//      // Action button
//      .drydockShadow(family: settings.shadow.actionVariant, size: .sm)
//
//      // Destructive button
//      .drydockShadow(family: settings.shadow.destructiveVariant, size: .sm)
//
//  ── Sizes ───────────────────────────────────────────────────────────────────
//  Normal uses xs / sm / md / lg / xl.
//  Neu only has sm and lg in the spec; xs and md fall back to sm.
//
//  ── Inner shadow note ───────────────────────────────────────────────────────
//  Figma's Neu shadows include an inner shadow (spread: 1 for sm, 2 for lg)
//  that acts as an inset stroke border. SwiftUI `.shadow()` cannot produce
//  inner shadows, so that layer is NOT included here — it must be added at the
//  call site via `.overlay { shape.stroke(color, lineWidth: 1) }` as needed.
//

import SwiftUI

// MARK: - Public types

public enum DrydockShadowFamily: String, Sendable, Identifiable {
    // ── User-selectable ──
    case normal
    case neu

    // ── Internal / context-specific ──
    case neuAlwaysBlack
    case neuAction
    case neuDestructive

    public var id: String { rawValue }

    /// The two families shown in the Settings shadow picker.
    public static let userSelectable: [DrydockShadowFamily] = [.normal, .neu]

    public var displayName: String {
        switch self {
        case .normal:          return "Normal"
        case .neu:             return "Neu"
        case .neuAlwaysBlack:  return "Neu (Black)"
        case .neuAction:       return "Neu (Action)"
        case .neuDestructive:  return "Neu (Destructive)"
        }
    }

    /// When this family is `.neu`, returns `.neuAction`; otherwise returns self.
    /// Use on action / primary buttons so they get the colored neu shadow.
    public var actionVariant: DrydockShadowFamily {
        self == .neu ? .neuAction : self
    }

    /// When this family is `.neu`, returns `.neuDestructive`; otherwise returns self.
    /// Use on destructive buttons so they get the error-colored neu shadow.
    public var destructiveVariant: DrydockShadowFamily {
        self == .neu ? .neuDestructive : self
    }
}

public enum DrydockShadowSize: String, CaseIterable, Sendable, Identifiable {
    case xs, sm, md, lg, xl
    public var id: String { rawValue }
}

// MARK: - Public view modifier

public extension View {
    /// Apply a Drydock shadow. Colors are resolved from the active `\.drydockTheme`.
    func drydockShadow(family: DrydockShadowFamily, size: DrydockShadowSize) -> some View {
        modifier(DrydockShadowModifier(family: family, size: size))
    }
}

// MARK: - Modifier

private struct DrydockShadowModifier: ViewModifier {
    let family: DrydockShadowFamily
    let size: DrydockShadowSize
    @Environment(\.drydockTheme) private var theme

    func body(content: Content) -> some View {
        let layers = family.layers(size: size)
        return layers.reduce(AnyView(content)) { acc, layer in
            AnyView(
                acc.shadow(
                    color: layer.color.resolve(theme: theme),
                    radius: layer.radius,
                    x: layer.x,
                    y: layer.y
                )
            )
        }
    }
}

// MARK: - Shadow layer

private struct ShadowLayer {
    let x: CGFloat
    let y: CGFloat
    let radius: CGFloat
    let color: ShadowColor
}

private enum ShadowColor {
    case themed          // Primary Shadow — SemanticColors/ShadowColors/Themed-Shadow-Color
    case surfaceInverted // Neu Regular   — surface-elevation-0-inverted (theme-adaptive)
    case alwaysBlack     // Neu Black     — always #000000 regardless of theme
    case primaryAction   // Neu Action    — primary-action brand color
    case statusError     // Neu Destruct  — status-error color

    func resolve(theme: DrydockTheme) -> Color {
        switch self {
        case .themed:          return theme.colors.shadowColorsThemedShadowColor
        case .surfaceInverted: return theme.colors.surfaceElevation0Inverted
        case .alwaysBlack:     return Color.black
        case .primaryAction:   return theme.colors.primaryAction
        case .statusError:     return theme.colors.statusError
        }
    }
}

// MARK: - Layer tables (1:1 from Figma 3897-6143)
//
// CSS blur radius ≈ 2× SwiftUI shadow radius (sigma), so Figma blur / 2 = radius here.
// Neu shadows use hard-edged pixel offsets (radius 0); sizes xs/md fall back to sm.

private extension DrydockShadowFamily {

    // ── Neu: shared step-offset arrays ──────────────────────────────────────
    // sm — 3 stacked pixel offsets (1,1)→(3,3)
    static let neuSmOffsets: [(CGFloat, CGFloat)] = [(1,1),(2,2),(3,3)]
    // lg — 7 stacked pixel offsets (1,1)→(7,7)
    static let neuLgOffsets: [(CGFloat, CGFloat)] = [(1,1),(2,2),(3,3),(4,4),(5,5),(6,6),(7,7)]

    static func neuLayers(size: DrydockShadowSize, color: ShadowColor) -> [ShadowLayer] {
        let offsets = (size == .lg || size == .xl) ? neuLgOffsets : neuSmOffsets
        return offsets.map { ShadowLayer(x: $0.0, y: $0.1, radius: 0, color: color) }
    }

    func layers(size: DrydockShadowSize) -> [ShadowLayer] {
        switch self {

        // ── Normal (Primary Shadow) ─────────────────────────────────────────
        case .normal:
            switch size {
            case .xs:
                return [.init(x: 0, y: 1, radius: 1, color: .themed)]
            case .sm:
                return [
                    .init(x: 0, y: 1, radius: 1,   color: .themed),
                    .init(x: 0, y: 1, radius: 1.5, color: .themed),
                ]
            case .md:
                return [
                    .init(x: 0, y: 2, radius: 2, color: .themed),
                    .init(x: 0, y: 4, radius: 4, color: .themed),
                ]
            case .lg:
                return [
                    .init(x: 0, y: 4,  radius: 3, color: .themed),
                    .init(x: 0, y: 12, radius: 8, color: .themed),
                ]
            case .xl:
                return [
                    .init(x: 0, y: 8,  radius: 4,  color: .themed),
                    .init(x: 0, y: 20, radius: 12, color: .themed),
                ]
            }

        // ── Neu variants (pixel-step, two sizes) ────────────────────────────
        case .neu:
            return DrydockShadowFamily.neuLayers(size: size, color: .surfaceInverted)

        case .neuAlwaysBlack:
            return DrydockShadowFamily.neuLayers(size: size, color: .alwaysBlack)

        case .neuAction:
            return DrydockShadowFamily.neuLayers(size: size, color: .primaryAction)

        case .neuDestructive:
            return DrydockShadowFamily.neuLayers(size: size, color: .statusError)
        }
    }
}
