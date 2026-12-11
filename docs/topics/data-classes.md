[//]: # (title: Data classes)

<web-summary>Learn how to use data classes in Kotlin, which members the compiler generates, and when to choose named data classes over Pair and Triple.</web-summary>

A _data class_ is a class designed to make it easier to work with the data it holds. This follows the
_data-oriented programming_ approach. Simple data structures hold information as plain values, and separate functions
operate on that data. Use data classes for values you store or pass between different parts of your program, for example:

* A user profile or another entity that comes from a database or a server response.
* A point, a size, or a color in a user interface.
* The description of a command or event in your system.
* A result with more than one value, like the quotient and remainder of a division.

The difference between data classes and regular classes is that an instance of a data class is determined by the _data_
it holds, instead of the identity of the instance. This is visible in the [generated functions](#generated-functions)
that data classes have. Printing an instance of a data class shows all the primary properties, and equality ensures that
two instances holding the same data are considered equal for all purposes.

Like instances of regular classes, data class instances are objects. A variable of a data class type holds a reference
to an instance. Kotlin gives no guarantees about stack or heap allocation, and a data class is neither a struct nor a
value type. If you need a type that wraps a single value, which the compiler can represent without creating an object,
use an [inline value class](inline-classes.md) instead.

## Declare a data class

To declare a data class, add the `data` keyword before `class` and declare the data that the class holds
as primary constructor parameters:

```kotlin
data class User(val name: String, val age: Int)
```

To keep the generated functions consistent and meaningful, a data class has to fulfill the following requirements:

* The primary constructor must have at least one parameter.
* All primary constructor parameters must be marked as `val` or `var`.
* A data class is always `final`, so it [can't be inherited from](#inheritance).
* You can't provide custom implementations of the `componentN()` and `copy()` functions. But you can still write your own
  `equals()`, `hashCode()`, and `toString()` functions, which replace the [generated ones](#generated-functions).

You can create instances of a data class the same way as instances of any other [class](classes.md): pass the arguments
in the order of the constructor parameters, or pass them by name in any order, for example, `User(age = 35, name = "Jane")`.

Like regular classes, data classes can have constructor parameters with default values, so you can omit the corresponding
arguments at the call site.
You can also add secondary constructors that build the data from other input and delegate to the primary constructor:

```kotlin
data class Point(val x: Int = 0, val y: Int = 0) {
    // Creates a point from a pair of values
    constructor(pair: Pair<Int, Int>) : this(pair.first, pair.second)
}

fun main() {
    println(Point())
    // Point(x=0, y=0)
    println(Point(y = 5))
    // Point(x=0, y=5)
}
```
{kotlin-runnable="true"}

> On the JVM, if the generated class needs to have a constructor without parameters, you must specify the default values
> for the properties. For more information, see [Constructors and initializer blocks](classes.md#constructors-and-initializer-blocks):
>
> ```kotlin
> data class User(val name: String = "", val age: Int = 0)
> ```
>
{style="note"}

Just like in regular classes, you can add other class members, such as functions or computed properties, and validate
data in the `init` block:

```kotlin
data class User(val name: String, val age: Int) {
    init {
        require(age >= 0) { "Age must not be negative" }
    }

    val isAdult: Boolean
        get() = age >= 18

    fun greet() = "Hello, $name!"
}
```

The [generated functions](#generated-functions) only use the [properties](#properties) declared in the primary constructor.

You can also declare [extension functions](extensions.md#extension-functions) for a data class in another file,
for example, `fun User.canVote(): Boolean = age >= 18`.

## Generated functions

The following table lists all the members that the compiler automatically generates for a data class:

| Member                                                                                   | Description                                                                                                                                      |
|------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------|
| [`equals()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-any/equals.html)      | Returns `true` if the other instance is of the same type and all the properties of the primary constructor are equal. The `==` operator is based on this function. |
| [`hashCode()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-any/hash-code.html) | Returns a hash code computed from the properties of the primary constructor, so that instances work as elements of a set and as keys in a map.   |
| [`toString()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-any/to-string.html) | Returns a string with the class name and the properties of the primary constructor, such as `User(name=John, age=42)`.                           |
| [`copy()`](#copying)                                                                     | Returns a new instance with the same properties, except for those that you pass as arguments.                                                 |
| [`componentN()`](destructuring-declarations.md)                                          | Returns the value of the property at the given position, which makes position-based [destructuring declarations](#destructuring) possible.                |

Here's a short example of the generated functions in action:

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val u1 = User("John", 42)
    val u2 = u1.copy(age = 43)

    // Prints the instance with the toString() function
    println(u1)
    // User(name=John, age=42)

    // Compares instances using equals() and destructures the copy with componentN() functions
    println(u1 == User("John", 42))
    // true
    [val name, val age] = u2
    println("$name is $age")
    // John is 43
}
```
{kotlin-runnable="true"}

> The generated `equals()`, `hashCode()`, and `toString()` functions process the properties of the primary constructor
> recursively. If instances refer to each other, these functions can recurse indefinitely
> and fail with a `StackOverflowError`.
>
> For cyclic data structures such as graphs, doubly linked lists, or trees with parent links,
> keep the links outside the data (for example, using identifiers) or use a regular class with custom implementations that
> avoid infinite recursion.
>
{style="warning"}

### Properties

The compiler uses only the properties defined inside the primary constructor for the automatically generated
functions. To exclude a property from the generated implementations, declare it inside the class body:

```kotlin
data class Person(val name: String) {
    var age: Int = 0
}
```

In the example below, the compiler uses only the `name` property to generate the `toString()`, `equals()`, `hashCode()`,
and `copy()` implementations. It also generates only one component function, `component1()`.
The `age` property is declared inside the class body and is excluded.
Therefore, two `Person` objects with the same `name` but different `age` values are considered equal since `equals()`
only evaluates properties from the primary constructor:

```kotlin
data class Person(val name: String) {
    var age: Int = 0
}

fun main() {
    val person1 = Person("John")
    val person2 = Person("John")
    person1.age = 10
    person2.age = 20

    println("person1 == person2: ${person1 == person2}")
    // person1 == person2: true

    println("person1 with age ${person1.age}: ${person1}")
    // person1 with age 10: Person(name=John)

    println("person2 with age ${person2.age}: ${person2}")
    // person2 with age 20: Person(name=John)
}
```
{kotlin-runnable="true"}

> Prefer `val` over `var` for the properties in the primary constructor of a data class.
> Instances that never change are easier to manage, and their `hashCode()` stays stable while they are
> used in a set or as keys in a map. To change a value, create a new instance with the [`copy()` function](#copying).
>
{style="tip"}

#### Private properties

A primary constructor property can be `private`. The compiler still uses it in the generated functions:
`toString()` prints it, `equals()` and `hashCode()` take it into account, and `copy()` accepts it as a named argument.
Only the corresponding `componentN()` function becomes private:

```kotlin
data class Secret(val id: Int, private val token: String)

fun main() {
    val secret = Secret(1, "abc")

    // The private property is part of the generated toString()
    println(secret)
    // Secret(id=1, token=abc)

    // ... and of the generated equals() and hashCode()
    println(secret == Secret(1, "abc"))
    // true

    // copy() is public and takes the private property by name
    println(secret.copy(token = "xyz"))
    // Secret(id=1, token=xyz)
}
```
{kotlin-runnable="true"}

Because `component2()` is private as well, you can only destructure such an instance inside the class that declares it.

The generated `toString()` includes the values of private primary constructor properties as well.
If a property holds sensitive data, override the `toString()` function:

```kotlin
data class Credentials(val user: String, private val password: String) {
    override fun toString(): String = "Credentials(user=$user, password=***)"
}
```

#### Property accessors

[Property accessors](properties.md#custom-getters-and-setters) work the same way in data classes as in regular classes.
By default, a `val` property has a generated getter, and a `var` property has a generated getter and setter.
On the JVM, this means that `data class User(val name: String, var age: Int)` exposes its properties to Java
code through `getName()`, `getAge()`, and `setAge()`.

You can't write a custom accessor for a primary constructor property, because `get()` and `set()` are only allowed on
a property that's declared in the class body. For example, the following code doesn't compile:

```kotlin
data class Temperature(val celsius: Double) {
    // Error: expecting member declaration
    // get() = celsius
}
```

To compute a value from the properties, declare an additional property with a custom getter in the class body:

```kotlin
data class Temperature(val celsius: Double) {
    val fahrenheit: Double
        get() = celsius * 9 / 5 + 32
}

fun main() {
    val temperature = Temperature(100.0)

    println(temperature.fahrenheit)
    // 212.0

    // Prints only the primary constructor property
    println(temperature)
    // Temperature(celsius=100.0)
}
```
{kotlin-runnable="true"}

If the callers of your class need a transformed value instead of the stored one, keep the constructor property `private`
and expose a property with a custom getter. The generated functions still use the stored property:

```kotlin
data class Name(private val raw: String) {
    val value: String
        get() = raw.trim()
}

fun main() {
    val name = Name("  Jane  ")

    println(name.value)
    // Jane

    // Prints the stored value with toString()
    println(name)
    // Name(raw=  Jane  )
}
```
{kotlin-runnable="true"}

#### Collections and arrays

A data class property can have any type, including collections:

* `List`, `Set`, and `Map` of any element type, including other data classes.
* `Array` (though generated `equals()` and `hashCode()` compare arrays by reference).
* Nullable collection types, such as `List<String>?`, and empty or default collections, such as `emptyList()`.

You can work with a list stored in a property like any other list:

```kotlin
data class Article(val title: String, val tags: List<String>)

fun main() {
    val article = Article("Data classes", listOf("kotlin", "classes"))

    // Prints  the list content using toString()
    println(article)
    // Article(title=Data classes, tags=[kotlin, classes])

    println(article.tags.size)
    // 2
    println(article.tags.contains("kotlin"))
    // true
}
```
{kotlin-runnable="true"}

You can also give `Set` and `Map` properties default values so callers can omit the corresponding constructor arguments:

```kotlin
data class Config(
    val name: String,
    val features: Set<String> = emptySet(),
    val options: Map<String, String> = emptyMap()
)

fun main() {
    val config = Config("server", setOf("logging", "logging"), mapOf("port" to "8080"))

    // The set keeps only unique elements
    println(config.features)
    // [logging]
    println(config.options["port"])
    // 8080

    // The default values make both collections optional
    println(Config("client"))
    // Config(name=client, features=[], options={})
}
```
{kotlin-runnable="true"}

A data class can also contain a list of objects, which is a common way to describe nested data:

```kotlin
data class Track(val title: String, val seconds: Int)
data class Album(val name: String, val tracks: List<Track>)

fun main() {
    val album = Album(
        "Kotlin Hits",
        listOf(Track("Data classes", 210), Track("Sealed classes", 185))
    )

    // Reads a property of a nested instance
    println(album.tracks.first().title)
    // Data classes

    // Uses the list with the standard collection functions
    println(album.tracks.map { it.seconds }.sum())
    // 395

    // toString() prints the nested instances as well
    println(album)
    // Album(name=Kotlin Hits, tracks=[Track(title=Data classes, seconds=210), Track(title=Sealed classes, seconds=185)])
}
```
{kotlin-runnable="true"}

> Prefer read-only collection types, such as `List` and `Set`, over their mutable counterparts. A mutable collection
> can change after the instance is created, which changes its `hashCode()`. An instance and
> its [copies](#copying) share the same collection object.
>
{style="tip"}

The generated `equals()` and `hashCode()` functions use the values of the properties declared in the primary constructor.
`List`, `Set`, and `Map` compare their contents, so two instances that hold equal elements are equal. An `Array`, however,
is compared by reference, so two instances that hold different arrays with the same elements are **not** equal:

```kotlin
data class ListTags(val items: List<String>)
data class ArrayTags(val items: Array<String>)

fun main() {
    // The lists have equal content, so the instances are equal
    println(ListTags(listOf("kotlin", "classes")) == ListTags(listOf("kotlin", "classes")))
    // true

    // The arrays are different objects, so the instances are not equal
    println(ArrayTags(arrayOf("kotlin", "classes")) == ArrayTags(arrayOf("kotlin", "classes")))
    // false
}
```
{kotlin-runnable="true"}

For this reason, prefer `List` over `Array` in data classes. If you have to store an array, for example, because an
external API returns one, write `equals()`, `hashCode()`, and `toString()` yourself and compare the content explicitly:

```kotlin
data class ArrayTags(val items: Array<String>) {
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other == null || this::class != other::class) return false
        other as ArrayTags
        return items.contentEquals(other.items)
    }

    override fun hashCode(): Int = items.contentHashCode()

    override fun toString(): String = "ArrayTags(items=${items.contentToString()})"
}

fun main() {
    val tags = ArrayTags(arrayOf("kotlin", "classes"))

    println(tags)
    // ArrayTags(items=[kotlin, classes])
    println(tags == ArrayTags(arrayOf("kotlin", "classes")))
    // true
}
```
{kotlin-runnable="true"}

> IntelliJ IDEA can generate these functions for you. Place the caret inside the class, go to **Code** | **Generate**
> (<shortcut>Cmd + N</shortcut>/<shortcut>Alt + Insert</shortcut>), and select `equals()` and `hashCode()`
> or `toString()`. For array properties, the IDE suggests comparing the content instead of the reference.
>
{style="tip"}

### Equality

In data classes, the `==` operator uses the generated `equals()` function to compare the content, while `===`
compares identity. So two instances that hold the same values are equal but remain two different objects:

```kotlin
data class User(val name: String, var age: Int)

fun main() {
    val user1 = User("Jane", 35)
    val user2 = User("Jane", 35)

    // Compares property values using equals()
    println(user1 == user2)
    // true

    // The instances are different objects
    println(user1 === user2)
    // false

    // Both variables refer to the same object,
    // so the change is visible through both of them
    val sameUser = user1
    sameUser.age = 36
    println(user1.age)
    // 36
}
```
{kotlin-runnable="true"}

For more information about the two kinds of comparison, see [Equality](equality.md).

### Copying

The `copy()` function copies an object, allowing you to alter some of its properties while keeping the rest unchanged.
For `data class User(val name: String, val age: Int)`, the generated implementation is equivalent to the following:

```kotlin
fun copy(name: String = this.name, age: Int = this.age) = User(name, age)
```

Here's an example:

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val jack = User(name = "Jack", age = 1)
    val olderJack = jack.copy(age = 2)

    println(jack)
    // User(name=Jack, age=1)
    println(olderJack)
    // User(name=Jack, age=2)
}
```
{kotlin-runnable="true"}

The `copy()` function creates a _shallow_ copy of the instance. In other words, it doesn't copy components recursively.
As a result, the original and the copy reference the same objects.

For example, if a property holds a mutable list, changes made through the "original" value are also visible through the copy,
and changes made through the copy are visible through the original:

```kotlin
data class Employee(val name: String, val roles: MutableList<String>)

fun main() {
    val original = Employee("Jamie", mutableListOf("developer"))
    val duplicate = original.copy()

    duplicate.roles.add("team lead")

    println(original) 
    // Employee(name=Jamie, roles=[developer, team lead])
    println(duplicate) 
    // Employee(name=Jamie, roles=[developer, team lead])
}
```
{kotlin-runnable="true"}

Modifying the `duplicate.roles` list also changes the `original.roles` list because both properties share the same list
reference. You can also copy the nested data explicitly, for example, with `original.copy(roles = original.roles.toMutableList())`.

To update instances in generic code, declare an interface with the functions that you need and implement them with
`copy()` in each data class:

```kotlin
interface Identified<T> {
    fun withId(id: Int): T
}

data class Task(val id: Int, val title: String) : Identified<Task> {
    override fun withId(id: Int): Task = copy(id = id)
}

fun <T : Identified<T>> reset(item: T): T = item.withId(0)

fun main() {
    println(reset(Task(7, "Write docs")))
    // Task(id=0, title=Write docs)
}
```
{kotlin-runnable="true"}

The compiler generates `copy()` for each data class separately, and the function doesn't come from a common supertype.
This means that you can't call it on a value whose type is an unconstrained [type parameter](generics.md):

```kotlin
// Error: unresolved reference 'copy'
fun <T> duplicate(value: T): T = value.copy()
```

### Destructuring

The generated `componentN()` functions make it possible to use data class instances in [position-based destructuring](destructuring-declarations.md).
This way, you can unpack an instance into separate variables in one line:

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val jane = User("Jane", 35)
    [val name, val age] = jane
    println("$name, $age years of age")
    // Jane, 35 years of age

    // Destructuring also works in a loop
    val users = listOf(User("Jane", 35), User("John", 42))
    for ([userName, userAge] in users) {
        println("$userName: $userAge")
    }
    // Jane: 35
    // John: 42
}
```
{kotlin-runnable="true"}

> Kotlin also supports [name-based destructuring](destructuring-declarations.md#name-based-destructuring), where
> variables match properties by name instead of by position. To keep position-based destructuring explicit, use the
> square-bracket syntax. It remains position-based even after name-based destructuring becomes the default.
>
{style="tip"}

## Inheritance

A data class is always `final`, so you can't inherit **from** a data class:

```kotlin
data class User(val name: String, val age: Int)

// Error: this type is final, so it can't be inherited from
// class Admin(name: String, age: Int) : User(name, age)
```

Since data classes are `final`, the following limitations apply:

* A data class can't be marked as `open`, `abstract`, or `sealed`.
* A data class can't be the supertype of another class, not even of another data class.

This keeps the generated `equals()`, `hashCode()`, and `copy()` functions consistent.
A subclass could add properties that these functions don't include.

A data class can have a supertype, but the generated functions only use the properties of its own primary constructor.
The compiler excludes other properties inherited from a superclass or an interface when generating the `toString()`,
`equals()`, `hashCode()`, `copy()`, and `componentN()` functions:

```kotlin
open class Entity {
    var id: Int = 0
}

data class Note(val text: String) : Entity()

fun main() {
    val note1 = Note("Buy milk")
    val note2 = Note("Buy milk")
    note1.id = 1
    note2.id = 2

    // The inherited id property is not part of toString()
    println(note1)
    // Note(text=Buy milk)

    // Compares only text, so the two notes are equal
    println(note1 == note2)
    // true
}
```
{kotlin-runnable="true"}

To include a property in comparison and printing, declare it in the primary constructor of the data class,
for example, by overriding a property of the supertype.

To share data or behavior between data classes, declare a common supertype or put the shared data
inside another data class as a property:

```kotlin
interface Named {
    val name: String
}

// Both data classes share the name property through the interface
data class User(override val name: String, val age: Int) : Named
data class Company(override val name: String, val employees: Int) : Named
```

So, while nothing can extend a data class, a data class itself can have supertypes. It can:

* Implement any number of interfaces, including [sealed interfaces](sealed-classes.md).
* Extend an [`open` or `abstract` class](inheritance.md).
* Extend a [sealed class](sealed-classes.md).

When a supertype declares some of the functions that a data class usually generates, the compiler handles each
function separately, following these rules:

* An explicit implementation of the `equals()`, `hashCode()`, or `toString()` functions in the data class body replaces the
  generated one. The remaining functions are still generated. For example, if you write only `equals()`, the
  compiler still generates `hashCode()` and `toString()`.
* A `final` implementation of `equals()`, `hashCode()`, or `toString()` in a superclass also prevents the generation
  of that particular function, and the data class uses the inherited implementation instead.
* An `open` implementation in a superclass doesn't prevent generation. The generated function overrides the superclass
  implementation.
* If a supertype has `componentN()` functions that are `open` and return compatible types, the compiler generates the
  corresponding functions for the data class and overrides those of the supertype. If the compiler can't generate valid
  overrides because of incompatible signatures or `final` supertype functions, it reports an error.

The following example shows the difference between an `open` and a `final` implementation in a superclass:

```kotlin
open class OpenBase {
    override fun toString(): String = "OpenBase"
}

open class FinalBase {
    final override fun toString(): String = "FinalBase"
}

data class WithOpenBase(val x: Int) : OpenBase()
data class WithFinalBase(val x: Int) : FinalBase()

fun main() {
    // The generated toString() overrides the open implementation
    println(WithOpenBase(1))
    // WithOpenBase(x=1)

    // The final implementation of the superclass is used, so nothing is generated
    println(WithFinalBase(1))
    // FinalBase
}
```
{kotlin-runnable="true"}

### Sealed hierarchies

A [sealed class or interface](sealed-classes.md) describes a limited set of cases, and data classes are a natural way
to declare those cases with the data that belongs to each of them. Because the compiler knows all the subclasses of a
sealed supertype, you can handle them in a [`when` expression](control-flow.md#when-expressions-and-statements)
without an `else` branch. The sealed hierarchy enables exhaustiveness checking, and `is` checks enable smart casts:

```kotlin
sealed class Result

data class Success(val data: String) : Result()
data class Failure(val code: Int, val message: String) : Result()
object Loading : Result()

// The when expression covers all the subclasses, so no else branch is needed
fun describe(result: Result): String = when (result) {
    // Smart casts give access to the properties of each subclass
    is Success -> "Data: ${result.data}"
    is Failure -> "Error ${result.code}: ${result.message}"
    Loading -> "Loading..."
}

fun main() {
    println(describe(Success("Hello")))
    // Data: Hello
    println(describe(Failure(404, "Not found")))
    // Error 404: Not found
    println(describe(Loading))
    // Loading...

    // Uses the generated toString() and equals() functions
    println(Failure(404, "Not found"))
    // Failure(code=404, message=Not found)
    println(Success("Hello") == Success("Hello"))
    // true
}
```
{kotlin-runnable="true"}

If a case holds no data, declare it as an `object` instead of a data class, like `Loading` in the example above.
The primary constructor of a data class must have at least one parameter, so a data class can't be empty.
For a readable `toString()` in such cases, use a [data object](object-declarations.md#data-objects).

Sealed interfaces work in the same way. A data class can implement a sealed interface, which allows a class to have
multiple supertypes. Sealed interfaces don't implement class's constructor.
Direct subclasses of a sealed class or interface must be declared in the same package and module.

> The generated `equals()` function returns `false` when comparing instances of different data classes, even if they hold
> the same values and share a supertype because the generated `equals()` accepts only instances of the exact same type.
>
{style="note"}

For more examples with `when`, see [Use sealed classes with when expression](sealed-classes.md#use-sealed-classes-with-when-expression).

## Nested data classes

You can declare a data class inside another class. If the nested data class is used only by its enclosing class,
mark it `private` to hide it from the rest of the code. A typical use case is a key for an internal cache:

```kotlin
class SearchCache {
    // The data class is only visible inside SearchCache
    private data class Key(val query: String, val page: Int)

    private val results = mutableMapOf<Key, List<String>>()

    fun put(query: String, page: Int, value: List<String>) {
        results[Key(query, page)] = value
    }

    // Looks up cached results using the generated equals() and hashCode()
    fun get(query: String, page: Int): List<String>? = results[Key(query, page)]
}

fun main() {
    val cache = SearchCache()
    cache.put("kotlin", 1, listOf("Data classes"))

    println(cache.get("kotlin", 1))
    // [Data classes]
    println(cache.get("kotlin", 2))
    // null
}
```
{kotlin-runnable="true"}

You can declare a data class inside another data class. Nested data class can also be `private`:

```kotlin
data class Request(val url: String) {
    // Only Request works with this type
    private data class CacheKey(val url: String, val etag: String)

    fun cacheKeyFor(etag: String): String = CacheKey(url, etag).toString()
}

fun main() {
    println(Request("https://kotlinlang.org").cacheKeyFor("v1"))
    // CacheKey(url=https://kotlinlang.org, etag=v1)
}
```
{kotlin-runnable="true"}

Such a [nested class](nested-classes.md) has no implicit access to the members of the outer class. A data class can't be `inner`
either, so it can never hold a reference to an instance of the outer class.

## `Pair` and `Triple` data classes

The standard library provides two ready-made data classes for grouping values without declaring a class:
[`Pair`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-pair/), which holds two values, and
[`Triple`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-triple/), which holds three.
Like other data classes, they provide `toString()`, `equals()`, `hashCode()`, and `copy()` functions and support destructuring:

```kotlin
fun main() {
    val pair = Pair("Jane", 35)
    // The .to() infix function also creates a Pair
    val samePair = "Jane" to 35
    val triple = Triple("Jane", 35, "Berlin")

    println(pair)
    // (Jane, 35)
    println(pair == samePair)
    // true
    println(triple.third)
    // Berlin
}
```
{kotlin-runnable="true"}

The drawback is that `Pair` and `Triple` describe only **how many** values they hold, not **what** those values mean.
Their properties are called `first`, `second`, and `third`, so the reader has to guess the meaning from the context:

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val pair: Pair<String, Int> = Pair("Jane", 35)
    val user = User("Jane", 35)

    // What do first and second stand for?
    println("${pair.first} is ${pair.second} years old")
    // Jane is 35 years old

    // The property names describe the data
    println("${user.name} is ${user.age} years old")
    // Jane is 35 years old
}
```
{kotlin-runnable="true"}

Use `Pair` and `Triple` for short-lived values where the meaning is clear from the surrounding code, for example,
returning two values from a small local function, or creating key-value pairs for a map with `to`. In most cases,
prefer named data classes instead.

## What's next?

* Learn how to unpack an instance into variables in [Destructuring declarations](destructuring-declarations.md).
* Learn more about declaring classes, constructors, and members in [Classes](classes.md).
* Learn how to use data classes as the cases of a restricted hierarchy in [Sealed classes and interfaces](sealed-classes.md).
* Learn the difference between comparing content and comparing identity in [Equality](equality.md).
* Learn about a type that wraps a single value without creating an object in [Inline value classes](inline-classes.md).
* Read more about signatures of the generated functions in the [Kotlin language specification](https://kotlinlang.org/spec/declarations.html#data-class-declaration).
