//sampleStart
data class Release(val name: String, val version: String, val isLts: Boolean)

fun describe(release: Release): String = when {
    release.isLts -> "${release.name} ${release.version} is an LTS release"
    else -> "${release.name} ${release.version} is ready to try"
}
//sampleEnd

fun main() {
    println(describe(Release("Kotlin", KotlinVersion.CURRENT.toString(), isLts = false)))
}
