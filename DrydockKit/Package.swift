// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "DrydockKit",
    platforms: [.iOS(.v17), .macOS(.v13)],
    products: [
        .library(name: "DrydockKit", targets: ["DrydockKit"]),
        .executable(name: "DrydockGallery", targets: ["DrydockGallery"]),
    ],
    dependencies: [
        // Phosphor — used by every brand except the ones with their own
        // brand-specific icon set (e.g. DeadByte's 8-bit Streamline Pixel set).
        .package(url: "https://github.com/phosphor-icons/swift", from: "2.0.0"),
    ],
    targets: [
        .target(
            name: "DrydockKit",
            dependencies: [
                .product(name: "PhosphorSwift", package: "swift"),
            ],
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
