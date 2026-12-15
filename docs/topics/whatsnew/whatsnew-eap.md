[//]: # (title: What's new in Kotlin %kotlinEapVersion%)

<primary-label ref="eap"/>

<show-structure depth="1"/>

<web-summary>Read the Kotlin Early Access Preview release notes and try the latest experimental Kotlin features before they are officially released.</web-summary>

_[Released: %kotlinEapReleaseDate%](eap.md#build-details)_

> This document doesn't cover all of the features of the Early Access Preview (EAP) release,
> but it highlights some major improvements.
>
> See the full list of changes in the [GitHub changelog](https://github.com/JetBrains/kotlin/releases/tag/v%kotlinEapVersion%).
>
{style="note"}

The Kotlin %kotlinEapVersion% release is out! Here are some details of this EAP release:

* **Language**: [Support for explicit `inline` value classes on all platforms](#language-support-for-explicit-inline-value-classes)
* **Kotlin Multiplatform**: [Incremental compilation of common code for JVM targets enabled by default](#kotlin-multiplatform-incremental-compilation-of-common-code-for-jvm-targets)
* **Kotlin/JS**: [Experimental support for Gradle Isolated Projects in npm dependency resolution](#kotlin-js-new-npm-dependency-resolution-to-support-gradle-isolated-projects)
* **Kotlin compiler**: [New default implementation for Java source resolution](#kotlin-compiler-changes-to-java-source-resolution)
* **Maven**: [New experimental DSL for configuring Kotlin compiler plugins](#maven-new-dsl-for-compiler-plugins)

> For information about the Kotlin release cycle, see [Kotlin release process](releases.md).
>
{style="tip"}

## Update to Kotlin %kotlinEapVersion%

The latest version of Kotlin is included in the latest versions of [IntelliJ IDEA](https://www.jetbrains.com/idea/download/)
and [Android Studio](https://developer.android.com/studio).

To update to the new Kotlin version, make sure your IDE is updated to the latest version and [change the Kotlin version](releases.md#update-to-a-new-kotlin-version)
to %kotlinEapVersion% in your build scripts.


## Language: Support for explicit inline value classes
<primary-label ref="beta"/>
<secondary-label ref="language"/>


Kotlin 2.5.20-Beta1 supports explicit `inline` value classes in common code and on all platforms. An [inline value class](inline-classes.md) still wraps exactly one underlying property.


When you enable [full value classes](https://blog.jetbrains.com/kotlin/2026/12/value-classes-in-kotlin-2-5-0-and-beyond/), a `value class` declaration without the `inline` modifier declares a full value class, even if it has exactly one property. To keep the existing inline behavior, declare the class explicitly as `inline`. It is important at JVM binary, serialization, and platform-export boundaries, where it can affect how values are represented.


You don’t need to change your existing `@JvmInline value class` declarations as they continue to work and remain inline.
In multiplatform code, `expect` and corresponding `actual` declarations must explicitly agree on whether the value class is inline or full.


Kotlin 2.5.20 reports a warning for declarations by default when it infers that a value class is inline because it has exactly one property. Progressive mode reports an error instead. We plan to make this diagnostic an error by default in Kotlin 2.6.0.


For migration details, see [KEEP-0468](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0468-inline-value-classes.md#migration).

## Kotlin Multiplatform: Incremental compilation of common code for JVM targets
<secondary-label ref="multiplatform"/>


[Kotlin 2.5.0](whatsnew25.md#incremental-compilation-of-common-code-for-jvm-targets) introduced experimental incremental compilation for common code that targets the JVM within the same module.


Kotlin 2.5.20-Beta1 now enables this functionality by default. Changes to `commonMain` recompile only the affected files while producing the same result as a clean build. Common code continues to resolve only declarations visible to `commonMain`. To opt out, add the following property to your `gradle.properties` file:


```properties
kotlin.jvm.enableIncrementalCompilationOfCommonSources=false
```


If you encounter any issues, report them in [YouTrack](https://kotl.in/issue).

## Kotlin/JS: New npm dependency resolution to support Gradle Isolated Projects
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>



## Kotlin compiler: Changes to Java source resolution

<secondary-label ref="compiler"/>

Kotlin %kotlinEapVersion% introduces a new implementation for resolving Java source code.
This implementation is enabled by default and can slightly improve compilation performance for mixed Kotlin-Java modules.

If you encounter problems with the new Java source resolution, you can switch to the previous implementation by adding the following compiler option to your build file:

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
// build.gradle(.kts)
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xjava-direct=false")
    }
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<!-- pom.xml -->
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <arg>-Xjava-direct=false</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

Please share your feedback and report any problems in [YouTrack](https://youtrack.jetbrains.com/issue/KT-90115).
## Maven: New DSL for compiler plugins

<primary-label ref="experimental-general"/>
<secondary-label ref="maven"/>
