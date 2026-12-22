package publishing

import jetbrains.buildServer.configs.kotlin.Project

internal const val NPM_REGISTRY = "//packages.jetbrains.team/npm/p/kotlin-website-team/npm/"

object NpmPublishingProject : Project({
  name = "npm Publishing"

  params {
    param("env.NPM_TOKEN", "%kotlin.npmjs.auth.token%")
    param("env.SPACE_NPM_TOKEN", "%env.KED_NPM_TOKEN_SPACE%")
  }

  buildType(PublishKotlinWebSiteUi)
  buildType(PublishPlaygroundWidget)
})
