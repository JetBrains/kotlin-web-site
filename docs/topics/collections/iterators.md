[//]: # (title: Iterate collections)
<web-summary>Learn how to iterate Kotlin collections with iterators, for loops, and forEach(), use list iterators, implement Iterable, and generate values with the iterator builder.</web-summary>

To iterate a collection means to visit its elements one by one. For example, you can print each value or add all the values up.
Kotlin provides the following ways to iterate over a collection:

* [`for` loop](#use-a-for-loop-and-foreach): use it to run a block of code for each element.
* [`forEach()`](#use-a-for-loop-and-foreach): use it to pass an action to run for each element.
* [`iterator()`](#use-iterators): use it to obtain an iterator and control when to move to the next element.

You can also iterate lists in both directions with [list iterators](#list-iterators), make your own types iterable
with [custom iterators](#implement-iterable), and [generate values](#generate-values) on demand.

> To learn about mutable iterators, see [](collection-write.md#change-collections-while-iterating).
> 
{style="tip"}

## Use a `for` loop and `forEach()`

You can also go through an `Iterable` collection with a [`for` loop](control-flow.md#for-loops), obtaining the iterator implicitly.

The following `for` loop prints the same list as the [example in Use iterators](#use-iterators). The loop calls `iterator()` to get an iterator,
then uses `hasNext()` and `next()` to get each element before running the loop body:

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four")
    for (item in numbers) {
        println(item)
        // one
        // two
        // three
        // four
    }
//sampleEnd
}
```
{kotlin-runnable="true"}

> A `for` loop also allows you to iterate over the elements of a [map](collection-types.md#map). You can destructure each entry into a key and
> a value in the loop. To visit only keys or only values, iterate over `map.keys` or `map.values`.
>
{style="tip"} 

To iterate a collection automatically and run code for each element, use the [`forEach()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/for-each.html) function. It calls
the action you pass once for each element:

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four")

    // Lambda with an implicit parameter
    numbers.forEach { println(it) }
    // one
    // two
    // three
    // four

    // Lambda with a named parameter
    numbers.forEach { number -> println(number) }
    // one
    // two
    // three
    // four

    // Anonymous function
    numbers.forEach(fun(number: String) {
        println(number)
        // one
        // two
        // three
        // four
    })
//sampleEnd
}
```
{kotlin-runnable="true"}

## Use iterators

Iterators provide access to the elements sequentially without exposing the underlying structure of the collection.
An iterator keeps track of which element to return next, so you can go through a collection without knowing how it stores its elements.

Use an iterator directly when you need to decide when to take the next item. For example, with two iterators,
you can take one item from each of two collections before moving on to the next pair.

The example below prints each element in a list. It calls `numbers.iterator()` to get an iterator and then repeats the
following steps:

1. Call [`hasNext()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-iterator/has-next.html) to check if there is another item. The check leaves the iterator in place.
2. If there is another item, call [`next()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-iterator/next.html) to get it and move the iterator to the next element. The first call returns `one`, the second
   returns `two`, and so on.

After `next()` returns `four`, `hasNext()` returns `false` and the loop ends. If you call `next()` when there are no
items left, `next()` throws `NoSuchElementException`. To iterate through the collection again, create a new iterator.

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four")
    val numbersIterator = numbers.iterator()
    while (numbersIterator.hasNext()) {
        println(numbersIterator.next())
        // one
        // two
        // three
        // four
    }
//sampleEnd
}
```
{kotlin-runnable="true"}

`Set` and `List` implement [`Iterable<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-iterable/) through `Collection<T>`. If you call `iterator()` on an
`Iterable<T>`, it returns `Iterator<T>`. For example, `listOf("one", "two").iterator()` and `setOf("one", "two").iterator()`
both return `Iterator<String>`.

### List iterators

For lists, Kotlin provides a special iterator implementation: [`ListIterator<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-list-iterator/index.html).
It allows you to iterate lists both forwards and backwards:

* To move forward, use the [`next()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-iterator/next.html) and [`hasNext()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-iterator/has-next.html) functions. If the element exists, the [`nextIndex()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-list-iterator/next-index.html)
  function returns its index.
* To move backward, use the [`previous()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-list-iterator/previous.html) and [`hasPrevious()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-list-iterator/has-previous.html) functions. If the element exists, the
  [`previousIndex()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-list-iterator/previous-index.html) function returns its index.

Since `ListIterator` iterates in both directions, you can use it even after it reaches the last element:

```kotlin
data class User(val name: String)

fun main() {
    val users = listOf(User("Jane Doe"), User("John Doe"))
    val userIterator = users.listIterator(users.size)

    while (userIterator.hasPrevious()) {
        val index = userIterator.previousIndex()
        val user = userIterator.previous()
        println("Index: $index, name: ${user.name}")
        // Index: 1, name: John Doe
        // Index: 0, name: Jane Doe
    }
}
```
{kotlin-runnable="true"}

## Implement iterable

You can implement `Iterable<T>` for callers to use a custom type in a `for` loop. You can implement the interface in a
class or an object. `T` depends on what the loop should receive. For example, `Countdown` implements `Iterable<Int>`,
so a loop over `Countdown(3)` receives the integers `3`, `2`, and `1`.

The following example uses a class, so callers can choose a starting value for each countdown:

```kotlin
class Countdown(private val start: Int) : Iterable<Int> {
    // Returns a new Iterator<T>
    override fun iterator(): Iterator<Int> = object : Iterator<Int> {
        // Each iterator initializes its own remaining value from start
        private var remaining = start

        override fun hasNext(): Boolean = remaining > 0

        override fun next(): Int {
            if (!hasNext()) {
                throw NoSuchElementException("Countdown is done")
            }
            val number = remaining
            remaining--
            return number
        }
    }
}

fun main() {
    val countdown = Countdown(3)
    for (number in countdown) {
        println(number)
        // 3
        // 2
        // 1
    }
}
```
{kotlin-runnable="true"}

> Use an object declaration if callers should use a single shared instance.
>
{style="tip"}

### Iterate primitive values

Since `Iterator<T>` is a generic interface, the `next()` function returns an object. Therefore, if your type holds values of
a primitive type, each call to `next()` on `Iterator<Int>` wraps the value into an object. This is called _boxing_.
On the JVM, boxing can allocate an extra object for every element, which can slow down iteration over large collections.

To avoid boxing, return one of the specialized primitive iterators from `iterator()` instead of `Iterator<T>`.
The standard library provides one for each primitive type:

* [`ByteIterator`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-byte-iterator/),
  [`ShortIterator`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-short-iterator/),
  [`IntIterator`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-int-iterator/),
  [`LongIterator`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-long-iterator/)
* [`FloatIterator`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-float-iterator/),
  [`DoubleIterator`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-double-iterator/)
* [`BooleanIterator`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-boolean-iterator/)
* [`CharIterator`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-char-iterator/)
* [Primitive-type arrays](arrays.md#primitive-type-arrays) already return specialized iterators from their `iterator()` functions.

Each of the specialized primitive iterators is an abstract class that implements `Iterator<T>` for its type and declares a function that returns
the primitive value directly, such as `nextInt()` or `nextByte()`. 

> The compiler avoids boxing only when it knows that `iterator()` returns a primitive iterator. If you iterate through a
> variable of type `Iterable<Int>` or use functions declared for `Iterable<T>`, the values are boxed.
>
{style="note"}

The following code rewrites the example from [](#implement-iterable) with `IntIterator`. A `for` loop over `Countdown`
now calls `nextInt()` and works with primitive values:

```kotlin
class Countdown(private val start: Int) : Iterable<Int> {
    // Declares IntIterator as the return type instead of Iterator<Int>
    override fun iterator(): IntIterator = object : IntIterator() {
        private var remaining = start

        override fun hasNext(): Boolean = remaining > 0

        // Returns a primitive Int without boxing
        override fun nextInt(): Int {
            if (!hasNext()) {
                throw NoSuchElementException("Countdown is done")
            }
            val number = remaining
            remaining--
            return number
        }
    }
}

fun main() {
    val countdown = Countdown(3)
    for (number in countdown) {
        println(number)
        // 3
        // 2
        // 1
    }
}
```
{kotlin-runnable="true"}

## Generate values

To produce values without building a list, use the [`iterator { ... }`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.sequences/iterator.html) builder.
Each call to [`yield()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.sequences/-sequence-scope/yield.html) supplies one value. The builder suspends until the iterator needs another value.

The following builder produces the same countdown as the custom iterator in [](#implement-iterable):

```kotlin
fun countdownIterator(start: Int): Iterator<Int> = iterator {
    for (number in start downTo 1) {
        yield(number)
    }
}

fun main() {
    val countdown = countdownIterator(3)

    while (countdown.hasNext()) {
        println(countdown.next())
        // 3
        // 2
        // 1
    }
}
```
{kotlin-runnable="true"}

For lazy operations, see [Sequences](sequences.md).
