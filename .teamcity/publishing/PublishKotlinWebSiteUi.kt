package publishing

import jetbrains.buildServer.configs.kotlin.AbsoluteId
import jetbrains.buildServer.configs.kotlin.BuildType
import jetbrains.buildServer.configs.kotlin.buildSteps.ScriptBuildStep
import jetbrains.buildServer.configs.kotlin.buildSteps.script

object PublishKotlinWebSiteUi : BuildType({
  name = "GH NPM Publish Kotlin web site UI to npm"

  params {
    param("PACKAGE_PUBLISH_CLI", "")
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
        export NODE_OPTIONS=--max_old_space_size=8192

        yarn install --frozen-lockfile
        yarn codegeneration
      """.trimIndent()
      dockerImage = "node:18-alpine"
      dockerImagePlatform = ScriptBuildStep.ImagePlatform.Linux
    }
    script {
      name = "Publish to npm"
      scriptContent = """
        set -e
        echo '$NPM_REGISTRY:_authToken=${'$'}{SPACE_NPM_TOKEN}' > ~/.npmrc

        npm publish --verbose --registry=https:$NPM_REGISTRY %PACKAGE_PUBLISH_CLI%
      """.trimIndent()
      dockerImage = "node:18-alpine"
      dockerImagePlatform = ScriptBuildStep.ImagePlatform.Linux
    }
  }

  requirements {
    contains("docker.server.osType", "linux")
  }
})
