package libraries.builds

import jetbrains.buildServer.configs.kotlin.BuildType
import jetbrains.buildServer.configs.kotlin.BuildTypeSettings
import jetbrains.buildServer.configs.kotlin.RelativeId

/**
 * Runs every historical docs build in one chain, so they all take the Dokka templates
 * from the same templates build. Historical builds whose inputs did not change are reused;
 * use "Rebuild all dependencies" in the run dialog to force a full rebuild.
 */
object LibraryReferenceRebuildHistoricalDocs : BuildType({
    id = RelativeId("Libraries_RebuildHistoricalDocs")
    name = "Rebuild historical docs"
    description = "Rebuilds all historical versions, for example after the Dokka templates change"

    type = BuildTypeSettings.Type.COMPOSITE

    vcs {
        showDependenciesChanges = true
    }

    dependencies {
        HISTORICAL_DOCS_BUILDS.forEach { snapshot(it.buildType) {} }
    }
})
