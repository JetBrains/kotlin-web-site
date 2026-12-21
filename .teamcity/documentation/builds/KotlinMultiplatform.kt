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
            wasm-out/** => wasm-embeds.zip
        """.trimIndent()
    },
    extraSteps = {
        script {
            name = "Build wasm embed assets"
            // language=sh
            scriptContent = """
                #!/bin/sh
                set -e -x -u

                built=0
                for script in examples/*/publish.sh; do
                    [ -f "${'$'}script" ] || continue
                    if [ "${'$'}built" -eq 0 ]; then
                        dpkg -s libatomic1 >/dev/null 2>&1 || {
                            apt-get update
                            apt-get install -y --no-install-recommends libatomic1
                        }
                        built=1
                    fi
                    name=${'$'}(basename "${'$'}(dirname "${'$'}script")")
                    PUBLISH_DEST="%teamcity.build.checkoutDir%/wasm-out/${'$'}name" \
                        sh "${'$'}script"
                done
                if [ "${'$'}built" -eq 0 ]; then
                    echo "No examples/*/publish.sh found (old revision), skipping wasm assets"
                    exit 0
                fi
            """.trimIndent()
            dockerImage = WRITERSIDE_BUILDER_IMAGE
            dockerRunParameters = """
                --rm -v %teamcity.agent.home.dir%/wasm-embeds-ktc:/ktc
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

        if [ -d ../../wasm-out ]; then
            echo "Copy wasm embed assets into the instance"
            mkdir -p assets
            for src in ../../wasm-out/*; do
                [ -d "${'$'}src" ] || continue
                cp -fR "${'$'}src" ./assets/
            done
        fi
    """.trimIndent() + postProcessingScript()
)
