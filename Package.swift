// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "nederland-identiteitskaart-nummer-with-swift",
    platforms: [.macOS(.v10_15), .iOS(.v13), .tvOS(.v13), .watchOS(.v6)],
    products: [
        .library(name: "PublicProjectsNederlandIdentiteitskaartNummer", targets: ["PublicProjectsNederlandIdentiteitskaartNummer"]),
    ],
    targets: [
        .target(name: "PublicProjectsNederlandIdentiteitskaartNummer", path: "implementations/swift/Sources/PublicProjectsNederlandIdentiteitskaartNummer"),
        .testTarget(name: "PublicProjectsNederlandIdentiteitskaartNummerTests", dependencies: ["PublicProjectsNederlandIdentiteitskaartNummer"], path: "implementations/swift/Tests/PublicProjectsNederlandIdentiteitskaartNummerTests"),
    ]
)
