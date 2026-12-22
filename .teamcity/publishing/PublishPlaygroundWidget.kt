package publishing

import jetbrains.buildServer.configs.kotlin.AbsoluteId
import jetbrains.buildServer.configs.kotlin.BuildType
import jetbrains.buildServer.configs.kotlin.buildFeatures.perfmon
import jetbrains.buildServer.configs.kotlin.buildSteps.ScriptBuildStep
import jetbrains.buildServer.configs.kotlin.buildSteps.script

object PublishPlaygroundWidget : BuildType({
  name = "GH NPM Publish Playground Widget to NPM"

  params {
    param("env.NPM_DIST_TAG", "alpha")
  }

  vcs {
    cleanCheckout = true
    root(AbsoluteId("Kotlin_KotlinSites_GitGithubComJetBrainsKotlinPlaygroundGitRefsHeadsMaster"))
  }

  steps {
    script {
      name = "Build Playground widget"
      id = "Build_Publish_to_NPM"
      scriptContent = """
        set -e
        unset GITHUB_DISPATCH_TOKEN SPACE_NPM_TOKEN
        echo "##teamcity[buildNumber '${'$'}(node -p 'require("./package.json").version')']"

        yarn install
        yarn run build:all
      """.trimIndent()
      dockerImage = "node:18"
      dockerImagePlatform = ScriptBuildStep.ImagePlatform.Linux
    }
    publishPackage("kotlin-playground")
  }

  features {
    perfmon {}
  }
})
