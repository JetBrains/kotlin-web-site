[//]: # (title: Configure a multi-module Maven project – tutorial)

<web-summary>Split a Kotlin Maven project into modules and manage shared dependency and plugin versions in a parent POM.</web-summary>

Maven multi-module builds let you organize a project into smaller modules while keeping shared configuration in one parent
POM. This tutorial uses a Kotlin application with a `core` module and an `app` module that depends on it.

In this tutorial, you'll learn how to:

* Set up a parent POM that lists the modules in a Maven project.
* Manage Kotlin, dependency, and plugin versions from the root `pom.xml` file.
* Configure module POM files and build or run the application.

> Before you start, make sure you have:
>
> * A JDK 17 or later.
> * A terminal with Git installed.
>
{style="note"}

## Explore the sample project

1. Clone the [Kotlin Maven multi-module sample](https://github.com/kotlin-hands-on/kotlin-maven-multimodule-sample) and open it in your IDE.

2. Compare the `initial/` and `complete/` directories:

    ```text
    kotlin-maven-multimodule-sample/
    ├── initial/
    │   ├── src/
    │   └── pom.xml
    └── complete/
        ├── pom.xml
        ├── core/
        │   ├── src/
        │   └── pom.xml
        └── app/
            ├── src/
            └── pom.xml
    ```

   `initial/` is a single-module project. In `complete/`, the root POM is the parent, `core` contains the domain model and
   repository, and `app` depends on `core`. The following steps show how to make this change in `initial/`.

## Configure the parent POM

1. In `initial/pom.xml`, change the project `artifactId` and `name` to `kotlin-maven-multimodule-sample`. Keep the
   `groupId` and `version` consistent with the child POMs.

2. Set the packaging to `pom` and list the modules:

    ```xml
    <packaging>pom</packaging>

    <modules>
        <module>core</module>
        <module>app</module>
    </modules>
    ```

   A POM with `pom` packaging groups modules and shared configuration; it does not compile application sources itself.

3. Use the complete parent POM as a reference:

    ```xml
    ```
   {src="jvm-multimodule-tutorial/pom.xml" initial-collapse-state="collapsed" collapsible="true" ignore-vars="false" collapsed-title="Parent pom.xml"}

4. Keep versions and shared configuration in the root POM:

   | Section | What to configure |
   |---|---|
   | `<properties>` | Set `kotlin.version` once and use it for the Kotlin Maven plugin and Kotlin test library. This is also the place for shared properties such as `maven.compiler.release`, `junit.version`, and `exec-maven-plugin.version`. |
   | `<dependencyManagement>` | Import the JUnit BOM and manage versions for dependencies such as `kotlin-test-junit5` and this build's `core` module. This section manages versions but does not add dependencies to child modules. |
   | `<pluginManagement>` | Pin Maven plugin versions, including `exec-maven-plugin`. A child module still declares a plugin in `<build><plugins>` to use it. |
   | `<build><plugins>` | Declare `kotlin-maven-plugin` with the version from `${kotlin.version}` and `<extensions>true</extensions>`. The plugin is inherited by the modules and configures Kotlin compilation. |

   Dependencies declared directly in the parent `<dependencies>` section, such as the sample's Kotlin test and JUnit engine
   dependencies, are inherited by each module. Declare a dependency there only when all modules need it.

## Add the module POM files

1. Create `core/pom.xml`. The module inherits its group ID, version, properties, dependencies, and plugins from the parent:

    ```xml
    <parent>
        <groupId>org.jetbrains.kotlin.multimodule</groupId>
        <artifactId>kotlin-maven-multimodule-sample</artifactId>
        <version>1.0-SNAPSHOT</version>
    </parent>

    <artifactId>core</artifactId>
    ```

2. Create `app/pom.xml` with the same `<parent>` coordinates and an `<artifactId>app</artifactId>`. Add a dependency on
   `core` without a `<version>` because the parent manages it:

    ```xml
    <dependency>
        <groupId>org.jetbrains.kotlin.multimodule</groupId>
        <artifactId>core</artifactId>
    </dependency>
    ```

   The `app` POM also declares `exec-maven-plugin` without a version and configures its main class. Its version comes from
   the parent's `<pluginManagement>` section.

3. Check that the parent coordinates in both module POMs match the root POM. If they do not, Maven may report that
   `parent.relativePath` points to a POM with different coordinates.

## Move the source code into the modules

Move each package and its tests from the single root `src/` directory into its corresponding module:

| Source in `initial/` | Destination in `complete/` |
|---|---|
| `src/main/kotlin/.../core/` | `core/src/main/kotlin/.../core/` |
| `src/test/kotlin/.../core/` | `core/src/test/kotlin/.../core/` |
| `src/main/kotlin/.../app/` | `app/src/main/kotlin/.../app/` |
| `src/test/kotlin/.../app/` | `app/src/test/kotlin/.../app/` |

After moving the sources, the root POM only coordinates the modules and shared configuration.

## Build and run the modules

Run the following commands from the `complete/` directory:

1. Build and test all modules:

    ```bash
    ./mvnw verify
    ```

   Maven builds the parent, then `core`, then `app`. It determines the order from the dependency between `app` and `core`.

2. Install the modules into your local Maven repository:

    ```bash
    ./mvnw install
    ```

3. Run only the `app` module:

    ```bash
    ./mvnw -pl app exec:java
    ```

   This command uses the installed `core` artifact. If you have changed `core`, run `./mvnw install` again first so Maven
   does not use a stale artifact from `~/.m2`.

   | Symptom | Solution |
   |---|---|
   | The app still uses old code after you change `core`. | Run `./mvnw install` from `complete/` to update the `core` artifact in your local Maven repository. |

4. To build `app` and the modules it depends on in the current Maven reactor, use `-am` (also-make):

    ```bash
    ./mvnw -pl app -am package
    ```

   Use this for build lifecycle goals such as `package`. For `exec:java`, run the app with `-pl app` after installing the
   modules; adding `-am` also selects the parent, which does not have an application main class.

5. To inspect the resolved dependencies and their versions, run:

    ```bash
    ./mvnw dependency:tree
    ```

   The output includes a dependency tree for each module. Check that `core` gets the project version from the parent's
   `<dependencyManagement>`, and that Kotlin and JUnit artifacts use the versions managed by the parent.

## What's next

* Learn more about [Maven build configuration](../maven/maven.md).
* Read the [Kotlin backend development FAQ](jvm-backend-faq.md#how-to-pin-a-single-kotlin-version-across-a-multi-module-build).