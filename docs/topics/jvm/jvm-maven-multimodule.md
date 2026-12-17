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
> * [IntelliJ IDEA](https://www.jetbrains.com/idea/download/) or [VS Code](https://code.visualstudio.com/Download) with the installed [Kotlin extension](https://github.com/Kotlin/kotlin-lsp/tree/main?tab=readme-ov-file#vs-code-quick-start).
> * Java 17 or later.
>
{style="note"}

The following steps show how to turn a single-module Kotlin Maven project into a multi-module one.

## Configure the parent POM

1. In your IDE, clone the sample project from version control:

   ```text
   https://github.com/kotlin-hands-on/kotlin-maven-multimodule-sample.git
   ```

2. Review the project structure:

    ```text
    kotlin-maven-multimodule-sample/
    ├── initial/
    │   ├── src/    # Kotlin source code and tests
    │   └── pom.xml # Single-module Maven configuration
    ```

   The `initial` directory contains a single-module Kotlin application, and the `complete` directory contains the
   result of this tutorial.

3. Navigate to the `initial` directory and open its `pom.xml` file.
4. In `initial/pom.xml`, change the project `artifactId` and `name` to `kotlin-maven-multimodule-sample`. Keep the
   `groupId` and `version` consistent with the child POMs.
5. Set the packaging to `pom` and list the modules:

    ```xml
    <packaging>pom</packaging>

    <modules>
        <module>core</module>
        <module>app</module>
    </modules>
    ```

   A POM file with `pom` packaging groups modules and shared configuration; it does not compile application sources itself.

6. Keep versions and shared configuration in the root POM:

   | Section | What to configure |
   |---|---|
   | `<properties>` | Set `kotlin.version` once and use it for the Kotlin Maven plugin and Kotlin test library. This is also the place for shared properties such as `maven.compiler.release`, `junit.version`, and `exec-maven-plugin.version`. |
   | `<dependencyManagement>` | Import the JUnit BOM and manage versions for dependencies such as `kotlin-test-junit5` and this build's `core` module. This section manages versions but does not add dependencies to child modules. |
   | `<pluginManagement>` | Pin Maven plugin versions, including `exec-maven-plugin`. A child module still declares a plugin in `<build><plugins>` to use it. |
   | `<build><plugins>` | Declare `kotlin-maven-plugin` with the version from `${kotlin.version}` and `<extensions>true</extensions>`. The plugin is inherited by the modules and configures Kotlin compilation. |

   Dependencies declared directly in the parent `<dependencies>` section, such as the sample's Kotlin test and JUnit engine
   dependencies, are inherited by each module. Declare a dependency there only when all modules need it.

See this complete parent POM as a reference:

```xml
```
{src="jvm-multimodule-tutorial/pom.xml" initial-collapse-state="collapsed" collapsible="true" ignore-vars="false" collapsed-title="Parent pom.xml"}

## Add the module POM files

1. Create `core/pom.xml` with the `<artifactId>core</artifactId>`. The module inherits its group ID, version,
   properties, dependencies, and plugins from the `<parent>` module:

    ```xml
    <parent>
        <groupId>org.jetbrains.kotlin.multimodule</groupId>
        <artifactId>kotlin-maven-multimodule-sample</artifactId>
        <version>1.0-SNAPSHOT</version>
    </parent>

    <artifactId>core</artifactId>
    ```

2. Create `app/pom.xml` with the same `<parent>` coordinates and its own `<artifactId>app</artifactId>`:

   ```xml
   <parent>
       <groupId>org.jetbrains.kotlin.multimodule</groupId>
       <artifactId>kotlin-maven-multimodule-sample</artifactId>
       <version>1.0-SNAPSHOT</version>
   </parent>

   <artifactId>app</artifactId>
    ```

3. In `app/pom.xml`, add a dependency on `core` without a `<version>` because the parent module manages it:

    ```xml
    <dependency>
        <groupId>org.jetbrains.kotlin.multimodule</groupId>
        <artifactId>core</artifactId>
    </dependency>
    ```

4. The `app` POM should also declare `exec-maven-plugin` without a version and configures its main class.
   The version comes from the parent's `<pluginManagement>` section:

    ```xml
    <build>
        <plugins>
            <!-- The version comes from pluginManagement in the parent pom -->
            <plugin>
                <groupId>org.codehaus.mojo</groupId>
                <artifactId>exec-maven-plugin</artifactId>
                <configuration>
                    <mainClass>org.jetbrains.kotlin.multimodule.app.MainKt</mainClass>
                </configuration>
            </plugin>
        </plugins>
    </build>
    ```

5. Check that the parent coordinates in both module POMs match the root POM. If they do not, Maven may report that
   `parent.relativePath` points to a POM with different coordinates.

## Move the source code into the modules

Move each package and its tests from the single root `src/` directory into its corresponding module:

| Single-module structure | Multi-module structure |
|---|---|
| `src/main/kotlin/.../core/` | `core/src/main/kotlin/.../core/` |
| `src/test/kotlin/.../core/` | `core/src/test/kotlin/.../core/` |
| `src/main/kotlin/.../app/` | `app/src/main/kotlin/.../app/` |
| `src/test/kotlin/.../app/` | `app/src/test/kotlin/.../app/` |

After moving the sources, the root POM only coordinates the modules and shared configuration. Your project should now have
the following structure:

```text
complete/
├── pom.xml     # Parent Maven configuration
├── core/
│   ├── src/    # Domain model and repository
│   └── pom.xml # Module Maven configuration
└── app/
    ├── src/    # Application code that uses core
    └── pom.xml # Module Maven configuration
```

## Build and run the modules

To verify the new project structure, run the following commands from the  root directory of the new multi-module structure:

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

   This command uses the installed `core` artifact. If you've changed `core`, run `./mvnw install` again first so Maven
   does not use a stale artifact from `~/.m2`.

   > If the app still uses old code after you change `core`, run `./mvnw install` from root directory of the new multi-module
   > structure to update the `core` artifact in your local Maven repository.
   > 
   {style="note"}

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

* Learn how to [create tests with JUnit and use Maven test plugins](jvm-test-maven.md).
* Learn more about [Maven build configuration](maven-configure-project.md).
* Find the answers to common questions in the [Kotlin backend development FAQ](jvm-backend-faq.md#how-to-pin-a-single-kotlin-version-across-a-multi-module-build).