[//]: # (title: Kotlin/Native supported targets and hosts)

This document describes which targets and hosts are supported by the Kotlin/Native compiler.

> We can adjust the list of supported targets and hosts, the number of tiers, and their features as we go.
>
{style="tip"}

## Target tiers

The Kotlin/Native compiler supports a number of different targets, though the level of support for them varies.
To clarify these levels, we've broken up the targets into several tiers depending on how well the compiler supports them.

Tier tables have the following columns:

* **Gradle target name** is a [target name](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#targets)
  that is used in the Kotlin Multiplatform Gradle plugin to enable the target.
* **Target triple** is a target name according to the `<architecture>-<vendor>-<system>-<abi>` structure
  that [compilers commonly use](https://clang.llvm.org/docs/CrossCompilation.html#target-triple).
* **Running tests** indicates whether the target allows users to run tests out of the box in Gradle and IDE
  (not to be confused with CI tests that are run for targets themselves).
  
  This is only available on a native host for the specific target. For example, you can run `macosArm64` and `iosArm64`
  tests only on the macOS ARM64 host.

### Tier 1

* The target is regularly tested on CI to be able to compile and run.
* We provide a source and [binary compatibility between compiler releases](https://youtrack.jetbrains.com/issue/KT-42293).

| Gradle target name      | Target triple                 | Running tests | Description                                                   |
|-------------------------|-------------------------------|---------------|---------------------------------------------------------------|
| Apple macOS hosts only: |                               |               |                                                               |
| `macosArm64`            | `aarch64-apple-macos`         | ✅            | Apple macOS 12.0 and later on Apple Silicon platforms         |
| `iosSimulatorArm64`     | `aarch64-apple-ios-simulator` | ✅            | Apple iOS simulator 15.0 and later on Apple Silicon platforms |
| `iosArm64`              | `aarch64-apple-ios`           |               | Apple iOS and iPadOS 15.0 and later on ARM64 platforms        |

### Tier 2

* The target is regularly tested on CI to be able to compile but may not be automatically tested to be able to run.
* We're doing our best to provide source and [binary compatibility between compiler releases](https://youtrack.jetbrains.com/issue/KT-42293).

| Gradle target name      | Target triple                     | Running tests | Description                                                      |
|-------------------------|-----------------------------------|---------------|------------------------------------------------------------------|
| `linuxX64`              | `x86_64-unknown-linux-gnu`        | ✅            | Linux on x86_64 platforms                                        |
| `linuxArm64`            | `aarch64-unknown-linux-gnu`       |               | Linux on ARM64 platforms                                         |
| Apple macOS hosts only: |                                   |               |                                                                  |
| `watchosSimulatorArm64` | `aarch64-apple-watchos-simulator` | ✅            | Apple watchOS simulator 8.0 and later on Apple Silicon platforms |
| `watchosArm64`          | `arm64_32-apple-watchos`          |               | Apple watchOS 8.0 and later on ARM64 platforms with ILP32        |
| `tvosSimulatorArm64`    | `aarch64-apple-tvos-simulator`    | ✅            | Apple tvOS simulator 15.0 and later on Apple Silicon platforms   |
| `tvosArm64`             | `aarch64-apple-tvos`              |               | Apple tvOS 15.0 and later on ARM64 platforms                     |

### Tier 3

* The target is not guaranteed to be tested on CI.
* We can't promise a source and binary compatibility between different compiler releases, though such changes for these
  targets are quite rare.

> The Tier 3 targets are not in active development and may come with breaking issues.
> Use them with caution.
> 
{style="warning"}

| Gradle target name      | Target triple                    | Running tests | Description                                                                              |
|-------------------------|----------------------------------|---------------|------------------------------------------------------------------------------------------|
| `mingwX64`              | `x86_64-pc-windows-gnu`          | ✅            | 64-bit Windows 10 and later using [MinGW](https://www.mingw-w64.org) compatibility layer |
| Apple macOS hosts only: |                                  |               |                                                                                          |
| `watchosDeviceArm64`    | `aarch64-apple-watchos`          |               | Apple watchOS 8.0 and later on ARM64 platforms                                           |
| `iosX64`                | `x86_64-apple-ios-simulator`     |               | Apple iOS simulator 15.0 and later on x86-64 platforms                                   |

### Deprecated targets

The following targets are deprecated and scheduled for removal:

| Target               | Deprecation start | Description                                                          |
|----------------------|-------------------|-----------------------------------------------------------------------|
| `androidNativeArm32` | Kotlin 2.5.0      | [Android NDK](https://developer.android.com/ndk) on ARM32 platforms  |
| `androidNativeArm64` | Kotlin 2.5.0      | [Android NDK](https://developer.android.com/ndk) on ARM64 platforms  |
| `androidNativeX86`   | Kotlin 2.5.0      | [Android NDK](https://developer.android.com/ndk) on x86 platforms    |
| `androidNativeX64`   | Kotlin 2.5.0      | [Android NDK](https://developer.android.com/ndk) on x86_64 platforms |
| `watchosArm32`       | Kotlin 2.4.20     | Apple watchOS devices on ARM32 platforms                             |
| `macosX64`           | Kotlin 2.3.20     | Apple macOS on x86_64 platforms                                      |
| `watchosX64`         | Kotlin 2.3.20     | Apple watchOS 64-bit simulator on x86_64 platforms                   |
| `tvosX64`            | Kotlin 2.3.20     | Apple tvOS simulator on x86_64 platforms                             |
| `linuxArm32Hfp`      | Kotlin 1.8.20     | Linux on ARM32 platforms                                             |

### Supporting lower Apple target versions

Currently, the default minimum supported versions of Apple targets are:

* For iOS and tvOS, 15.0.
* For macOS, 12.0.
* For watchOS, 8.0.

If your project needs to support a version lower than the default one, use the `freeCompilerArgs` option in your build file:

```kotlin
kotlin {
    targets.withType<org.jetbrains.kotlin.gradle.plugin.mpp.KotlinNativeTarget>().configureEach {
        binaries.configureEach {
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.ios=14.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.macos=11.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.tvos=14.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.watchos=7.0"
        }
    }
}
```

### For library authors

We don't recommend library authors to test more targets or provide stricter guarantees than the Kotlin/Native compiler
does. You can use the following approach when considering support for native targets:

* Support all the targets from tiers 1, 2, and 3.
* Regularly test targets from tiers 1 and 2 that support running tests out of the box.

The Kotlin team uses this approach in the official Kotlin libraries, for example, [kotlinx.coroutines](coroutines-guide.md) and [kotlinx.serialization](serialization.md).

## Hosts

The Kotlin/Native compiler supports the following hosts:

| Host OS                                            | Building final binaries                        | Producing `.klib` artifacts                                            |
|----------------------------------------------------|------------------------------------------------|------------------------------------------------------------------------|
| macOS on Apple silicon (ARM64)                     | Any supported target                           | Any supported target                                                   |
| Linux with x86_64 architecture                     | Any supported target, except for Apple targets | Any supported target, Apple targets only without cinterop dependencies |
| Windows (MinGW toolchain) with x86_64 architecture | Any supported target, except for Apple targets | Any supported target, Apple targets only without cinterop dependencies |

> Starting with Kotlin 2.5.0, the Kotlin/Native compiler no longer supports macOS on Intel chips (x86_64) as a host.
> To build for Apple targets, use a macOS host on Apple silicon (ARM64). If you can't switch hosts yet, stay on a Kotlin
> version earlier than 2.5.0.
>
{style="note"}

### Building final binaries

To produce final binaries, you can compile for [supported targets](#target-tiers) only on _supported hosts_. For example,
you cannot do it on FreeBSD or on a Linux machine running on the ARM64 architecture.

Building final binaries for Apple targets on Linux and Windows is also not possible.

### Producing `.klib` artifacts

Generally, Kotlin/Native allows any _supported host_ to produce `.klib` artifacts for supported targets.

However, artifact production for Apple targets still has some limitations on Linux and Windows. If your project
uses [cinterop dependencies](native-c-interop.md) (including [CocoaPods](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)),
you must use a macOS host.

For example, you can produce a `.klib` for `macosArm64` target on a Windows machine running on the x86_64 architecture
only if there are no cinterop dependencies.

## What's next?

* [Build final native binaries](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)
* [Compilation for Apple targets](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-lib-setup.html#compilation-for-apple-targets)