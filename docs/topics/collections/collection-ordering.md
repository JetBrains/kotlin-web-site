[//]: # (title: Order collections)
<web-summary>Learn how to sort Kotlin collections in different orders, and how to check if a collection is sorted.</web-summary>

The order of elements is an important when you work with lists and sets. For example, two lists containing the same elements
aren't equal if their elements are ordered differently. Unlike lists and sets, maps don't support sorting operations directly.
Learn how to sort a map in [Sort](map-operations.md#sort).

Kotlin provides the following ways to order collection elements:

* Sort elements according to their [natural order](#natural-order).
* Sort elements according to [custom criteria](#custom-order).
* [Reverse the existing order of elements.](#reverse-order)
* Shuffle elements [randomly](#random-order).

> This page describes sorting functions that apply to [read-only](collections-overview.md#read-only-and-mutable-collections) collections.
> To learn about functions for sorting [mutable](collections-overview.md#read-only-and-mutable-collections) collections in place, see [Reorder elements](collection-write.md#reorder-elements).
> 
{style="note"}

## Natural order

A type has a _natural order_ if it implements the  [`Comparable`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-comparable/index.html) interface. The natural order determines how values
are compared when you don't specify a different ordering rule.

Most built-in types have natural order:

* Numeric types follow numerical order: `1` is greater than `0`, and `-3.4f` is greater than `-5f`.
* [`Char`](characters.md) and [`String`](strings.md) use the sequence of UTF-16 code units.

To sort collections of comparable elements, use the following functions:

* [`sorted()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted.html) sorts elements in ascending order.
* [`sortedDescending()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted-descending.html) sorts elements in descending order.

```kotlin
fun main() {
//sampleStart
    val numbers = listOf(2, 4, 1, 3)

    println("Sorted ascending: ${numbers.sorted()}")
    // Sorted ascending: [1, 2, 3, 4]
    println("Sorted descending: ${numbers.sortedDescending()}")
    // Sorted descending: [4, 3, 2, 1]
//sampleEnd
}
```
{kotlin-runnable="true"}

To define a natural order for a user-defined type, implement the `Comparable<T>` interface and override its [`compareTo()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-comparable/compare-to.html)
function. The result determines the order of the objects:

* Positive values place the receiver after the value.
* Negative values place the receiver before the value.
* Zero shows that both value don't precede the other according to the comparison. It doesn't necessarily mean that the two
  objects are equal according to `equals()`.

For example, consider a version number represented by its major and minor components. To compare versions, compare their
major components first. If they are equal, compare their minor components:

```kotlin
class Version(val major: Int, val minor: Int): Comparable<Version> {
    override fun compareTo(other: Version): Int = when {
        this.major != other.major -> this.major compareTo other.major
        this.minor != other.minor -> this.minor compareTo other.minor
        else -> 0
    }
}

fun main() {    
    println(Version(1, 2) > Version(1, 3))
    // false
    println(Version(2, 0) > Version(1, 5))
    // true
}
```
{kotlin-runnable="true"}

## Custom order

A _custom order_ lets you set the rules for sorting instances of any types.

### Sort by selected values

Use the [`sortedBy()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted-by.html) and [`sortedByDescending()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted-by-descending.html) functions to sort collections by a selected values.
They take a selector function that maps collection elements to `Comparable` values and sort the collection in natural
order of those values.

For example, you can sort strings by their length or by their last character:

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four")

    println(numbers.sortedBy { it.length })
    // [one, two, four, three]

    println(numbers.sortedByDescending { it.last() })
    // [four, two, one, three]
//sampleEnd
}
```
{kotlin-runnable="true"}

These sorting operations are stable. This means, when two elements compare as equal, their relative order from the
original iteration is preserved. If a selector returns nullable values, `null` precedes non-null values in
ascending order and follows them in descending order.

### Sort with comparators

To have more control over how elements comparison, use a [`Comparator`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-comparator/index.html). It allows you to define an external ordering
rule for values. You can also create different comparators for the same type.

`Comparator` contains the `compare()` function that takes two instances and returns the integer result of the comparison
between them. As with `compareTo()`, the sign of the result determines the relative order.

To sort a collection with a comparator, call the [`sortedWith()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted-with.html) extension function passing in your `Comparator`.
For example, the following comparator orders strings by their length:

```kotlin
fun main() {
//sampleStart
    val words = listOf("taco", "cheese", "pizza")

    val lengthComparator = Comparator<String> { first, second ->
        first.length.compareTo(second.length)
    }

    println(words.sortedWith(lengthComparator))
    // [taco, pizza, cheese]
//sampleEnd
}
```
{kotlin-runnable="true"}

A shorter way to define a `Comparator` is the [`compareBy()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.comparisons/compare-by.html) function from the Kotlin standard library. It takes a lambda
function that produces a `Comparable` value from an instance and defines the custom order as the natural order of the produced values.

The `compareBy()` function changes the length comparator from the example the following way:

```kotlin
fun main() {
//sampleStart    
   val words = listOf("taco", "cheese", "pizza")
   val lengthComparator = compareBy<String> { it.length }

   println(words.sortedWith(lengthComparator))
   // [taco, pizza, cheese]
//sampleEnd
}
```
{kotlin-runnable="true"}

### Sort by multiple criteria

You can also define an order based on multiple criteria. It helps when a single sorting criterion produces equal results
for multiple elements.

For example, to sort strings by their length first and by their natural order second, compare the lengths and compare the
strings themselves only when the lengths are equal:

```kotlin
fun main() {
//sampleStart
    val words = listOf("taco", "cat", "goat", "cheese", "pizza")
    val sorted = words.sortedWith { first, second ->
        when (val byLength = first.length.compareTo(second.length)) {
            0 -> first.compareTo(second)
            else -> byLength
        }
    }

    println(sorted)
    // [cat, goat, taco, pizza, cheese]
//sampleEnd
}
```
{kotlin-runnable="true"}

To express the same rule more concisely, use the [`thenBy()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.comparisons/then-by.html) function. The comparator evaluates criteria in the order
in which you specify them. It uses the next criterion only if the previous one compares the two elements as equal:

```kotlin
fun main() {
//sampleStart
    val words = listOf("taco", "cat", "goat", "cheese", "pizza")

    val sorted = words.sortedWith(
        compareBy<String> { it.length }
            .thenBy { it }
    )

    println(sorted)
    // [cat, goat, taco, pizza, cheese]
//sampleEnd
}
```
{kotlin-runnable="true"}

## Reverse order

To reverse a collection means to arrange its elements in the opposite of their existing iteration order.
For that, Kotlin provides the [`reversed()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/reversed.html) and [`asReversed()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/as-reversed.html) functions.

The [`reversed()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/reversed.html) function returns a list with the original elements in reverse order. If you change the original
collection later, it doesn't affect the previously obtained results:

```kotlin
fun main() {
//sampleStart
    val numbers = mutableListOf("one", "two", "three")
    println(numbers.reversed())
    // [three, two, one]

    numbers.add("four")
    println(numbers.reversed())
    // [four, three, two, one]
//sampleEnd
}
```
{kotlin-runnable="true"}

The [`asReversed()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/as-reversed.html) function returns a view of list in reversed order. It doesn't create a new collection.
If you change the original list, it affects the reversed view:

```kotlin
fun main() {
//sampleStart
    val numbers = mutableListOf("one", "two", "three")
    val reversed = numbers.asReversed()

    println(reversed)
    // [three, two, one]

    numbers.add("four")
    println(reversed)
    // [four, three, two, one]
//sampleEnd
}
```
{kotlin-runnable="true"}

> If you aren't sure about mutability or source of your collection, prefer using `reversed()` instead of `asReversed()`.
> 
{style="tip"}

## Random order

To sort collection elements in a random order, use the [`shuffled()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/shuffled.html) function. It returns a new list containing the
original elements in a random order and doesn't modify the source collection.
```kotlin
fun main() {
//sampleStart
     val numbers = listOf("one", "two", "three", "four")
     println(numbers.shuffled())
//sampleEnd
}
```
{kotlin-runnable="true"}

You can also call the `shuffled()` function with a [`Random`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.random/-random/index.html) object to control the source of randomness:
```kotlin
fun main() {
//sampleStart
     val numbers = listOf("one", "two", "three", "four")
     println(numbers.shuffled(Random(42)))
//sampleEnd
}
```
{kotlin-runnable="true"}

## Check sorted order

Use the following extension functions to check whether elements already follow a specified order:

* [`.isSorted()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted.html)
* [`.isSortedDescending()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted-descending.html)
* [`.isSortedWith(comparator)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted-with.html)
* [`.isSortedBy(selector)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted-by.html)
* [`.isSortedByDescending(selector)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted-by-descending.html)

These functions examine elements in their iteration order and return `true` if every adjacent pair follows the specified
ordering rule. The check stops and returns `false` when it encounters a pair in the wrong order:

```kotlin
data class User(val name: String, val age: Int)

fun main() {
//sampleStart
    val numbers = listOf(1, 2, 3, 4)
    println(numbers.isSorted())
    // true

    val users = listOf(
        User("Alice", 24),
        User("Bob", 31),
        User("Charlie", 29),
    )
    println(users.isSortedBy(User::age))
    // false

    val descending = listOf(4, 3, 2, 1)
    println(descending.isSortedDescending())
    // true
   
//sampleEnd
}
```
{kotlin-runnable="true"}

When checking the sorted order, consider the following behavior:

* The result depends on the iteration order. To get the same result across calls, use these functions only on collections
  with a guaranteed iteration order, such as `List`. The result isn't guaranteed to remain consistent across iterations for collections
  without a guaranteed iteration order, such as `HashSet`, or sequences that don't produce elements in a consistent order.
* For `Double` and `Float` values, `NaN` is greater than any other value, and `-0.0` is less than `0.0`.
* For nullable selectors,  the `.isSortedBy()` and `.isSortedByDescending()` functions treat `null` as ordered before
  the non-null values.
* For sequences, the operation is terminal. It consumes the sequence to produce a `Boolean` value instead of returning
  another sequence.

> These sorted-order functions are also available for arrays, primitive arrays, and unsigned arrays.
> Unsigned arrays and operations on them are [Experimental](components-stability.md#stability-levels-explained) and require opt-in with the `@ExperimentalUnsignedTypes` annotation.
> 
{style="tip"}