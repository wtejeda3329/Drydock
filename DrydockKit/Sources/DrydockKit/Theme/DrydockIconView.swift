//
//  DrydockIconView.swift
//  DrydockKit
//
//  Renders a `DrydockIcon` by resolving it through the active brand. Call sites
//  never branch on brand — they just say:
//
//      DrydockIconView(.library, size: 24)
//          .foregroundStyle(theme.colors.primaryAction)
//
//  Pixel-art (DeadByte) icons render with `.interpolation(.none)` so they stay
//  crisp at any size. Both paths use `.renderingMode(.template)` so the icon
//  inherits its color from `.foregroundStyle(_:)`.
//

import SwiftUI
import PhosphorSwift

public struct DrydockIconView: View {
    private let icon: DrydockIcon
    private let size: CGFloat
    @Environment(\.drydockTheme) private var theme

    public init(_ icon: DrydockIcon, size: CGFloat = 24) {
        self.icon = icon
        self.size = size
    }

    public var body: some View {
        Group {
            switch theme.brand.iconSource(for: icon) {
            case .phosphor(let ph, let weight):
                phosphorImage(ph, weight: weight)
                    .resizable()
                    .renderingMode(.template)
                    .aspectRatio(contentMode: .fit)

            case .asset(let name):
                Image(name, bundle: DrydockKit.brandAssetsBundle ?? .main)
                    .renderingMode(.template)
                    .resizable()
                    .interpolation(.none)            // pixel-perfect — no smoothing
                    .aspectRatio(contentMode: .fit)
            }
        }
        .frame(width: size, height: size)
    }

    private func phosphorImage(_ ph: Ph, weight: DrydockPhosphorWeight) -> Image {
        switch weight {
        case .thin:    return ph.thin
        case .light:   return ph.light
        case .regular: return ph.regular
        case .bold:    return ph.bold
        case .fill:    return ph.fill
        case .duotone: return ph.duotone
        }
    }
}
