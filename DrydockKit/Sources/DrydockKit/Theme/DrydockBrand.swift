//
//  DrydockBrand.swift
//  DrydockKit
//
//  The set of brands and appearances supported by the Drydock token pipeline.
//  These cases are mirrored by generate-drydock-swift.mjs (BRAND_CASES);
//  the generator hard-fails if tokens/brands/ ever diverges from this list, so
//  the two stay in lockstep.
//

import Foundation

/// A Drydock brand. Raw value matches the `data-brand` attribute / token filename.
public enum DrydockBrand: String, CaseIterable, Sendable {
    case combjelly
    case lyfeboat
    case swaytide
    case drydock
    case deadbyte
    case ddMonoSharp = "dd-mono-sharp"
    case roo

    /// The app's default brand.
    public static let `default`: DrydockBrand = .deadbyte
}

/// Light or dark appearance. Raw value matches the `data-theme` attribute / token filename.
public enum DrydockAppearance: String, CaseIterable, Sendable {
    case light
    case dark
}
