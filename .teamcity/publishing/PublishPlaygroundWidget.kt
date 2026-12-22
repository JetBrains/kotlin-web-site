package publishing

import jetbrains.buildServer.configs.kotlin.AbsoluteId
import jetbrains.buildServer.configs.kotlin.BuildType
import jetbrains.buildServer.configs.kotlin.buildFeatures.perfmon
import jetbrains.buildServer.configs.kotlin.buildSteps.ScriptBuildStep
import jetbrains.buildServer.configs.kotlin.buildSteps.script

object PublishPlaygroundWidget : BuildType({
  name = "GH NPM Publish Playground Widget to NPM"

  vcs {
    root(AbsoluteId("Kotlin_KotlinSites_GitGithubComJetBrainsKotlinPlaygroundGitRefsHeadsMaster"))
  }

  steps {
    script {
      name = "Build & Publish to NPM"
      id = "Build_Publish_to_NPM"
      scriptContent = """
        set -e
        echo "##teamcity[buildNumber '${'$'}(node -p 'require("./package.json").version')']"
        echo '$NPM_REGISTRY:_authToken=${'$'}{SPACE_NPM_TOKEN}' > ~/.npmrc

        yarn install
        yarn run build:all

        npm publish --registry https:$NPM_REGISTRY --tag alpha
      """.trimIndent()
      dockerImage = "node:18"
      dockerImagePlatform = ScriptBuildStep.ImagePlatform.Linux
    }
  }

  features {
    perfmon {}
  }
})
