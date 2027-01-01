import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.ExperimentalComposeUiApi
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.ComposeViewport
import kotlin.js.ExperimentalWasmJsInterop

@OptIn(ExperimentalWasmJsInterop::class)
@JsFun("(name) => new URLSearchParams(window.location.search).get(name)")
private external fun queryParameter(name: String): String?

@OptIn(ExperimentalComposeUiApi::class)
fun main() {
    val demo = queryParameter("demo")
    ComposeViewport("compose-demo") {
        MaterialTheme {
            when (demo) {
                null, "greeting" -> Greeting("Kotlin")
                "greeting-modifier" -> ModifierExample()
                else -> Text("Unknown demo")
            }
        }
    }
}

@Composable
fun Greeting(name: String) {
    Text(text = "Hello, $name!")
}

@Composable
fun ModifierExample() {
    Text(
        text = "Hello with padding",
        modifier = Modifier.padding(16.dp)
    )
}
