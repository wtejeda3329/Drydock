//
//  Color+Hex.swift
//  DrydockKit
//
//  Hex initializer used by the generated color tables. Supports #RGB, #RRGGBB,
//  and #RRGGBBAA (the generator normalizes rgba() values to 8-digit hex).
//

import SwiftUI

public extension Color {
    /// Create a Color from a hex string: `#RGB`, `#RRGGBB`, or `#RRGGBBAA`.
    /// Falls back to clear for malformed input rather than trapping.
    init(hex: String) {
        var s = hex.trimmingCharacters(in: .whitespacesAndNewlines)
        if s.hasPrefix("#") { s.removeFirst() }

        // Expand shorthand #RGB -> #RRGGBB
        if s.count == 3 {
            s = s.map { "\($0)\($0)" }.joined()
        }

        guard let value = UInt64(s, radix: 16), s.count == 6 || s.count == 8 else {
            self = .clear
            return
        }

        let r, g, b, a: Double
        if s.count == 8 {
            r = Double((value >> 24) & 0xFF) / 255
            g = Double((value >> 16) & 0xFF) / 255
            b = Double((value >> 8) & 0xFF) / 255
            a = Double(value & 0xFF) / 255
        } else {
            r = Double((value >> 16) & 0xFF) / 255
            g = Double((value >> 8) & 0xFF) / 255
            b = Double(value & 0xFF) / 255
            a = 1
        }
        self.init(.sRGB, red: r, green: g, blue: b, opacity: a)
    }
}
