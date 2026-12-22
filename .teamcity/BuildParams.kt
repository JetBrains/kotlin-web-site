import references.builds.compose.ComposeMultiplatformCore
import references.builds.kgp.KotlinGradleAPI
import common.extensions.VCS
import references.builds.compose.AndroidSdk

object BuildParams {
  const val KLANG_NODE_CONTAINER = "node:22-alpine"

  const val WRITERSIDE_BUILDER_IMAGE = "registry.jetbrains.team/p/writerside/builder/writerside-builder:ked-websites-stable"

  const val KOTLINX_COROUTINES_RELEASE_TAG = "master"
  const val KOTLINX_COROUTINES_RELEASE_LABEL = "1.12.0-rc01"
  const val KOTLINX_COROUTINES_ID = "kotlinx.coroutines"
  const val KOTLINX_COROUTINES_TITLE = KOTLINX_COROUTINES_ID

  const val KOTLINX_SERIALIZATION_RELEASE_TAG = "master"
  const val KOTLINX_SERIALIZATION_RELEASE_LABEL = "v1.13.0"
  const val KOTLINX_SERIALIZATION_ID = "kotlinx.serialization"
  const val KOTLINX_SERIALIZATION_TITLE = KOTLINX_SERIALIZATION_ID

  const val KOTLINX_DATETIME_RELEASE_TAG = "latest-release"
  const val KOTLINX_DATETIME_RELEASE_LABEL = "v0.9.1"
  const val KOTLINX_DATETIME_ID = "kotlinx-datetime"
  const val KOTLINX_DATETIME_TITLE = KOTLINX_DATETIME_ID

  const val KOTLINX_IO_RELEASE_TAG = "master"
  const val KOTLINX_IO_RELEASE_LABEL = "0.9.3"
  const val KOTLINX_IO_ID = "kotlinx-io"
  const val KOTLINX_IO_TITLE = KOTLINX_IO_ID

  const val KOTLINX_COLLECTIONS_IMMUTABLE_RELEASE_TAG = "v0.5.2"
  const val KOTLINX_COLLECTIONS_IMMUTABLE_RELEASE_LABEL = "0.5.2"
  const val KOTLINX_COLLECTIONS_IMMUTABLE_ID = "kotlinx.collections.immutable"
  const val KOTLINX_COLLECTIONS_IMMUTABLE_TITLE = KOTLINX_COLLECTIONS_IMMUTABLE_ID

  const val KOTLIN_RELEASE_TAG = "chernenko/2.5.0-kotlinlang-release"
  const val KOTLIN_RELEASE_LABEL = "2.5.0"

  const val CORE_API_BUILD_ID = "Kotlin_KotlinRelease_250_LibraryReferenceLatestDocs"
  const val CORE_API_TITLE = "Core API"

  const val KOTLINX_METADATA_ID = "kotlinx-metadata-jvm"
  const val KOTLINX_METADATA_RELEASE_TAG = KOTLIN_RELEASE_TAG
  const val KOTLINX_METADATA_TITLE = KOTLINX_METADATA_ID

  val KGP_REFERENCE = KotlinGradleAPI {
    addV1Version("2.1.20", VCS.branch("chernenko/2.1.20-kotlinlang-release"))
    addV1Version("2.2.0", VCS.branch("2.2.0"))
    addV1Version("2.3.0", VCS.branch("chernenko/2.3.0-kotlinlang-release"))
    addV2Version("2.4.0", VCS.branch("chernenko/ktl-4571-kotlin-inheretence-240"))
    addV2Version("2.4.20", VCS.branch("chernenko/2.4.20-kotlinlang-release"))
    addVersion("2.5.0", VCS.branch("chernenko/2.5.0-kotlinlang-release"))
  }

  val API_COMPOSE = ComposeMultiplatformCore {
    addVersion("1.10", "api-reference/1.10", AndroidSdk(
      compileSdk = "35",
      buildTools = "35.0.0",
      cmdToolsVersion = "13114758"
    ))
  }

  const val SEARCH_APP_ID = "7961PKYRXV"
  const val SEARCH_INDEX_NAME = "prod_KOTLINLANG_WEBHELP"

  val API_URLS = listOf(
    "api/core",
    "api/$KOTLINX_COROUTINES_ID",
    "api/$KOTLINX_SERIALIZATION_ID",
    "api/$KOTLINX_DATETIME_ID",
    "api/$KOTLINX_IO_ID",
    "api/$KOTLINX_METADATA_ID",
    "api/$KOTLINX_COLLECTIONS_IMMUTABLE_ID",
    "api/${KGP_REFERENCE.urlPart}",
    "api/${API_COMPOSE.urlPart}",
  )
}
