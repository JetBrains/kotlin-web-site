package libraries

import BuildParams.KOTLIN_RELEASE_TAG

/** Runs Gradle; the docs project's wrapper downloads the Gradle version it needs. */
const val DOCS_GRADLE_IMAGE = "eclipse-temurin:17-jdk"

/** Source of the JDK 8 required by `jvmToolchain(8)` in the docs project's Dokka plugins. */
const val DOCS_TOOLCHAIN_JDK8_IMAGE = "eclipse-temurin:8-jdk"

/**
 * The 1.6.20-2.1.20 docs branches default to maven.pkg.jetbrains.space, which is shut down.
 * Their settings.gradle.kts reads the `dokka_repository` property, so it is overridden for every build.
 */
const val DOKKA_DEV_REPOSITORY = "https://redirector.kotlinlang.org/maven/dokka-dev"

enum class DocsGradleTasks(val tasks: String) {
    /** Dokka Gradle plugin v1 (`rrr/<release>/core-docs` branches): the versions are listed in build.gradle.kts. */
    V1_ALL_VERSIONS("clean buildAllVersions"),

    /** Dokka Gradle plugin v2: builds the checked-out version only. */
    V2_PREVIOUS("clean dokkaGenerate -PisLatest=false"),
    V2_LATEST("clean dokkaGenerate -PisLatest=true"),
}

/** The latest version is built from the current release branch and includes all historical versions. */
const val LATEST_DOCS_RELEASE = KOTLIN_RELEASE_TAG
