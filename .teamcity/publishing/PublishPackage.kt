package publishing

import jetbrains.buildServer.configs.kotlin.BuildSteps
import jetbrains.buildServer.configs.kotlin.buildSteps.script

internal fun BuildSteps.publishPackage(packageName: String) {
  script {
    name = "Publish package to JetBrains registry"
    dockerImage = "node:22"
    scriptContent = """
      set -eu
      unset GITHUB_DISPATCH_TOKEN
      release="%teamcity.build.tempDir%/npm-release"
      mkdir -p "${'$'}release"
      npm pack --ignore-scripts --json --pack-destination "${'$'}release" > "${'$'}release/pack.json"
      cd "${'$'}release"
      node -e 'if (require("./pack.json")[0].name !== "$packageName") process.exit(1)'
      echo '$NPM_REGISTRY:_authToken=${'$'}{SPACE_NPM_TOKEN}' > .npmrc
      npm publish ./*.tgz --ignore-scripts --registry=https:$NPM_REGISTRY --tag "${'$'}NPM_DIST_TAG"
    """.trimIndent()
  }

  script {
    name = "Trigger npm trusted publishing on GitHub"
    dockerImage = "node:22"
    scriptContent = """
      set -eu
      unset SPACE_NPM_TOKEN
      cd "%teamcity.build.tempDir%/npm-release"
      node --input-type=module <<'NODE'
      import { readFileSync } from 'node:fs'
      const [{ name, version, integrity }] = JSON.parse(readFileSync('pack.json', 'utf8'))
      const inputs = { package: name, version, integrity, tag: process.env.NPM_DIST_TAG }
      console.log('Workflow inputs:', JSON.stringify(inputs))
      const response = await fetch('https://api.github.com/repos/JetBrains/kotlin-web-site/actions/workflows/publish-npm.yml/dispatches', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + process.env.GITHUB_DISPATCH_TOKEN,
          'X-GitHub-Api-Version': '2026-03-10',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ref: 'master', inputs }),
        signal: AbortSignal.timeout(30000)
      })
      if (!response.ok) throw new Error('GitHub dispatch failed: ' + response.status + ' ' + await response.text())
      console.log('GitHub Actions run:', (await response.json()).html_url)
      NODE
    """.trimIndent()
  }
}
