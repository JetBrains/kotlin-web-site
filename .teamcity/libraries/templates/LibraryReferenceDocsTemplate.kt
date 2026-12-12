package libraries.templates

import jetbrains.buildServer.configs.kotlin.FailureAction
import jetbrains.buildServer.configs.kotlin.Template
import jetbrains.buildServer.configs.kotlin.buildFeatures.freeDiskSpace
import jetbrains.buildServer.configs.kotlin.buildFeatures.perfmon
import jetbrains.buildServer.configs.kotlin.buildSteps.GradleBuildStep
import jetbrains.buildServer.configs.kotlin.buildSteps.ScriptBuildStep
import jetbrains.buildServer.configs.kotlin.buildSteps.gradle
import jetbrains.buildServer.configs.kotlin.buildSteps.script
import libraries.DOCS_GRADLE_IMAGE
import libraries.DOCS_TOOLCHAIN_JDK8_IMAGE
import libraries.DOKKA_DEV_REPOSITORY
import references.builds.stdlib.StdlibPrepareDokkaTemplates

/**
 * Builds the kotlin-stdlib, kotlin-test, and kotlin-reflect API reference from
 * `libraries/tools/kotlin-stdlib-docs` of the JetBrains/kotlin checkout in `kotlin/`.
 *
 * The build runs in public JDK images, so agents need only Docker: JDK 17 runs Gradle,
 * JDK 8 is copied from its image into the checkout and passed to Gradle as a toolchain.
 *
 * A build using this template sets `deployVersion`, `githubRevision`, `docsGradleTasks`, and a VCS root.
 */
object LibraryReferenceDocsTemplate : Template({
    name = "Core libraries API reference"

    params {
        param("docsBuildDir", "%teamcity.build.checkoutDir%/kotlin/build/docs")
        param("docsPreviousVersionsDir", "%teamcity.build.checkoutDir%/kotlin/build/docs-previous")
        param("templatesDir", "%teamcity.build.checkoutDir%/kotlin/build/docs-templates")
        // Release artifacts are resolved from Maven Central when this directory is missing.
        param("kotlinLibsRepo", "%teamcity.build.checkoutDir%/kotlin/build/repo")
        param("toolchainJdk8", "%teamcity.build.checkoutDir%/jdk8")
        param("dokkaRepository", DOKKA_DEV_REPOSITORY)
        param("deployVersion", "")
        param("githubRevision", "")
        param("docsGradleTasks", "")
    }

    steps {
        script {
            id = "step-provide-jdk8-toolchain"
            name = "Provide JDK 8 toolchain"
            //language=sh
            scriptContent = """
                set -eu
                rm -rf "%toolchainJdk8%"
                cp -a /opt/java/openjdk "%toolchainJdk8%"
            """.trimIndent()
            dockerImage = DOCS_TOOLCHAIN_JDK8_IMAGE
            dockerImagePlatform = ScriptBuildStep.ImagePlatform.Linux
        }
        gradle {
            id = "step-build-docs"
            name = "Docs"
            tasks = "%docsGradleTasks%"
            workingDir = "kotlin/libraries/tools/kotlin-stdlib-docs"
            useGradleWrapper = true
            gradleParams = listOf(
                "--parallel",
                "-PdocsBuildDir=%docsBuildDir%",
                "-PdocsPreviousVersionsDir=%docsPreviousVersionsDir%",
                "-PtemplatesDir=%templatesDir%",
                "-PkotlinLibsRepo=%kotlinLibsRepo%",
                "-PdeployVersion=%deployVersion%",
                "-Pbuild.number=%deployVersion%",
                "-PgithubRevision=%githubRevision%",
                "-Pdokka_repository=%dokkaRepository%",
                "-Porg.gradle.java.installations.paths=%toolchainJdk8%",
                "-Porg.gradle.java.installations.auto-download=false",
            ).joinToString(" ")
            enableStacktrace = true
            // JAVA_HOME of the JDK 17 image, not of the agent.
            jdkHome = "/opt/java/openjdk"
            jvmArgs = "-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=%teamcity.build.checkoutDir%/gradle-heap-dump.hprof"
            dockerImage = DOCS_GRADLE_IMAGE
            dockerImagePlatform = GradleBuildStep.ImagePlatform.Linux
        }
    }

    failureConditions {
        javaCrash = false
    }

    features {
        freeDiskSpace {
            requiredSpace = "10gb"
            failBuild = true
        }
        perfmon {
        }
    }

    dependencies {
        dependency(StdlibPrepareDokkaTemplates) {
            snapshot {
                onDependencyFailure = FailureAction.FAIL_TO_START
                onDependencyCancel = FailureAction.CANCEL
            }
            artifacts {
                artifactRules = "dokka-templates/** => %templatesDir%"
                cleanDestination = true
            }
        }
    }

    requirements {
        contains("docker.server.osType", "linux")
        // Dokka runs with a 6 GB heap next to the Gradle daemon.
        noLessThan("teamcity.agent.hardware.memorySizeMb", "15000")
    }
})
