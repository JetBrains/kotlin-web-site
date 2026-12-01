[//]: # (title: Interoperability with Swift using Swift export)

<primary-label ref="beta"/>

Kotlin provides interoperability with Swift through Swift export, which is currently in Beta. Swift export allows you to
export Kotlin sources directly and call Kotlin code from Swift idiomatically, eliminating the need for Objective-C headers.

Swift export streamlines multiplatform development for Apple targets. For example, if you have a Gradle project with
top-level functions, sealed hierarchies, or `kotlinx.coroutines` flows, Swift export generates an idiomatic Swift API
with clean, project-specific imports, removing the confusing Objective-C underscores and mangled names.

Here are the main Swift export features:

* **Multi-module support**. Each Gradle project is exported as a separate Swift module, simplifying function calls.
* **Sealed hierarchies**. Swift export generates a `sealedType()` function for each sealed type, enabling exhaustive
  `switch` statements in Swift.
* **Package support**. Kotlin packages are explicitly preserved during export, avoiding naming conflicts in the
  generated Swift code.
* **SwiftPM support**. Swift Export allows generating Swift packages to be consumed by iOS projects.
* **Type aliases**. Kotlin type aliases are exported and preserved in Swift, improving readability.
* **Enhanced nullability for primitives**. Unlike Objective-C interop, which required boxing types like `Int?` into
  wrapper classes like `KotlinInt` to preserve nullability, Swift export converts nullability information directly.
* **Overloads**. You can call Kotlin's overloaded functions in Swift without ambiguity.
* **Collapse rule**. You can remove a common package prefix from the generated Swift code with the `rootPackage`
  property.
* **Module name customization**. You can customize the resulting Swift module names in the Gradle configuration of your
  Kotlin project.
* **Concurrency support**. You can seamlessly call suspending Kotlin code from Swift and export `kotlinx.coroutines`
  flows as Swift's `AsyncSequence` out of the box.
* **[Cross-language inheritance](native-swift-export-mappings.md#cross-language-inheritance)**. You can implement Kotlin
  interfaces and subclass Kotlin classes from Swift, which enables the [reverse import](native-lib-import-stability.md#swift-library-import) pattern.

## Choose between Swift export and Objective-C interop

Swift export compiles your Kotlin code and generates a Swift API for the exported module. It resolves the export graph,
generates Swift declarations for the module and its dependencies, and produces a Swift package or a static library that
Xcode consumes. Each exported Gradle module becomes its own Swift module. Unlike Objective-C interop, Swift export does
not expose Kotlin through an Objective-C framework. The generated API maps Kotlin declarations directly to Swift instead
of routing them through an Objective-C header.

Choose Swift export when:

* You want separate Swift modules for each exported Gradle module.
* You want a native Swift API rather than an Objective-C framework.
* You need direct support for modern Swift concurrency, `AsyncSequence`, and cross-language inheritance.
* You can meet the minimum requirements, including Kotlin 2.5.0 or later, Xcode 16 or later, and the required Apple
  deployment targets (18.0 for iOS and tvOS, 15.0 for macOS, and 11.0 for watchOS).

Keep Objective-C interop when:

* Your project still relies on CocoaPods or an existing Objective-C framework.
* Your app must support Apple deployment targets below iOS 18.0, macOS 15.0, tvOS 18.0, or watchOS 11.0.
* You have Objective-C code that calls Kotlin/Native. With Objective-C interop, the generated Objective-C header can be
  called from both Objective-C and Swift, while Swift export can be called only from Swift.
* You are not ready to rewrite all the Swift call sites required for migration.

Swift export and Objective-C interop can coexist in the same Gradle module, but don't link both to the same Xcode
target, as that would embed two Kotlin runtimes. If your project has several Apple targets, migrate them one at a time.

<p></p> <!-- workaround for MRK057: Paragraph can only contain inline elements -->
<panels columns="2">
    <panel>
        <title>Set up</title>
        <p>Set up Swift export in your multiplatform project.</p>
        <a href="native-swift-export-setup.md" as="button" icon="arrow-right" icon-position="right">Set up</a>
    </panel>
    <panel>
        <title>Migrate</title>
        <p>Migrate from Objective-C interop to Swift export.</p>
        <a href="native-swift-export-migration-guide.md" as="button" icon="arrow-right" icon-position="right">Migrate</a>
    </panel>
</panels>

For more details on how Kotlin concepts are mapped to Swift, see [Mappings between Kotlin and Swift](native-swift-export-mappings.md).
You might also find the [`swift-export-sample`](https://github.com/Kotlin/swift-export-sample) project useful. It's a
runnable Kotlin Multiplatform sample with Swift code already set up, showcasing each mapping.

## Leave feedback

We're planning to expand and stabilize Swift export in future Kotlin releases to improve interoperability
between Kotlin and Swift. You can leave your feedback:

* In Kotlin Slack – [get an invite](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)
  and join the [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) channel.
* Report issues in [YouTrack](https://kotl.in/issue).

## What's next

* [Set up Swift export for your project](native-swift-export-setup.md)
* [See how Kotlin declarations are mapped to Swift](native-swift-export-mappings.md)
* [Migrate from Objective-C interop to Swift export](native-swift-export-migration-guide.md)
