package libraries.builds

import common.sanitizeId
import jetbrains.buildServer.configs.kotlin.BuildType
import jetbrains.buildServer.configs.kotlin.CheckoutMode
import jetbrains.buildServer.configs.kotlin.RelativeId
import jetbrains.buildServer.configs.kotlin.vcs.GitVcsRoot
import libraries.HISTORICAL_DOCS_VERSIONS
import libraries.HistoricalDocsVersion
import libraries.templates.LibraryReferenceDocsTemplate
import libraries.vcsRoots.kotlinDocsVcs

class HistoricalDocsBuild(val version: HistoricalDocsVersion) {
    val vcsRoot: GitVcsRoot = kotlinDocsVcs(version.branch)

    val buildType = BuildType {
        id = RelativeId("Libraries_HistoricalDocs_${sanitizeId(version.versions)}")
        name = "Historical docs ${version.versions}"
        description = "API reference for Kotlin ${version.versions} from the ${version.branch} branch"

        templates(LibraryReferenceDocsTemplate)

        artifactRules = "%docsBuildDir%/previous => all-versions.zip"

        params {
            param("deployVersion", version.release)
            param("githubRevision", version.release)
            param("docsGradleTasks", version.tasks.tasks)
        }

        vcs {
            root(vcsRoot, "+:. => kotlin")
            checkoutMode = CheckoutMode.ON_AGENT
        }
    }
}

val HISTORICAL_DOCS_BUILDS = HISTORICAL_DOCS_VERSIONS.map(::HistoricalDocsBuild)
