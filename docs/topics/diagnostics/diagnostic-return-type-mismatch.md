[//]: # (title: The function returns the wrong type)
<web-summary>RETURN_TYPE_MISMATCH means a Kotlin function returns a value of the wrong type. Learn why the return type mismatches and how to fix it with short examples.</web-summary>

The `RETURN_TYPE_MISMATCH` error means that a function returns a value of one type, while its declaration promises a different type. It is one of the most common Kotlin compiler errors, and the fix is usually a one-line change.

The compiler reports the error like this:

```text
Main.kt:2:12: error: [RETURN_TYPE_MISMATCH] Return type mismatch in function 'greeting': expected 'String', actual 'Int'.
```

This is the program that produces it:

```kotlin
fun greeting(): String {
    return 42 // RETURN_TYPE_MISMATCH
}
```

The function declares `String` as its return type, but the expression after `return` has the type `Int`.

## How to fix it

Make the returned expression and the declared type agree. In this example, the function returns a text greeting:

```kotlin
fun greeting(): String {
    return "Hello!"
}

fun main() {
    println(greeting())
    // Hello!
}
```
{kotlin-runnable="true"}

If this fix doesn't fit your code, the right fix depends on why the types disagree.

### The value can be null

The value you return can be null, while the function promises a non-null type:

```kotlin
data class User(val name: String?)

fun displayName(user: User): String {
    return user.name // RETURN_TYPE_MISMATCH: 'name' is String?, not String
}
```

The compiler reports `expected 'String', actual 'String?'`. Return a non-null value, for example `user.name ?: "unknown"`, or declare the function as returning `String?`. For more information about the difference, see [Null safety](null-safety.md).

### The declared type is wrong

The returned expression is correct and the declaration is wrong. If the function computes a number, declare the number type:

```kotlin
fun answer(): Int {
    return 42
}
```

### The branches return different types

When the branches of an `if` or `when` expression produce different types, their common type may not match the declared return type. Make every branch produce the declared type:

```kotlin
fun statusCode(ok: Boolean): Int {
    return if (ok) 200 else 404
}
```

### A generic type parameter doesn't fit

The function promises to work with any type `T`, but the returned expression only fits one concrete type:

```kotlin
fun <T> firstOrDefault(values: List<T>, default: T): T {
    if (values.isEmpty()) {
        return "" // RETURN_TYPE_MISMATCH: "" is a String, but T can be any type
    }
    return values.first()
}
```

The compiler reports `expected 'T (of fun <T> firstOrDefault)', actual 'String'`. Return a value that exists for every `T`, in this case the `default` parameter. For more information about type parameters, see [Generics: in, out, where](generics.md).

> Getters and setters are functions too. The same error inside a property accessor says `in the getter of property '…'` instead of `in function '…'`.
> {style="note"}

> You can't hide this error with `@Suppress`: `RETURN_TYPE_MISMATCH` is a compilation error, and Kotlin doesn't allow suppressing it. Fix the type mismatch instead — hiding the message doesn't make the code compile.

## Related diagnostics

- [ARGUMENT_TYPE_MISMATCH](diagnostic-argument-type-mismatch.md) — the same mismatch, but in a call argument.
- `TYPE_MISMATCH` — the general form of a type mismatch.
- `INITIALIZER_TYPE_MISMATCH` — a property initializer doesn't match the property type.
- `CONDITION_TYPE_MISMATCH` — an `if` or `while` condition is not a `Boolean`.
- `RETURN_TYPE_MISMATCH_ON_OVERRIDE` — an override returns a type incompatible with the overridden function.

## Read more

- [Functions](functions.md) — how return types work in Kotlin.
- [Null safety](null-safety.md) — nullable and non-null types.
- [Generics: in, out, where](generics.md) — generic type parameters.
