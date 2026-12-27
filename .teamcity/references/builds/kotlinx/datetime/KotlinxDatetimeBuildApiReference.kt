package references.builds.kotlinx.datetime

import BuildParams.KOTLINX_DATETIME_ID
import BuildParams.KOTLINX_DATETIME_RELEASE_LABEL
import jetbrains.buildServer.configs.kotlin.BuildStep
import jetbrains.buildServer.configs.kotlin.buildSteps.ScriptBuildStep
import references.BuildApiPages
import references.dependsOnDokkaTemplate
import references.scriptBuildHtml
import references.scriptDropSnapshot
import references.vcsRoots.KotlinxDatetime

private const val DOKKA_HTML_RESULT = "build/dokka/html"

object KotlinxDatetimeBuildApiReference : BuildApiPages(
    apiId = KOTLINX_DATETIME_ID,
    releaseTag = KOTLINX_DATETIME_RELEASE_LABEL,
    pagesRoot = DOKKA_HTML_RESULT,
    stepDropSnapshot = {
        scriptDropSnapshot {
            // language=bash
            scriptContent = """
                #!/bin/bash
                sed -i -E "s/versionSuffix=SNAPSHOT//gi" ./gradle.properties
            """.trimIndent()
        }
    },
    stepBuildHtml = {
        step(patchUnresolvedDokkaLinks())
        scriptBuildHtml { tasks = ":dokkaGenerate" }
    },
    init = {
        vcs {
            root(KotlinxDatetime)
        }
        dependencies {
            dependsOnDokkaTemplate(KotlinxDatetimePrepareDokkaTemplates, "dokka-templates")
        }
    })

private fun patchUnresolvedDokkaLinks(): BuildStep = ScriptBuildStep {
    id = "step-patch-unresolved-dokka-links-id"
    name = "Patch unresolved Dokka links"
    dockerImage = "debian"
    // language=bash
    scriptContent = """
        #!/bin/bash
        find . -name 'BundledTimeZoneContext.kt' -exec sed -i 's/\[standardOffsetAt\]/[TimeZone.standardOffsetAt]/g' {} +
    """.trimIndent()
}
