[//]: # (title: The argument has the wrong type)
<web-summary>ARGUMENT_TYPE_MISMATCH means a Kotlin call passes an argument of the wrong type. Learn which argument fails, why the mismatch happens, and how to fix the call.</web-summary>

The `ARGUMENT_TYPE_MISMATCH` error means that a call passes an argument of one type where a different type is expected. It is one of the most common Kotlin compiler errors, and the fix is usually a small change at the call site.

The compiler reports the error like this:

```text
Main.kt:6:25: error: [ARGUMENT_TYPE_MISMATCH] Expression '"11"' of type 'String' does not conform to value parameter 'years' of type 'Int'.
```

For example, this program does not compile:

```kotlin
fun celebrate(name: String, years: Int) {
    println("$name is $years years old!")
}

fun main() {
    celebrate("Kotlin", "11") // ARGUMENT_TYPE_MISMATCH
}
```

The `years` parameter has the type `Int`, but the call passes the string `"11"`.

## How to fix it

Make the argument and the parameter agree. In this example, pass the age as a number:

```kotlin
fun celebrate(name: String, years: Int) {
    println("$name is $years years old!")
}

fun main() {
    celebrate("Kotlin", 11)
    // Kotlin is 11 years old!
}
```
{kotlin-runnable="true"}

If every caller passes the same different type, change the parameter type instead. Otherwise, the right fix depends on why the types disagree:

### The value can be null

The argument can be null, while the parameter accepts only a non-null type:

```kotlin
fun greet(name: String) {
    println("Hello, $name!")
}

fun main() {
    val nickname: String? = null
    greet(nickname) // ARGUMENT_TYPE_MISMATCH: String? where String is expected
}
```

The compiler reports that `String?` doesn't conform to `String`. Pass a non-null value, for example `nickname ?: "guest"`, or make the parameter nullable. Values that come from Java have platform types, such as `String!`, and can turn out to be null. For more information, see [Calling Java from Kotlin](java-interop.md) and [Null safety](null-safety.md).

### The value needs a conversion

When the value arrives in a different format — for example, as a string from user input or a configuration file — convert it at the call site:

```kotlin
fun celebrate(name: String, years: Int) {
    println("$name is $years years old!")
}

fun main() {
    val years = "11"
    celebrate("Kotlin", years.toInt())
    // Kotlin is 11 years old!
}
```
{kotlin-runnable="true"}

Numbers don't widen automatically: Java silently converts `int` to `long`, Kotlin doesn't. Convert explicitly, for example `seconds.toLong()`.

### Generic collections are invariant

A `MutableList<String>` is not a `MutableList<Any>`: Kotlin generics don't convert between different type arguments, even when one element type is a subtype of the other.

```kotlin
fun printAll(items: MutableList<Any>) {
    println(items.joinToString())
}

fun main() {
    val names = mutableListOf("Ada", "Grace")
    printAll(names) // ARGUMENT_TYPE_MISMATCH: MutableList<String> is not MutableList<Any>
}
```

If the function only reads the collection, accept the covariant read-only interface instead: a parameter of type `List<Any>` accepts a `MutableList<String>` argument. For more information, see [Generics: in, out, where](generics.md).

### A lambda has a different signature

A lambda whose parameters don't match the expected function type produces the same error:

```kotlin
fun runTwice(action: () -> Unit) {
    action()
    action()
}

fun main() {
    runTwice { x: Int -> println(x) } // ARGUMENT_TYPE_MISMATCH: (Int) -> Unit where () -> Unit is expected
}
```

Match the lambda signature to the expected function type, in this case `{ println("done") }`.

> You can't hide this error with `@Suppress`: `ARGUMENT_TYPE_MISMATCH` is a compilation error, and Kotlin doesn't allow suppressing it. Fix the call instead — hiding the message doesn't make the code compile.
> {style="note"}

## Related diagnostics

- [RETURN_TYPE_MISMATCH](diagnostic-return-type-mismatch.md) — the same mismatch on the other side: what a function returns.
- `TYPE_MISMATCH` — the general form of a type mismatch.
- `TOO_MANY_ARGUMENTS` — the call passes more arguments than the function declares.
- `NAMED_PARAMETER_NOT_FOUND` — the call names a parameter that doesn't exist.
- `NONE_APPLICABLE` — no overload matches the call.

## Read more

- [Functions](functions.md) — parameters, arguments, and named arguments.
- [Null safety](null-safety.md) — nullable and non-null types.
- [Generics: in, out, where](generics.md) — variance: why `MutableList<String>` is not `MutableList<Any>`.
- [Calling Java from Kotlin](java-interop.md) — platform types.
