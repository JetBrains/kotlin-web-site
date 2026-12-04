[//]: # (title: Iterate collections)

To iterate a collection means to visit its elements one-by-one. For example, you can print each value add all the values up.
Kotlin provides the following ways to iterate over a collection:

* `iterator()`: use it to obtain an iterator and control when to move to the next element.
* `for` loop: use it to run a block of code for each element.
* `forEach()`: use it to pass an action to run for each element.

## Use iterators

Iterators provide access to the elements sequentially without exposing the underlying structure of the collection.
It tracks of which element to return next, so you can go through a collection without knowing how it stores its elements.

Use an iterator directly when you need to decide when to take the next item. For example, with two iterators,
you can take one item from each of two collections before moving on to the next pair.

The example below prints each element in a list. It calls `numbers.iterator()` to get an iterator and then repeats the
following steps:

1. Call [`hasNext()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-iterator/has-next.html) to check if there is another item. The check leaves the iterator in place.
2. If there is another item, call [`next()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-iterator/next.html) to get it and move the iterator to the next element. The first call returns `one`, the second
   returns `two`, and so on.
   
After `next()` returns `four`, `hasNext()` returns `false` and the loop ends. If you call `next()` when there are no
items left, the compiler throws `NoSuchElementException`. To iterate through the collection again, create a new iterator.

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

`Set` and `List` implement [`Iterable<T>`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-iterable/index.html) through `Collection<T>`. If you call `iterator()` on an
`Iterable<T>`, the compiler returns `Iterator<T>`. For example, `listOf("one", "two").iterator()` and `setOf("one", "two").iterator()`
both return `Iterator<String>`.

## Use a `for` loop and `forEach()`

You can also go through an `Iterable` collection with a [`for` loop](control-flow.md#for-loops), obtaining the iterator implicitly.

The following `for` loop prints the same list as the [example in Use iterators](#use-iterators). It calls `iterator()` to get an iterator,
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

To automatically iterate a collection and execute a code for each element, use the  [`forEach()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/for-each.html) function. It calls
the action you pass once for each element:

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four")

    // Lambda with an implicit parameter
    numbers.forEach { println(it) }

    // Lambda with a named parameter
    numbers.forEach { number -> println(number) }

    // Anonymous function
    numbers.forEach(fun(number: String) {
        println(number)
    })
//sampleEnd
}
```

## List iterators

For lists, Kotlin provides a special iterator implementation: [`ListIterator<T>`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-list-iterator/index.html).
It allows you to iterate lists both forwards and backwards:

* To move forward, use the [`next()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-iterator/next.html) and [`hasNext()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-iterator/has-next.html) functions. If the element exists, the [`nextIndex()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-list-iterator/next-index.html)
  function returns its index.
* To move backward, use the [`previous()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-list-iterator/previous.html) and [`hasPrevious()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-list-iterator/has-previous.html) functions. If the element exists, the
  [`previousIndex()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-list-iterator/previous-index.html) function returns its index.

Since `ListIterator` iterates in both directions, you can use it even after it reaches the last element:

```kotlin
//sampleStart
data class User(val name: String)

fun main() {
    val users = listOf(User("Jane Doe"), User("John Doe"))
    val userIterator = users.listIterator(users.size)

    while (userIterator.hasPrevious()) {
        val index = userIterator.previousIndex()
        val user = userIterator.previous()
        println("Index: $index, name: ${user.name}")
        }
        // Index: 1, name: John Doe
        // Index: 0, name: Jane Doe
    }
//sampleEnd
```
{kotlin-runnable="true"}

> To add, remove, or replace elements while iterating a mutable collection, use mutable iterators.
> For more information, see [](collection-write.md#change-collections-while-iterating).
>
{style="tip"}