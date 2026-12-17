package documentation.builds

import BuildParams.WRITERSIDE_BUILDER_IMAGE
import documentation.vcsRoots.KotlinMultiplatformVCS
import jetbrains.buildServer.configs.kotlin.CheckoutMode
import jetbrains.buildServer.configs.kotlin.buildSteps.script

object KotlinMultiplatform : WritersideBuilder(
    module = "kotlin-multiplatform-docs",
    instance = "mpd",
    customInit = {
        name = "Kotlin Multiplatform Documentation"
        vcs {
            root(KotlinMultiplatformVCS)
            cleanCheckout = true
            checkoutMode = CheckoutMode.ON_AGENT
        }
        artifactRules = """
            artifacts/*
            timestamps.json
            wasm-out/compose-embeds/** => compose-embeds.zip
        """.trimIndent()
    },
    extraSteps = {
        script {
            name = "Build compose-embeds wasm assets"
            // language=sh
            scriptContent = """
                #!/bin/sh
                set -e -x -u
                if [ ! -f examples/compose-embeds/publish.sh ]; then
                    echo "publish.sh not found (old revision), skipping wasm assets"
                    exit 0
                fi
                # [STUB COMMENT]
                dpkg -s libatomic1 >/dev/null 2>&1 || {
                    apt-get update
                    apt-get install -y --no-install-recommends libatomic1
                }
                PUBLISH_DEST="%teamcity.build.checkoutDir%/wasm-out/compose-embeds" \
                    sh examples/compose-embeds/publish.sh
            """.trimIndent()
            // [STUB COMMENT]
            dockerImage = WRITERSIDE_BUILDER_IMAGE
            dockerRunParameters = """
                --rm -v %teamcity.agent.home.dir%/compose-embeds-ktc:/ktc
                -e KOTLIN_CLI_JAVA_HOME=/opt/builder/jbr
                -e KOTLIN_CLI_BOOTSTRAP_CACHE_DIR=/ktc/bootstrap
                -e KOTLIN_SHARED_CACHE_DIR=/ktc/shared
                -e KOTLIN_CLI_NO_WELCOME_BANNER=1
            """.trimIndent()
        }
    },
    // language=sh
    postProcessAdditions = """
        cp -f config.json temp.json
        sed '1s/"productId":/"searchProductId":"help\/kotlin-reference","productId":/' temp.json > config.json
        rm temp.json

        if [ -d ../../wasm-out/compose-embeds ]; then
            echo "Copy compose-embeds wasm assets into the instance"
            mkdir -p assets
            cp -fR ../../wasm-out/compose-embeds ./assets/compose-embeds
        fi
    """.trimIndent() + postProcessingScript()
)
