package libraries.builds

import common.sanitizeId
import jetbrains.buildServer.configs.kotlin.BuildType
import jetbrains.buildServer.configs.kotlin.CheckoutMode
import jetbrains.buildServer.configs.kotlin.RelativeId
import jetbrains.buildServer.configs.kotlin.vcs.GitVcsRoot
import libraries.DocsGradleTasks
import libraries.templates.LibraryReferenceDocsTemplate
import libraries.vcsRoots.kotlinDocsVcs

/**
 * A build that produces `previous/all-libs/<version>` directories for [versions].
 *
 * @param release Kotlin release whose libraries are documented. Used as `deployVersion`
 *   (artifacts come from Maven Central) and as `githubRevision` (source links point to the release branch).
 * @param branch Branch of JetBrains/kotlin with the docs build for this release.
 * @param init Optional per-version configuration, for example additional steps or parameter overrides.
 */
class HistoricalDocsBuild(
    versions: String,
    release: String,
    branch: String,
    tasks: DocsGradleTasks,
    val vcsRoot: GitVcsRoot = kotlinDocsVcs(branch),
    init: BuildType.() -> Unit = {},
) : BuildType({
    id = RelativeId("Libraries_HistoricalDocs_${sanitizeId(versions)}")
    name = "Historical docs $versions"
    description = "API reference for Kotlin $versions from the $branch branch"

    templates(LibraryReferenceDocsTemplate)

    artifactRules = "%docsBuildDir%/previous => all-versions.zip"

    params {
        param("deployVersion", release)
        param("githubRevision", release)
        param("docsGradleTasks", tasks.tasks)
    }

    vcs {
        root(vcsRoot, "+:. => kotlin")
        checkoutMode = CheckoutMode.ON_AGENT
    }

    init()
})

val HISTORICAL_DOCS_BUILDS = listOf(
    HistoricalDocsBuild("1.0-1.6", "1.6.20", "rrr/1.6.20/core-docs", DocsGradleTasks.V1_ALL_VERSIONS),
    HistoricalDocsBuild("1.7", "1.7.20", "rrr/1.7.20/core-docs", DocsGradleTasks.V1_ALL_VERSIONS),
    HistoricalDocsBuild("1.8", "1.8.20", "rrr/1.8.20/core-docs", DocsGradleTasks.V1_ALL_VERSIONS),
    HistoricalDocsBuild("1.9", "1.9.20", "rrr/1.9.20/core-docs", DocsGradleTasks.V1_ALL_VERSIONS),
    HistoricalDocsBuild("2.0", "2.0.20", "rrr/2.0.20/core-docs", DocsGradleTasks.V1_ALL_VERSIONS),
    HistoricalDocsBuild("2.1", "2.1.20", "rrr/2.1.20/core-docs", DocsGradleTasks.V1_ALL_VERSIONS),
    HistoricalDocsBuild("2.2", "2.2.20", "rrr/2.2.20/core-docs", DocsGradleTasks.V1_ALL_VERSIONS),
    HistoricalDocsBuild("2.3", "2.3.20", "rrr/2.3.20/core-docs", DocsGradleTasks.V1_ALL_VERSIONS),
    HistoricalDocsBuild("2.4", "2.4.20", "2.4.20", DocsGradleTasks.V2_PREVIOUS),
)
