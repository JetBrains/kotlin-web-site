package libraries.vcsRoots

import common.extensions.VCS
import common.sanitizeId
import jetbrains.buildServer.configs.kotlin.RelativeId
import jetbrains.buildServer.configs.kotlin.vcs.GitVcsRoot

/**
 * JetBrains/kotlin pinned to one branch. Each docs build needs only the files of its branch,
 * so a shallow clone avoids fetching the full repository history.
 */
fun kotlinDocsVcs(branchName: String) = GitVcsRoot {
    id = RelativeId("Libraries_Kotlin_${sanitizeId(branchName)}_Vcs")
    name = "kotlin $branchName"
    url = "git@github.com:JetBrains/kotlin.git"
    branch = VCS.branch(branchName)
    branchSpec = ""
    checkoutPolicy = GitVcsRoot.AgentCheckoutPolicy.SHALLOW_CLONE
    authMethod = uploadedKey {
        uploadedKey = "default teamcity key"
    }
}
