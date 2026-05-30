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
            for l in DrydockLineHeight.allCases { _ = l.points(for: brand) }
        }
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
}
