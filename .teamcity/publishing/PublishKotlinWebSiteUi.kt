package publishing

import jetbrains.buildServer.configs.kotlin.AbsoluteId
import jetbrains.buildServer.configs.kotlin.BuildType
import jetbrains.buildServer.configs.kotlin.buildSteps.ScriptBuildStep
import jetbrains.buildServer.configs.kotlin.buildSteps.script

object PublishKotlinWebSiteUi : BuildType({
  name = "GH NPM Publish Kotlin web site UI to npm"

  params {
    param("env.NPM_DIST_TAG", "latest")
  }

  vcs {
    root(AbsoluteId("Kotlin_KotlinSites_KotlinWebSiteUi"))
    cleanCheckout = true
  }

  steps {
    script {
      name = "Build assets"
      scriptContent = """
        set -e
        unset GITHUB_DISPATCH_TOKEN SPACE_NPM_TOKEN
        export NODE_OPTIONS=--max_old_space_size=8192

        yarn install --frozen-lockfile
        yarn codegeneration
      """.trimIndent()
      dockerImage = "node:18-alpine"
      dockerImagePlatform = ScriptBuildStep.ImagePlatform.Linux
    }
    publishPackage("@jetbrains/kotlin-web-site-ui")
  }

  requirements {
    contains("docker.server.osType", "linux")
  }
})
