[//]: # (title: RETURN_TYPE_MISMATCH: the function returns the wrong type)
<web-summary>RETURN_TYPE_MISMATCH means a Kotlin function returns a value of the wrong type. Learn why the return type mismatches and how to fix it with short examples.</web-summary>

The `RETURN_TYPE_MISMATCH` error means that a function returns a value of one type, while its declaration promises a different type. It is one of the most common Kotlin compiler errors, and in most cases the fix is a one-line change.

This page shows the fix first, then explains what is going on.

## What the compiler says

```text
Main.kt:2:12: error: [RETURN_TYPE_MISMATCH] Return type mismatch in function 'greeting': expected 'String', actual 'Int'.
```

The message names the function (`greeting()`), the type it promised to return (`String`), and the type it actually returned (`Int`).

## The problem

This program does not compile:

```kotlin
fun greeting(): String {
    return 42 // RETURN_TYPE_MISMATCH
}
```

The function declares `String` as its return type, but the expression after `return` has the type `Int`.

## The fix

Make the returned expression match the declared return type. In this example, the function returns a text greeting:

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

## Other ways to fix it

### Change the declared return type

Choose this when the returned expression is correct and the declaration is wrong. If the function computes a number, declare the number type:

```kotlin
fun answer(): Int {
    return 42
}
```

### Return the same type from all branches

Choose this when the branches of an `if` or `when` expression produce different types. Make every branch produce the declared type:

```kotlin
fun statusCode(ok: Boolean): Int {
    return if (ok) 200 else 404
}
```

## Where you'll usually see it

### A nullable value returned from a non-null function

```kotlin
data class User(val name: String?)

fun displayName(user: User): String {
    return user.name // RETURN_TYPE_MISMATCH: 'name' is String?, not String
}
```

The compiler reports `expected 'String', actual 'String?'`. Return a non-null value, for example `user.name ?: "unknown"`, or declare the function as returning `String?`. For more information about the difference, see [Null safety](null-safety.md).

### A generic function returning a concrete type

```kotlin
fun <T> firstOrDefault(values: List<T>, default: T): T {
    if (values.isEmpty()) {
        return "" // RETURN_TYPE_MISMATCH: "" is a String, but T can be any type
    }
    return values.first()
}
```

The compiler reports `expected 'T (of fun <T> firstOrDefault)', actual 'String'`. The function promises to work with any type `T`, but the empty string only fits when `T` is `String`. Return a value that exists for every `T`, in this case the `default` parameter. For more information about type parameters, see [Generics: in, out, where](generics.md).

### Property accessors

Getters and setters are functions too. A mismatch inside an accessor is reported for the accessor, for example:

```kotlin
val count: Int
    get() = "42" // RETURN_TYPE_MISMATCH in the getter of property 'count'
```

## Can you suppress it?

No. `RETURN_TYPE_MISMATCH` is a compilation error, and Kotlin doesn't allow suppressing it with `@Suppress`. Fix the type mismatch instead — hiding the message doesn't make the code compile.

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
