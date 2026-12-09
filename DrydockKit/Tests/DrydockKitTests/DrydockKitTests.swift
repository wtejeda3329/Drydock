import XCTest
import SwiftUI
@testable import DrydockKit

final class DrydockKitTests: XCTestCase {

    func testAllBrandAppearancesResolve() {
        for brand in DrydockBrand.allCases {
            for appearance in DrydockAppearance.allCases {
                _ = DrydockColors.resolve(brand: brand, appearance: appearance)
            }
        }
    }

    func testHexParsing() {
        XCTAssertEqual(Color(hex: "#FFFFFF"), Color(.sRGB, red: 1, green: 1, blue: 1, opacity: 1))
        XCTAssertEqual(Color(hex: "#000000"), Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 1))
        // 8-digit alpha
        XCTAssertEqual(Color(hex: "#00000000"), Color(.sRGB, red: 0, green: 0, blue: 0, opacity: 0))
    }

    func testScalesCoverEveryBrand() {
        for brand in DrydockBrand.allCases {
            for s in DrydockSpace.allCases { _ = brand.value(s) }
            for c in DrydockCorner.allCases { _ = brand.value(c) }
            for f in DrydockFontSize.allCases { _ = f.points(for: brand) }
            for w in DrydockFontWeight.allCases { _ = w.numeric(for: brand) }
            for l in DrydockLineHeight.allCases { XCTAssertGreaterThan(l.multiplier(for: brand), 0) }
        }
    }

    func testDensityResolvesThroughBrand() {
        for brand in DrydockBrand.allCases {
            for density in DrydockDensity.allCases {
                for t in DrydockDensitySpace.allCases { _ = density.value(t, brand: brand) }
                XCTAssertGreaterThan(density.lineHeight(brand: brand), 0)
            }
        }
        // tight `sm` is the brand's `xs` — mirrors `--dd-density-sm: var(--dd-space-xs)` on web
        XCTAssertEqual(DrydockDensity.tight.value(.sm, brand: .combjelly), DrydockBrand.combjelly.value(DrydockSpace.xs))
        XCTAssertEqual(DrydockDensity.normal.value(.sm, brand: .combjelly), DrydockBrand.combjelly.value(DrydockSpace.sm))
        XCTAssertEqual(DrydockDensity.tight.lineHeightToken, .tight)
        XCTAssertEqual(DrydockDensity.normal.lineHeightToken, .normal)
        XCTAssertEqual(DrydockDensity.loose.lineHeightToken, .loose)
    }

    func testTextStylesResolveForEveryBrandAndDensity() {
        for brand in DrydockBrand.allCases {
            for style in DrydockTextStyle.allCases {
                _ = brand.font(style)
                for density in DrydockDensity.allCases {
                    let size = style.points(for: brand)
                    XCTAssertGreaterThanOrEqual(brand.lineHeight(style, density: density), size)
                }
            }
        }
        // One ladder: a size name is one size in every family, and only display / accent take the brand's factor.
        XCTAssertEqual(DrydockTextStyle.headerMd.points(for: .drydock), 16)
        XCTAssertEqual(DrydockTextStyle.bodyMd.points(for: .drydock), 16)
        XCTAssertEqual(DrydockTextStyle.display7xl.points(for: .combjelly), 48)
        XCTAssertEqual(DrydockTextStyle.display7xl.points(for: .drydock), 48 * 1.13, accuracy: 0.001)
        XCTAssertEqual(DrydockTextStyle.accent8xl.points(for: .swaytide), 60 * 1.34, accuracy: 0.001)
        // Density-driven styles follow the brand's tight/normal/loose picks.
        XCTAssertEqual(DrydockBrand.combjelly.lineHeightMultiplier(.bodyMd, density: .tight), DrydockLineHeight.tight.multiplier(for: .combjelly))
        XCTAssertEqual(DrydockBrand.combjelly.lineHeightMultiplier(.bodyMd, density: .loose), DrydockLineHeight.loose.multiplier(for: .combjelly))
    }

    func testDeadByteIsDefaultDark() {
        XCTAssertEqual(DrydockTheme.default.brand, .deadbyte)
        XCTAssertEqual(DrydockTheme.default.appearance, .dark)
    }

    func testKnownDeadByteDarkValues() {
        // Spot-check against generated/drydock.css values verified by the generator.
        let c = DrydockColors.resolve(brand: .deadbyte, appearance: .dark)
        XCTAssertEqual(c.textPrimary, Color(hex: "#FFFFFF"))
        XCTAssertEqual(c.surfaceElevation0, Color(hex: "#0B0C0E"))
        XCTAssertEqual(c.splash1, Color(hex: "#FF317B"))
    }

    func testFontFamilies() {
        XCTAssertEqual(DrydockBrand.deadbyte.fontFamilies.display, "Snowbell")
        XCTAssertEqual(DrydockBrand.deadbyte.fontFamilies.body, "Oxanium")
    }

    /// A theme rides along in every themed view and modifier. It has to stay
    /// small: at 1.6 KB (205 colors by value) a screen needed more stack to
    /// build than an iPhone's main thread has, and crashed on open.
    func testAThemeIsSmallEnoughToCarryEverywhere() {
        XCTAssertLessThanOrEqual(MemoryLayout<DrydockTheme>.size, 32)
    }

    func testEachBrandAndAppearanceIsResolvedOnceAndShared() {
        for brand in DrydockBrand.allCases {
            for appearance in DrydockAppearance.allCases {
                XCTAssertTrue(DrydockColors.resolve(brand: brand, appearance: appearance)
                    === DrydockTheme(brand: brand, appearance: appearance).colors)
            }
        }
        XCTAssertFalse(DrydockColors.resolve(brand: .deadbyte, appearance: .dark)
            === DrydockColors.resolve(brand: .deadbyte, appearance: .light))
    }
}
