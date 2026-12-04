package libraries.builds

import jetbrains.buildServer.configs.kotlin.BuildType
import jetbrains.buildServer.configs.kotlin.CheckoutMode
import jetbrains.buildServer.configs.kotlin.RelativeId
import jetbrains.buildServer.configs.kotlin.triggers.finishBuildTrigger
import libraries.DocsGradleTasks
import libraries.LATEST_DOCS_RELEASE
import libraries.templates.LibraryReferenceDocsTemplate
import libraries.vcsRoots.kotlinDocsVcs

val LatestDocsVcs = kotlinDocsVcs(LATEST_DOCS_RELEASE)

/**
 * The latest version combined with the historical versions into the version selector.
 * Historical builds are artifact dependencies only, so a regular run does not rebuild them.
 */
object LibraryReferenceLatestDocs : BuildType({
    id = RelativeId("Libraries_LatestDocs")
    name = "Latest docs"
    description = "API reference for Kotlin $LATEST_DOCS_RELEASE with all historical versions"

    templates(LibraryReferenceDocsTemplate)

    artifactRules = "%docsBuildDir%/latest => latest-version.zip"

    params {
        param("deployVersion", LATEST_DOCS_RELEASE)
        param("githubRevision", LATEST_DOCS_RELEASE)
        param("docsGradleTasks", DocsGradleTasks.V2_LATEST.tasks)
    }

    vcs {
        root(LatestDocsVcs, "+:. => kotlin")
        checkoutMode = CheckoutMode.ON_AGENT
    }

    dependencies {
        HISTORICAL_DOCS_BUILDS.forEach {
            artifacts(it.buildType) {
                buildRule = lastSuccessful()
                artifactRules = "all-versions.zip!** => %docsPreviousVersionsDir%"
            }
        }
    }

    triggers {
        finishBuildTrigger {
            buildType = "${LibraryReferenceRebuildHistoricalDocs.id}"
            successfulOnly = true
        }
    }
})
