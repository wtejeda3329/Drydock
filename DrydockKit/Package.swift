// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "DrydockKit",
    platforms: [.iOS(.v17), .macOS(.v13)],
    products: [
        .library(name: "DrydockKit", targets: ["DrydockKit"]),
        .executable(name: "DrydockGallery", targets: ["DrydockGallery"]),
    ],
    targets: [
        .target(
            name: "DrydockKit",
            resources: [
                .process("Resources/Fonts"),
            ]
        ),
        .executableTarget(
            name: "DrydockGallery",
            dependencies: ["DrydockKit"]
        ),
        .testTarget(
            name: "DrydockKitTests",
            dependencies: ["DrydockKit"]
        ),
    ]
)
