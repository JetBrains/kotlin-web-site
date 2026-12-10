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

/**
 * A build that produces `previous/all-libs/<version>` directories for [versions].
 *
 * @param release Kotlin release whose libraries are documented. Used as `deployVersion`
 *   (artifacts come from Maven Central) and as `githubRevision` (source links point to the release branch).
 * @param branch Branch of JetBrains/kotlin with the docs build for this release.
 */
class HistoricalDocsVersion(
    val versions: String,
    val release: String,
    val branch: String,
    val tasks: DocsGradleTasks,
)

val HISTORICAL_DOCS_VERSIONS = listOf(
    HistoricalDocsVersion("1.0-1.6", "1.6.20", "rrr/1.6.20/core-docs", DocsGradleTasks.V1_ALL_VERSIONS),
    HistoricalDocsVersion("1.7", "1.7.20", "rrr/1.7.20/core-docs", DocsGradleTasks.V1_ALL_VERSIONS),
    HistoricalDocsVersion("1.8", "1.8.20", "rrr/1.8.20/core-docs", DocsGradleTasks.V1_ALL_VERSIONS),
    HistoricalDocsVersion("1.9", "1.9.20", "rrr/1.9.20/core-docs", DocsGradleTasks.V1_ALL_VERSIONS),
    HistoricalDocsVersion("2.0", "2.0.20", "whyoleg/dokka2-sync-stdlib-2.0.20", DocsGradleTasks.V1_ALL_VERSIONS),
    HistoricalDocsVersion("2.1", "2.1.20", "rrr/2.1.20/core-docs", DocsGradleTasks.V1_ALL_VERSIONS),
    HistoricalDocsVersion("2.2", "2.2.20", "rrr/2.2.20/core-docs", DocsGradleTasks.V1_ALL_VERSIONS),
    HistoricalDocsVersion("2.3", "2.3.20", "rrr/2.3.20/core-docs", DocsGradleTasks.V1_ALL_VERSIONS),
    HistoricalDocsVersion("2.4", "2.4.20", "2.4.20", DocsGradleTasks.V2_PREVIOUS),
)

/** The latest version is built from the current release branch and includes all historical versions. */
const val LATEST_DOCS_RELEASE = KOTLIN_RELEASE_TAG
