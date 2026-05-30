//
//  Fonts.swift
//  DrydockKit
//
//  Registers the bundled brand fonts at runtime so `Font.custom(_:size:)` can
//  resolve them without Info.plist `UIAppFonts` entries (SwiftPM resources).
//
//  Call `DrydockKit.registerFonts()` once at app launch.
//

import CoreText
import Foundation

public enum DrydockKit {
    private static var didRegister = false
    /// File URLs of the fonts registered by `registerFonts()` — useful for diagnostics.
    public private(set) static var registeredURLs: [URL] = []

    /// Register every font bundled in Resources/Fonts. Idempotent.
    public static func registerFonts() {
        guard !didRegister else { return }
        didRegister = true

        let exts = ["ttf", "otf", "ttc"]
        var urls: [URL] = []
        for ext in exts {
            urls += Bundle.module.urls(forResourcesWithExtension: ext, subdirectory: nil) ?? []
        }
        for url in urls {
            var error: Unmanaged<CFError>?
            if !CTFontManagerRegisterFontsForURL(url as CFURL, .process, &error) {
                // Already-registered fonts report an error too; safe to ignore.
                #if DEBUG
                if let error = error?.takeUnretainedValue() {
                    print("DrydockKit: font register note for \(url.lastPathComponent): \(error)")
                }
                #endif
            }
        }
        registeredURLs = urls
        #if DEBUG
        print("DrydockKit: registered \(urls.count) font files from bundle.")
        #endif
    }
}
