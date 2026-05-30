//
//  BrandAssets.swift
//  DrydockKit
//
//  Brand-specific assets (e.g. DeadByte's 8-bit Streamline Pixel icon set) live
//  in the consuming app target's asset catalog, not in DrydockKit itself —
//  DrydockKit stays brand-agnostic. The app registers its bundle once at
//  launch, and `DrydockIconView` resolves named assets from it:
//
//      // In your @main App.init()
//      DrydockKit.registerFonts()
//      DrydockKit.register(brandAssetsBundle: .main)
//
//  If no bundle is registered, `DrydockIconView` falls back to `Bundle.main`,
//  which works for the common case (asset catalog in the app target).
//

import Foundation

public extension DrydockKit {
    /// The bundle from which brand-specific named assets are resolved by
    /// `DrydockIconView`. Defaults to `nil`; `DrydockIconView` falls back to
    /// `Bundle.main` when this is unset.
    private(set) static var brandAssetsBundle: Bundle?

    /// Register the bundle that holds brand-specific named assets. Idempotent.
    static func register(brandAssetsBundle bundle: Bundle) {
        brandAssetsBundle = bundle
    }
}
