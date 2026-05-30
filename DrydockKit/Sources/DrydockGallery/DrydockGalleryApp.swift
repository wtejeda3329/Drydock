//
//  DrydockGalleryApp.swift
//  DrydockGallery — a live demo of DrydockKit tokens.
//
//  Run from the package root:
//      DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer swift run DrydockGallery
//  or open Package.swift in Xcode and run the DrydockGallery scheme.
//

import SwiftUI
import DrydockKit

@main
struct DrydockGalleryApp: App {
    init() {
        // Make the bundled brand fonts resolvable via Font.custom(_:size:).
        DrydockKit.registerFonts()
    }

    var body: some Scene {
        WindowGroup("DrydockKit Gallery") {
            GalleryView()
                .frame(minWidth: 760, minHeight: 640)
        }
    }
}
