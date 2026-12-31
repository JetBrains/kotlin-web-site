[//]: # (title: Retrieve single elements)
<web-summary>Learn how to retrieve single elements from Kotlin lists and sets, and how to check if elements exist.</web-summary>

Kotlin collections provide a set of functions to retrieve single elements from lists and sets.

Since a list is an ordered collection, you can refer to every element by its position. In addition to functions
described on this page, lists offer [List-specific operations](list-operations.md) to retrieve and search for elements by indices.

You can traverse a set in iteration order, which depends on the implementation. For example, a `LinkedHashSet` uses
insertion order, and a `SortedSet` uses natural order. When you retrieve an element by position from a set, rely on a
specific result only if the set guarantees the iteration order you need.

## Retrieve by position

To retrieve an element by position in a list, use the indexed access operator `list[index]`, which calls [`get(index)`](list-operations.md#retrieve-elements-by-index).
The `Set` interface doesn't have `get(index)`, so you can't use brackets with sets.
Kotlin also provides the [`elementAt()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/element-at.html) function, which is an extension on `Iterable`:

* On a list, it calls `get(index)` and returns the same element as `list[index]`. Use `elementAt()` when the declared
  type only exposes iteration, such as an `Iterable` that holds a list.
* On a set, `elementAt()` counts elements in iteration order until it reaches the requested position. If the set has no
  specified iteration order, the result depends on the current traversal order and isn't predictable.

Call the `elementAt()` function with an index as an argument. The first index is `0` and the last is `(size - 1)`:

```kotlin
fun main() {
//sampleStart
    val numbers = setOf("one", "two", "three", "four", "five")
    println(numbers.elementAt(3))
    // four

    val iterable: Iterable<String> = numbers
    println(iterable.elementAt(1))
    // two
//sampleEnd
}
```
{kotlin-runnable="true"}

If you try to retrieve an element at a position that doesn't exist, the function throws `IndexOutOfBoundsException`.
To avoid it, use the following variations of `elementAt()`:

* The [`elementAtOrNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/element-at-or-null.html) function returns `null`.
* The [`elementAtOrElse()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/element-at-or-else.html) function passes the requested index to the lambda and returns the fallback value. To keep
  the collection's element type as the result type, return a fallback of that type.

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four", "five")

    println(numbers.elementAtOrNull(5))
    // null
    println(numbers.elementAtOrElse(5) { index -> "No number at index $index" })
    // No number at index 5
//sampleEnd
}
```
{kotlin-runnable="true"}

> Lists also provide the `getOrNull()` and `getOrElse()` functions. Learn more about them in
> [List-specific operations](list-operations.md#retrieve-elements-by-index).
>
{style="tip"}

To get the first or last element, call the [`first()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/first.html) or [`last()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/last.html) function with no arguments:

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four", "five")

    println(numbers.first())
    // one
    println(numbers.last())
    // five
//sampleEnd
}
```
{kotlin-runnable="true"}

If the collection is empty, the functions throw `NoSuchElementException`. To avoid it, use the [`firstOrNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/first-or-null.html) or
[`lastOrNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/last-or-null.html) functions.

## Retrieve by condition

Use the [`first()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/first.html) and [`last()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/last.html) functions to search a collection for elements that match a given predicate.
The functions return the first or last element on which the predicate yields `true`:

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four", "five", "six")

    println(numbers.first { it.length > 3 })
    // three
    println(numbers.last { it.startsWith("f") })
    // five
//sampleEnd
}
```
{kotlin-runnable="true"}

If no elements match the predicate, both functions throw `NoSuchElementException`. To get a `null` instead, use the
[`firstOrNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/first-or-null.html) and [`lastOrNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/last-or-null.html) functions or their aliases ([`find()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/find.html) and [`findLast()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/find-last.html)):

```kotlin
fun main() {
//sampleStart
    val numbersString = listOf("one", "two", "three", "four", "five", "six")
    println(numbersString.firstOrNull { it.length > 6 })
    // null

    val numbersInt = listOf(1, 2, 3, 4)
    println(numbersInt.find { it % 2 == 0 })
    // 2
    println(numbersInt.findLast { it % 2 == 0 })
    // 4
//sampleEnd
}
```
{kotlin-runnable="true"}

## Retrieve with selector

To map the collection before retrieving the element, use the [`firstNotNullOf()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/first-not-null-of.html) function. It applies the selector
function to each element in iteration order, stops when the selector returns a non-null value, and returns that value:

```kotlin
fun main() {
//sampleStart
    val list = listOf<Any>(0, "true", false)

    // Converts each element to string
    // Returns the first string that has at least four characters
    val longEnough = list.firstNotNullOf { item ->
        item.toString().takeIf { it.length >= 4 }
    }

    println(longEnough)
    // true
//sampleEnd
}
```
{kotlin-runnable="true"}

If the selector returns `null` for every element, the `firstNotNullOf()` function throws `NoSuchElementException`.
To return `null`, use the [`firstNotNullOfOrNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/first-not-null-of-or-null.html) counterpart.

## Retrieve random elements

To retrieve an arbitrary element of a collection, call the [`random()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/random.html) function.
You can call it without arguments to use `Random.Default` or pass a [`Random`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.random/-random/) object as a source of the randomness:

```kotlin
fun main() {
//sampleStart
    val numbers = listOf(1, 2, 3, 4)
    println(numbers.random())
//sampleEnd
}
```
{kotlin-runnable="true"}

On empty collections, `random()` throws `NoSuchElementException`. To receive `null` instead, use the [`randomOrNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/random-or-null.html)
function.

## Check element existence

To check the presence of an element in a collection, use the [`contains()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/contains.html) function or the `in` operator.
They return `true` if there is a collection element that `equals()` the function argument.

To check the presence of multiple elements at once, call [`containsAll()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/contains-all.html)
with a collection of these elements as an argument:

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four", "five", "six")
    println(numbers.contains("four"))
    // true
    println("zero" in numbers)
    // false

    println(numbers.containsAll(listOf("four", "two")))
    // true
    println(numbers.containsAll(listOf("one", "zero")))
    // false
//sampleEnd
}
```
{kotlin-runnable="true"}

Additionally, you can call the [`isEmpty()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-empty.html) or [`isNotEmpty()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-not-empty.html) function to check if the collection is empty:

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four", "five", "six")
    println(numbers.isEmpty())
    // false
    println(numbers.isNotEmpty())
    // true

    val empty = emptyList<String>()
    println(empty.isEmpty())
    // true
    println(empty.isNotEmpty())
    // false
//sampleEnd
}
```
{kotlin-runnable="true"}