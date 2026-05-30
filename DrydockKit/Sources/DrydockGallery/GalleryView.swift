//
//  GalleryView.swift
//  DrydockGallery
//
//  Renders the resolved Drydock tokens for a chosen brand + appearance so the
//  whole pipeline (tokens → generator → Swift → SwiftUI) is visible at a glance.
//

import SwiftUI
import DrydockKit

struct GalleryView: View {
    @State private var brand: DrydockBrand = .deadbyte
    @State private var appearance: DrydockAppearance = .dark

    private var theme: DrydockTheme { DrydockTheme(brand: brand, appearance: appearance) }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 28) {
                controls
                section("Colors") { colorGrid }
                section("Typography") { typeScale }
                section("Spacing") { spacingScale }
                section("Corners") { cornerScale }
            }
            .padding(24)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .background(theme.colors.surfaceElevation0)
        // Showcase the environment modifier; child views could read \.drydockTheme.
        .drydockTheme(theme)
    }

    // MARK: Controls

    private var controls: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("DrydockKit Gallery")
                .font(theme.font(DrydockFontSize.displaySm))
                .foregroundStyle(theme.colors.textPrimary)
            HStack(spacing: 16) {
                Picker("Brand", selection: $brand) {
                    ForEach(DrydockBrand.allCases, id: \.self) { Text($0.rawValue).tag($0) }
                }
                .pickerStyle(.menu)
                .fixedSize()

                Picker("Appearance", selection: $appearance) {
                    ForEach(DrydockAppearance.allCases, id: \.self) {
                        Text($0.rawValue.capitalized).tag($0)
                    }
                }
                .pickerStyle(.segmented)
                .fixedSize()
            }
        }
    }

    // MARK: Colors

    private var swatches: [(String, Color)] {
        let c = theme.colors
        return [
            ("textPrimary", c.textPrimary), ("textSecondary", c.textSecondary),
            ("textTertiary", c.textTertiary), ("textDisabled", c.textDisabled),
            ("surfaceElevation0", c.surfaceElevation0), ("surfaceElevation1", c.surfaceElevation1),
            ("surfaceElevation2", c.surfaceElevation2), ("surfaceElevation3", c.surfaceElevation3),
            ("strokePrimary", c.strokePrimary), ("strokeSubtle", c.strokeSubtle),
            ("primaryAction", c.primaryAction), ("primaryAccent", c.primaryAccent),
            ("secondaryAction", c.secondaryAction), ("tertiaryAction", c.tertiaryAction),
            ("splash1", c.splash1), ("splash2", c.splash2),
            ("splash3", c.splash3), ("splash4", c.splash4),
        ]
    }

    private var colorGrid: some View {
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 132), spacing: 12)], spacing: 12) {
            ForEach(swatches, id: \.0) { name, color in
                VStack(alignment: .leading, spacing: 6) {
                    RoundedRectangle(cornerRadius: 8)
                        .fill(color)
                        .frame(height: 56)
                        .overlay(
                            RoundedRectangle(cornerRadius: 8)
                                .strokeBorder(theme.colors.strokeSubtle, lineWidth: 1)
                        )
                    Text(name)
                        .font(.system(size: 11, design: .monospaced))
                        .foregroundStyle(theme.colors.textSecondary)
                        .lineLimit(1)
                }
            }
        }
    }

    // MARK: Typography

    private var typeScale: some View {
        VStack(alignment: .leading, spacing: 10) {
            sample(".displayLg", theme.font(DrydockFontSize.displayLg))
            sample(".headerLg", theme.font(DrydockFontSize.headerLg))
            sample(".bodyLg", theme.font(DrydockFontSize.bodyLg))
            sample(".bodySm", theme.font(DrydockFontSize.bodySm))
        }
    }

    private func sample(_ label: String, _ font: Font) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 14) {
            Text(label)
                .font(.system(size: 11, design: .monospaced))
                .foregroundStyle(theme.colors.textTertiary)
                .frame(width: 86, alignment: .leading)
            Text("The quick brown fox")
                .font(font)
                .foregroundStyle(theme.colors.textPrimary)
        }
    }

    // MARK: Spacing

    private var spacingScale: some View {
        VStack(alignment: .leading, spacing: 8) {
            ForEach(Array(DrydockSpace.allCases.prefix(14)), id: \.self) { token in
                HStack(spacing: 12) {
                    Text(token.rawValue)
                        .font(.system(size: 11, design: .monospaced))
                        .foregroundStyle(theme.colors.textTertiary)
                        .frame(width: 56, alignment: .leading)
                    RoundedRectangle(cornerRadius: 3)
                        .fill(theme.colors.primaryAccent)
                        .frame(width: max(theme.space(token), 1), height: 14)
                    Text("\(Int(theme.space(token)))")
                        .font(.system(size: 11, design: .monospaced))
                        .foregroundStyle(theme.colors.textSecondary)
                }
            }
        }
    }

    // MARK: Corners

    private var cornerScale: some View {
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 110), spacing: 12)], spacing: 12) {
            ForEach(Array(DrydockCorner.allCases.prefix(10)), id: \.self) { token in
                VStack(spacing: 6) {
                    RoundedRectangle(cornerRadius: min(theme.corner(token), 28))
                        .fill(theme.colors.secondaryAction)
                        .frame(height: 56)
                    Text(token.rawValue)
                        .font(.system(size: 11, design: .monospaced))
                        .foregroundStyle(theme.colors.textSecondary)
                }
            }
        }
    }

    // MARK: Section chrome

    private func section<Content: View>(_ title: String, @ViewBuilder _ content: () -> Content) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(title)
                .font(theme.font(DrydockFontSize.headerSm))
                .foregroundStyle(theme.colors.textPrimary)
            content()
        }
    }
}

#Preview("DeadByte · Dark") {
    GalleryView()
}
