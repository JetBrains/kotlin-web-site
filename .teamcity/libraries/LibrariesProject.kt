package libraries

import jetbrains.buildServer.configs.kotlin.Project
import libraries.builds.HISTORICAL_DOCS_BUILDS
import libraries.builds.LatestDocsVcs
import libraries.builds.LibraryReferenceLatestDocs
import libraries.builds.LibraryReferenceRebuildHistoricalDocs
import libraries.templates.LibraryReferenceDocsTemplate

/**
 * API reference for kotlin-stdlib, kotlin-test, and kotlin-reflect (https://kotlinlang.org/api/core/).
 *
 * Each historical build produces `previous/all-libs/<version>`; the latest build unpacks
 * them all and adds the current version with the version selector.
 */
object LibrariesProject : Project({
    name = "Libraries"
    description = "Core libraries API reference: kotlin-stdlib, kotlin-test, kotlin-reflect"

    template(LibraryReferenceDocsTemplate)

    HISTORICAL_DOCS_BUILDS.forEach {
        vcsRoot(it.vcsRoot)
        buildType(it.buildType)
    }

    vcsRoot(LatestDocsVcs)
    buildType(LibraryReferenceLatestDocs)
    buildType(LibraryReferenceRebuildHistoricalDocs)

    buildTypesOrder = HISTORICAL_DOCS_BUILDS.map { it.buildType } +
        LibraryReferenceRebuildHistoricalDocs +
        LibraryReferenceLatestDocs
})
