[//]: # (title: Set up a Kotlin/JS project)

Kotlin/JS projects use Gradle as a build system. To let developers easily manage their Kotlin/JS projects, we offer
the `kotlin.multiplatform` Gradle plugin that provides project configuration tools together with helper tasks for automating routines
typical for JavaScript development.

The plugin downloads npm dependencies in the background using the [npm](https://www.npmjs.com/) or [Yarn](https://yarnpkg.com/)
package managers and builds a JavaScript bundle from a Kotlin project using [webpack](https://webpack.js.org/).
Dependency management and configuration adjustments can be done to a large part directly from the Gradle build file,
with the option to override automatically generated configurations for full control.

You can apply the `org.jetbrains.kotlin.multiplatform` plugin to a Gradle project manually in the `build.gradle(.kts)` file:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("multiplatform") version "%kotlinVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
}
```

</tab>
</tabs>

The Kotlin Multiplatform Gradle plugin lets you manage aspects of your project in the `kotlin {}` block of the build script:

```groovy
kotlin {
    // ...
}
```

Inside the `kotlin {}` block, you can manage the following aspects:

* [Target execution environment](#execution-environments): browser or Node.js 
* [](#set-an-ecmascript-target): ES5, ES2015, or ES2020
* [Configure output granularity](#configure-output-granularity)
* [Generation of TypeScript declaration files](#generation-of-typescript-declaration-files-d-ts)
* [Project dependencies](#dependencies): Maven and npm
* [Run configuration](#run-task)
* [Test configuration](#test-task)
* [Bundling](#webpack-bundling) and [CSS support](#css) for browser projects
* [Target directory](#distribution-target-directory) and [module name](#module-name)
* [Project's `package.json` file](#package-json-customization)

## Execution environments

Kotlin/JS projects can target two different execution environments: 

* Browser for client-side scripting in browsers
* [Node.js](https://nodejs.org/) for running JavaScript code outside a browser, for example, for server-side scripting.

To define the target execution environment for a Kotlin/JS project, add the `js {}` block with `browser {}` or `nodejs {}`
inside:

```kotlin
kotlin {
    js {
        browser {
        }
        binaries.executable()
    }
}
```

The instruction `binaries.executable()` explicitly instructs the Kotlin compiler to emit executable `.js` files.
Omitting `binaries.executable()` will cause the compiler to only generate 
Kotlin-internal library files, which can be used from other projects but not run on their own.

> This is typically faster than creating executable files,
> and can be a possible optimization when dealing with non-leaf modules of your project.
>
{style="tip"}

The Kotlin Multiplatform plugin automatically configures its tasks for working with the selected environment.
This includes downloading and installing the required environment and dependencies for running and testing the application.
This allows developers to build, run, and test simple projects without additional configuration. There is also an option
to use an existing installation. Learn how to [use pre-installed Node.js](#use-pre-installed-node-js).

## Set an ECMAScript target

Kotlin/JS can generate JavaScript for the ES5, ES2015, and ES2020 versions of the ECMAScript standard. Choose the newest
version supported by your target environment:

* `es5` provides compatibility with older JavaScript environments and is the default target.
* `es2015` enables support for ES2015 features, including:
    * Modules that simplify your codebase and improve maintainability.
    * Classes that allow incorporating OOP principles, resulting in cleaner and more intuitive code.
    * Generators for compiling [suspend functions](https://kotlinlang.org/docs/composing-suspending-functions.html) that improve the final bundle size and help with debugging.
    * [JavaScript code inlining](js-interop.md#inline-javascript).
* `es2020` includes all supported ES2015 features and allows the compiler to use ECMAScript 2020 features in the generated
  JavaScript code. For example, it compiles Kotlin `Long` values to JavaScript `BigInt` values.

To configure an ECMAScript target, set the `target` property in the `build.gradle(.kts)` file. For example, to target ES2020:

```kotlin
tasks.withType<KotlinJsCompile>().configureEach {
    compilerOptions {
        target = "es2020"
    }
}
```

Learn more about [ES5](https://262.ecma-international.org/5.1/), [ES2015](https://262.ecma-international.org/6.0/), and [ES2020](https://262.ecma-international.org/11.0/) standards.

## Configure output granularity

You can choose how the compiler outputs `.js` files in your project:

* **One per module**. By default, the JS compiler outputs separate `.js` files for each project module as a
  compilation result.
* **One per project**. You can compile the whole project into a single `.js` file by adding the following line to the
  `gradle.properties` file:

  ```properties
  # Default: per-module
  kotlin.js.ir.output.granularity=whole-program
  ```

* **One per file**. You can set up a more granular output that generates one (or two, if the file contains exported
  declarations) JavaScript file per each Kotlin file. To enable the per-file compilation mode:
  1. Set `es2015` or `es2020` as the [compilation target](#set-an-ecmascript-target)
     to support ES2015 features in your project.
  2. Add the following line to the `gradle.properties` file:
  
     ```properties
     # Default: per-module
     kotlin.js.ir.output.granularity=per-file
     ```

## Generation of TypeScript declaration files (`d.ts`)
<primary-label ref="experimental-opt-in"/>

The Kotlin/JS compiler can generate TypeScript definitions from your Kotlin code. These definitions can be
used by JavaScript tools and IDEs when working on hybrid applications to:

* Provide autocompletion
* Support static analyzers
* Simplify the addition of Kotlin code in JavaScript and TypeScript projects

Generating TypeScript definitions is especially valuable for the [business logic sharing use cases](js-overview.md#use-cases-for-kotlin-js).

The compiler collects any top-level declarations marked with [`@JsExport`](js-to-kotlin-interop.md#jsexport-annotation) and automatically
generates TypeScript definitions in a `.d.ts` file.

To generate TypeScript definitions, explicitly configure it in your Gradle build file.
Add the `generateTypeScriptDefinitions()` function to your `build.gradle.kts` file in the [`js {}` block](js-project-setup.md#execution-environments):

```kotlin
kotlin {
    js {
        binaries.executable()
        browser {
        }
        generateTypeScriptDefinitions()
    }
}
```

You can find the definitions in the `build/js/packages/<package_name>/kotlin` directory alongside the corresponding
un-webpacked JavaScript code.

## Dependencies

To declare a dependency, use the `dependencies {}` block in the `jsMain` source set in your `build.gradle(.kts)` file:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                implementation("org.example.myproject:1.1.0")
            }
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                implementation 'org.example.myproject:1.1.0'
            }
        }
    }
}
```

</tab>
</tabs>

Only libraries that include artifacts for Kotlin/JS can be used as dependencies. To resolve dependencies, declare the
repositories where Gradle should look for them in the `repositories {}` block of your `build.gradle(.kts)` file. For example:

```kotlin
repositories {
    mavenCentral()
}
```

If the library you are adding has dependencies on [packages from npm](#npm-dependencies), Gradle automatically resolves
these transitive dependencies as well.

### Kotlin standard libraries

The dependencies on the [standard library](https://kotlinlang.org/api/latest/jvm/stdlib/index.html)
are added automatically. The version of the standard library is the same as the version of the Kotlin Multiplatform plugin.

For multiplatform tests, the [`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) API is available. When you
create a multiplatform project, you can add test dependencies to all the source sets by using a single dependency in `commonTest`:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        commonTest.dependencies {
            implementation(kotlin("test")) // Brings all the platform dependencies automatically
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        commonTest {
            dependencies {
                implementation kotlin("test") // Brings all the platform dependencies automatically
            }
        }
    }
}
```

</tab>
</tabs>

### npm dependencies

In the JavaScript world, the most common way to manage dependencies is [npm](https://www.npmjs.com/).
It offers the biggest public repository of JavaScript modules.

The Kotlin Multiplatform Gradle plugin lets you declare npm dependencies in the Gradle build script, just how you
declare any other dependencies.

To declare an npm dependency, pass its name and version to the `npm()` function inside a dependency declaration.
You can also specify one or multiple version ranges based on [npm's semver syntax](https://docs.npmjs.com/about-semantic-versioning):

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                implementation(npm("core-js", "^3.38.1"))
            }
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                implementation npm('core-js', '^3.38.1')
            }
        }
    }
}
```

</tab>
</tabs>

By default, the plugin uses a separate instance of the [Yarn](https://yarnpkg.com/lang/en/) package manager to download
and install npm dependencies. It works out of the box without additional configuration, but you can [tune it to specific needs](#yarn).

You can also work with npm dependencies directly using the [npm](https://www.npmjs.com/) package manager instead.
To use npm as your package manager, in your `gradle.properties` file, set the following property:

```none
kotlin.js.yarn=false
```

Besides regular dependencies, there are three more types of dependencies that can be used from the Gradle DSL.
To learn more about when each type of dependency can best be used, have a look at the official documentation linked from npm:

* [devDependencies](https://docs.npmjs.com/cli/v12/configuring-npm/package-json#devdependencies), via `devNpm(...)`,
* [optionalDependencies](https://docs.npmjs.com/cli/v12/configuring-npm/package-json#optionaldependencies) via `optionalNpm(...)`, and
* [peerDependencies](https://docs.npmjs.com/cli/v12/configuring-npm/package-json#peerdependencies) via `peerNpm(...)`.

Once an npm dependency is installed, you can use its API in your code as described in [Calling JS from Kotlin](js-interop.md).

#### New npm dependency DSL
<primary-label ref="experimental-opt-in"/>

Starting with Kotlin 2.5.0, the Kotlin Multiplatform Gradle plugin provides a dedicated experimental DSL for declaring
npm dependencies directly in the `dependencies {}` block of a source set, without wrapping them in a Gradle
dependency configuration.

To declare a regular npm dependency, pass its package name and version to the `npm()` function:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        jsMain.dependencies {
            npm("core-js", "^3.38.1")
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        jsMain.dependencies {
            npm 'core-js', '^3.38.1'
        }
    }
}
```

</tab>
</tabs>

The function you call determines which field of the generated `package.json` file receives
the dependency. The following functions map npm declarations to `package.json` fields:

| Function         | `package.json` field  | Comments                                      |
|------------------|-----------------------|-----------------------------------------------|
| `npm()`          | `dependencies`       |                                               |
| `npmDev()`       | `devDependencies`    |                                               |
| `npmOptional()`  | `optionalDependencies` |                                               |
| `npmPeer()`      | `peerDependencies`    | Doesn't support file-based dependencies.      |

To learn more about which situations each type of dependency is best suited for, see the official
[npm documentation for `package.json`](https://docs.npmjs.com/cli/v12/configuring-npm/package-json).

The functions also support lazy declarations. A version can be a `Provider<String>`. For local packages,
`npm()`, `npmDev()`, and `npmOptional()` accept a `File` location. Only `npmDevDirectory()` and `npmOptionalDirectory()`
accept a `Provider<Directory>` location.

For example, you can use a Gradle version catalog for npm dependency versions:

```toml
# gradle/libs.versions.toml
[versions]
npm-bundleAnalyzerVersion = "^1.0.0"
```

```kotlin
// build.gradle.kts
kotlin {
    sourceSets {
        jsMain.dependencies {
            npm("my-design-system", file("local-packages/my-design-system"))
            npmDev("webpack-bundle-analyzer", libs.versions.npm.bundleAnalyzerVersion)
        }
    }
}
```

To migrate to a new experimental DSL:

1. Remove the Gradle configuration wrapper, for example `implementation(npm("..."))` → `npm("...")`.

   You can also follow the IDE quick-fix suggestions that remove the configuration wrapper.
2. Update the npm functions as follows:

   | Old DSL| New DSL    |
   |----------------|-----------------|
   | `devNpm()`| `npmDev()`|
   | `optionalNpm()` | `npmOptional()`|
   | `peerNpm()`| `npmPeer()`     |

Compilation collects npm declarations from all source sets it uses, for example `commonMain`, `webMain`, and
`jsMain`. Because a `package.json` field can list a package only once, the plugin merges duplicate declarations:

* Identical declarations are deduplicated.
* Different version ranges for the same package are combined into an npm intersection range, such as
  `"^1.0.0 >=1.1.0"`.
* Location specifiers like `file:`, `git:`, or tarball URLs can't be merged. In this case, the plugin reports all
  conflicts and their source sets in a single diagnostic.

## run task

The Kotlin Multiplatform Gradle plugin provides a `jsBrowserDevelopmentRun` task that lets you run pure Kotlin/JS projects without additional configuration.

For running Kotlin/JS projects in the browser, this task is an alias for the `browserDevelopmentRun` task (which is also
available in Kotlin multiplatform projects). It uses the [webpack-dev-server](https://webpack.js.org/configuration/dev-server/)
to serve your JavaScript artifacts.
If you want to customize the configuration used by `webpack-dev-server`, for example, adjust the port the server runs on,
use the [webpack configuration file](#webpack-bundling).

For running Kotlin/JS projects targeting Node.js, use the `jsNodeDevelopmentRun` task that is an alias for the `nodeRun` task.

To run a project, execute the standard lifecycle `jsBrowserDevelopmentRun` task, or the alias to which it corresponds:

```bash
./gradlew jsBrowserDevelopmentRun
```

To automatically trigger a re-build of your application after making changes to the source files, use the Gradle
[continuous build](https://docs.gradle.org/current/userguide/command_line_interface.html#sec:continuous_build) feature:

```bash
./gradlew jsBrowserDevelopmentRun --continuous
```

or 

```bash
./gradlew jsBrowserDevelopmentRun -t
```

Once the build of your project has succeeded, the `webpack-dev-server` will automatically refresh the browser page.

## test task

The Kotlin Multiplatform Gradle plugin automatically sets up a test infrastructure for projects. It downloads
and installs the required test runners and other dependencies.

For browser projects, you can choose between the [Karma](#karma) test runner and the new [DSL for browser testing](#dsl-for-browser-testing).
For Node.js projects, the [Mocha](#node-js) test framework is available.

The plugin also provides useful testing features, for example:

* Source map generation
* Test report generation
* Test run results in the console

### Karma

> The Karma project has been [deprecated](https://github.com/karma-runner/karma#karma). No new features or bug fixes are
> expected. As an alternative for browser testing, try out the new [DSL for browser testing](#dsl-for-browser-testing).
> 
{style="warning"}

To configure the [Karma](https://karma-runner.github.io/) test runner, add the `useKarma {}` block inside the browser's
`testTask` in your `build.gradle(.kts)` file. For example, to run tests against specific browsers, use:

```kotlin
kotlin {
    js {
        browser {
            testTask {
                useKarma {
                    useIe()
                    useSafari()
                    useFirefox()
                    useChrome()
                    useChromeCanary()
                    useChromeHeadless()
                    usePhantomJS()
                    useOpera()
                }
            }
        }
        binaries.executable()
        // ...
    }
}
```

Alternatively, you can add test targets for browsers in the `gradle.properties` file:

```text
kotlin.js.browser.karma.browsers=firefox,safari
```

This allows you to define a list of browsers for all modules and then add specific browsers in the build files of
particular modules. 

The Kotlin Multiplatform Gradle plugin automatically generates a Karma configuration file at
`build/js/packages/projectName-test/karma.conf.js` at build time. The file includes settings you set in the `useKarma {}`
block in your build file.

You can also place additional configuration files inside the `karma.config.d` directory at the root of your project.
All `.js` configuration files in this directory are picked up and automatically merged into the generated `karma.conf.js`
at build time.

For more information on the Karma configuration, see [Karma's documentation](https://karma-runner.github.io/6.4/config/configuration-file.html).

### DSL for browser testing
<primary-label ref="experimental-opt-in"/>

Kotlin offers an experimental DSL for running Kotlin/JS tests in a browser environment. It's designed to be technology-agnostic.
The current implementation includes the following tools under the hood:

* [Playwright](https://playwright.dev/) acts as a browser driver and a distribution manager that supports the Chromium, Firefox,
  and WebKit (Safari) browser engines.
* [Mocha](https://mochajs.org/) acts as a test runner.
* [webpack](https://webpack.js.org/) acts as a bundler (will be replaced with [Vite](https://vite.dev/) in [future releases](https://youtrack.jetbrains.com/issue/KT-48308/)).

To try out the new DSL for browser testing, add the opt-in `test {}` block inside `browser {}` for your Kotlin/JS target:

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl
import kotlin.time.Duration.Companion.seconds

kotlin {
    js {
        browser {
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                // Configures the default timeout for all runners with kotlin.Duration
                timeout = 30.seconds
                // Configures headless mode using Gradle providers
                headless = providers
                    .environmentVariable("IS_IN_CI")
                    .map { it.toBoolean() }
                    .orElse(false)
                // Enables and configures a custom Chromium runner
                chromium("chromium-no-webgl2") {
                    // Overrides the default timeout for this runner
                    timeout = 10.seconds

                    // Chromium-specific extra launch argument
                    launchArgs.add("--disable-webgl2")
                }
                // Enables the Firefox runner
                firefox()
                // Enable WebKit (Safari) test runner
                webkit()
                // Enables and configures a custom WebKit runner
                webkit("headful") {
                    headless = false
                }
            }
        }
    }
}
```

For more information on the configuration of the new DSL for browser testing, see [Run tests in Kotlin/JS](js-running-tests.md#advanced-configuration).

### Node.js {id="node-js-test-task"}

For Node.js projects, the Kotlin Multiplatform Gradle plugin automatically sets up the [Mocha](https://mochajs.org/)
test framework.

To specify environment variables used by your Node.js test runners (for example, to pass external information to your tests,
or to fine-tune package resolution), use the `environment()` function with a key-value pair inside the `testTask {}` block
in your build file:

```kotlin
kotlin {
    js {
        nodejs {
            testTask {
                environment("key", "value")
            }
        }
    }
}
```

### Run tests

By default, the Kotlin Multiplatform Gradle plugin uses [Headless Chrome](https://chromium.googlesource.com/chromium/src/+/lkgr/headless/README.md)
to run browser tests. No browsers are bundled with the plugin; test runners handle missing browsers differently:

* With [Karma](#karma), any other browser should already be installed on your machine so that the plugin can use it to
  run tests. If you are executing Kotlin/JS tests on a continuous integration server, ensure that the browsers you want
  to test against are installed there as well.
* With the new [DSL for browser testing](#dsl-for-browser-testing), the plugin installs the necessary browsers on the
  first run by using the [`playwright install`](https://playwright.dev/docs/browsers#install-browsers) command. Playwright manages the
  location of these browsers and doesn't use locally installed browsers.

To run tests, execute the standard lifecycle `check` task:

```bash
./gradlew check
```

If you want to skip tests, disable them in the `testTask {}` block in your build file:

```kotlin
kotlin {
    js {
        browser {
            testTask {
                enabled.set(false)
            }
        }
        binaries.executable()
        // ...
    }
}
```

## webpack bundling

For browser targets, the Kotlin Multiplatform Gradle plugin uses the widely known [webpack](https://webpack.js.org/) module bundler.

### webpack task

The most common webpack adjustments can be made directly via the
`kotlin.js.browser.webpackTask {}` configuration block in the Gradle build file:
* `mainOutputFileName` − the name of the webpacked output file. It will be generated in `<projectDir>/build/kotlin-webpack/<targetName>/<binaryName>` after
  an execution of a webpack task. The default value is the project name.
* `output.libraryTarget` − the module system for the webpacked output. Learn more about [available module systems for
  Kotlin/JS projects](js-modules.md). The default value is `umd`.
  
```groovy
webpackTask {
    mainOutputFileName = "mycustomfilename.js"
    output.libraryTarget = "commonjs2"
}
```

You can also configure common webpack settings to use in bundling, running, and testing tasks in the `commonWebpackConfig {}`
block.

### webpack configuration file 

The Kotlin Multiplatform Gradle plugin automatically generates a standard webpack configuration file
at the build time. It is located in `build/js/packages/projectName/webpack.config.js`.

If you want to make further adjustments to the webpack configuration, place your additional configuration files inside
a directory called `webpack.config.d` in the root of your project. When building your project, all `.js` configuration
files will automatically be merged into the `build/js/packages/projectName/webpack.config.js` file.
For example, To add a new [webpack loader](https://webpack.js.org/loaders/), add the following to
a `.js` file inside the `webpack.config.d` directory:

> In this case, the configuration object is the `config` global object. You need to modify it in your script.
>
{style="note"}

```groovy
config.module.rules.push({
    test: /\.extension$/,
    loader: 'loader-name'
});
```

All webpack configuration
capabilities are well described in its [documentation](https://webpack.js.org/concepts/configuration/).

### Building executables

For building executable JavaScript artifacts through webpack, the Kotlin Multiplatform Gradle plugin contains the `jsBrowserDevelopmentWebpack`
and `jsBrowserProductionWebpack` Gradle tasks.

* `jsBrowserDevelopmentWebpack` creates development artifacts, which are larger but take little time to create.
As such, use the `jsBrowserDevelopmentWebpack` tasks during active development.
* `jsBrowserProductionWebpack` applies dead code elimination to the generated artifacts and minifies
the resulting JavaScript file, which takes more time but generates executables that are smaller. As such, use
the `jsBrowserProductionWebpack` task when preparing your project for production use.
 
 Execute either of these tasks to obtain the respective artifacts for development or production. The generated files will
 be available in `build/kotlin-webpack` unless [specified otherwise](#distribution-target-directory).

```bash
./gradlew jsBrowserProductionWebpack
```

Note that these tasks will only be available if your target is configured to generate executable files (via `binaries.executable()`).

To generate the distribution in the `build/dist/<targetName>/<binaryName>` directory, run the `jsBrowserDistribution` task instead:

```bash
./gradlew jsBrowserDistribution
```

This task generates a ready-to-use distribution that includes the project resources.

## CSS

The Kotlin Multiplatform Gradle plugin also provides support for webpack's [CSS](https://webpack.js.org/loaders/css-loader/) and
[style](https://webpack.js.org/loaders/style-loader/) loaders. While all options can be changed by directly modifying
the [webpack configuration files](#webpack-bundling) that are used to build your project, the most commonly
used settings are available directly from the `build.gradle(.kts)` file.

To turn on CSS support in your project, set the `cssSupport.enabled` option in the Gradle build file in the `commonWebpackConfig {}`
block. This configuration is also enabled by default when creating a new project using the wizard.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
browser {
    commonWebpackConfig {
        cssSupport {
            enabled.set(true)
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
browser {
    commonWebpackConfig {
        cssSupport {
            it.enabled = true
        }
    }
}
```

</tab>
</tabs>

Alternatively, you can add CSS support independently for `webpackTask {}`, `runTask {}`, and `testTask {}`:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
browser {
    webpackTask {
        cssSupport {
            enabled.set(true)
        }
    }
    runTask {
        cssSupport {
            enabled.set(true)
        }
    }
    testTask {
        useKarma {
            // ...
            webpackConfig.cssSupport {
                enabled.set(true)
            }
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
browser {
    webpackTask {
        cssSupport {
            it.enabled = true
        }
    }
    runTask {
        cssSupport {
            it.enabled = true
        }
    }
    testTask {
        useKarma {
            // ...
            webpackConfig.cssSupport {
                it.enabled = true
            }
        }
    }
}
```

</tab>
</tabs>

Activating CSS support in your project helps prevent common errors that occur when trying to use style sheets from
an unconfigured project, such as `Module parse failed: Unexpected character '@' (14:0)`.

You can use `cssSupport.mode` to specify how encountered CSS should be handled. The following values are available:

* `"inline"` (default): styles are added to the global `<style>` tag.
* `"extract"`: styles are extracted into a separate file. They can then be included from an HTML page.
* `"import"`: styles are processed as strings. This can be useful if you need access to the CSS from your code (such as
`val styles = require("main.css")`).

To use different modes for the same project, use `cssSupport.rules`. Here, you can specify a list of `KotlinWebpackCssRules`,
each of which defines a mode, as well as [include](https://webpack.js.org/configuration/module/#ruleinclude) and
[exclude](https://webpack.js.org/configuration/module/#ruleexclude) patterns.

## Node.js

For Kotlin/JS projects targeting Node.js, the plugin automatically downloads and installs the Node.js environment on the
host. You can also use an existing Node.js instance if you have it.

You can configure Node.js settings for each subproject or set them for the project as a whole. For a build-wide
alternative, see the [Node.js toolchain](#node-js-toolchain-provisioning).

### Use pre-installed Node.js

If Node.js is already installed on the host where you build Kotlin/JS projects, you can configure the Kotlin Multiplatform Gradle
plugin to use it instead of installing its own Node.js instance.

To use a pre-installed Node.js instance with the default root-project setup, add the following lines to your `build.gradle(.kts)` file:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
project.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin> {
    // Set to `true` for default behavior
    project.the<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec>().download = false
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
project.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin) {
    // Set to `true` for default behavior
    project.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec).download = false
}
```

</tab>
</tabs>

As an alternative to the default root-project setup, you can use the new Node.js toolchain.

### Node.js toolchain provisioning
<primary-label ref="experimental-opt-in"/>

The Node.js toolchain runs in a Gradle build service shared by the whole build. The new toolchain:

* Downloads Node.js distributions directly from the [official Node.js website](https://nodejs.org/dist), without configuring
  Gradle repositories.
* Installs distributions in the Kotlin user home directory, `~/.kotlin/toolchains/nodejs` by default. You can change the
  directory with the `kotlin.user.home` Gradle property. Each version and platform is downloaded once and reused by all
  builds on the machine, including builds that run in parallel.
* Sets up an installation only when a task needs a Node.js executable.

To enable the toolchain, apply the `org.jetbrains.kotlin.ecosystem` settings plugin in your `settings.gradle.kts` file
and explicitly register a toolchain service.

Because the Node.js toolchain DSL is [Experimental](components-stability.md#stability-levels-explained), opt in with
`@OptIn(ExperimentalNodeJsToolchainDsl::class)`:

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl

plugins {
    id("org.jetbrains.kotlin.ecosystem") version "%kotlinVersion%"
}

@OptIn(ExperimentalNodeJsToolchainDsl::class)
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService { } // Enables the default download-based service
        }
    }
}
```

Alternatively, it's also possible to use the `kotlin.js.nodeJsToolchainMode=download` property in your `gradle.properties` file
to enable and register the default Node.js toolchain service. If both applied, the DSL configuration has the priority.

To download Node.js from a custom mirror, configure the `downloadBaseUrl` property:

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl

@OptIn(ExperimentalNodeJsToolchainDsl::class)
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService {
                downloadBaseUrl = "https://my.mirror.example.com/nodejs/dist"
            }
        }
    }
}
```

To use a Node.js instance that is already installed on the host, for example in offline or air-gapped builds, select the
pre-installed toolchain service instead. If you don't set an explicit path, the plugin uses `node` from `PATH`:

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl
import org.jetbrains.kotlin.gradle.dsl.toolchain.nodejs.PreInstalledNodeJsToolchainService

@OptIn(ExperimentalNodeJsToolchainDsl::class)
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService(PreInstalledNodeJsToolchainService::class) {
                nodeJsExecutable = "/usr/local/bin/node"
            }
        }
    }
}
```

Toolchain configuration is available only build-wide, so subprojects can't declare conflicting toolchain options. If you
previously declared the Ivy repository manually with `repositoriesMode = PREFER_SETTINGS` as a workaround, you can remove it.

Until you enable the toolchain, projects continue to use the [default root-project setup](#node-js),
and the `NodeJsEnvSpec` settings, such as `version` and `download = false`, continue to work for Kotlin/JS and Kotlin/Wasm targets.

### Change Node.js version

The default Node.js version is currently `%defaultNodeJsVersion%`. To change it for the whole build, add the
following property to the `gradle.properties` file:

```properties
kotlin.defaultNodeJsVersion=26.2.0
```

The property applies to both the [Node.js toolchain](#node-js-toolchain-provisioning) and the [default root-project setup](#node-js).

If you use the default root-project setup and need a different version for a specific subproject,
add the following lines to the subproject's `build.gradle(.kts)` file. For example:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
project.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin> {
    project.the<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec>().version = "26.2.0"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
project.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin) {
    project.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec).version = "26.2.0"
}
```

</tab>
</tabs>

The Node.js toolchain ignores the `NodeJsEnvSpec.version` setting.

## Yarn

By default, to download and install your declared dependencies at build time, the plugin manages its own instance of the
[Yarn](https://yarnpkg.com/lang/en/) package manager. It works out of the box without additional configuration, but you
can tune it or use Yarn already installed on your host.

### Additional Yarn features: .yarnrc

To configure additional Yarn features, place a `.yarnrc` file in the root of your project.
At build time, it gets picked up automatically.

For example, to use a custom registry for npm packages, add the following line to a file called
`.yarnrc` in the project root:

```text
registry "http://my.registry/api/npm/"
```

To learn more about `.yarnrc`, visit the [official Yarn documentation](https://classic.yarnpkg.com/en/docs/yarnrc/).

### Use pre-installed Yarn

If Yarn is already installed on the host where you build Kotlin/JS projects, you can configure the Kotlin Multiplatform Gradle
plugin to use it instead of installing its own Yarn instance.

To use the pre-installed Yarn instance, add the following lines to `build.gradle(.kts)`:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> {
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootEnvSpec>().download = false
    // "true" for default behavior
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin) {
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootEnvSpec).download = false
}
 
```

</tab>
</tabs>

### Version locking via kotlin-js-store

The `kotlin-js-store` directory in the project root is automatically generated by the Kotlin Multiplatform Gradle plugin to hold 
the `yarn.lock` file, which is necessary for version locking. The lockfile is entirely managed by the Yarn plugin 
and gets updated during the execution of the `kotlinNpmInstall` Gradle task.

To follow a [recommended practice](https://classic.yarnpkg.com/blog/2016/11/24/lockfiles-for-all/),
commit `kotlin-js-store` and its contents to your version control system. It ensures that your application is being
built with the exact same dependency tree on all machines.

If needed, you can change both the directory and lockfile names in `build.gradle(.kts)`:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> {
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension>().lockFileDirectory =
        project.rootDir.resolve("my-kotlin-js-store")
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension>().lockFileName = "my-yarn.lock"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin) {
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).lockFileDirectory =
        file("my-kotlin-js-store")
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).lockFileName = 'my-yarn.lock'
}
```

</tab>
</tabs>

> Changing the name of the lockfile may cause dependency inspection tools to no longer pick up the file.
> 
{style="warning"}

To learn more about `yarn.lock`, visit the [official Yarn documentation](https://classic.yarnpkg.com/lang/en/docs/yarn-lock/).

### Reporting that yarn.lock has been updated

Kotlin/JS provides Gradle settings that could notify you if the `yarn.lock` file has been updated.
You can use these settings when you want to be notified if `yarn.lock` has been changed silently
during the CI build process:

* `YarnLockMismatchReport`, which specifies how changes to the `yarn.lock` file are reported. You can use one of the
  following values:
    * `FAIL` fails the corresponding Gradle task. This is the default.
    * `WARNING` writes the information about changes in the warning log.
    * `NONE` disables reporting.
* `reportNewYarnLock`, which reports about the recently created `yarn.lock` file explicitly. By default, this option is
  disabled: it's a common practice to generate a new `yarn.lock` file at the first start. You can use this option to
  ensure that the file has been committed to your repository.
* `yarnLockAutoReplace`, which replaces `yarn.lock` automatically every time the Gradle task is run.

To use these options, update `build.gradle(.kts)` as follows:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnLockMismatchReport
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension

rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> {
    rootProject.the<YarnRootExtension>().yarnLockMismatchReport =
        YarnLockMismatchReport.WARNING // NONE | FAIL
    rootProject.the<YarnRootExtension>().reportNewYarnLock = false // true
    rootProject.the<YarnRootExtension>().yarnLockAutoReplace = false // true
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnLockMismatchReport
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension

rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin) {
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).yarnLockMismatchReport =
        YarnLockMismatchReport.WARNING // NONE | FAIL
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).reportNewYarnLock = false // true
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).yarnLockAutoReplace = false // true
}
```

</tab>
</tabs>

### Installing npm dependencies with --ignore-scripts by default

To reduce the likelihood of executing malicious code from compromised npm packages, the Kotlin Multiplatform Gradle plugin prevents 
the execution of [lifecycle scripts](https://docs.npmjs.com/cli/v8/using-npm/scripts#life-cycle-scripts)
during the installation of npm dependencies by default.

You can explicitly enable lifecycle scripts execution by adding the following lines to `build.gradle(.kts)`:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> { 
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension>().ignoreScripts = false
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin) {
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).ignoreScripts = false
}
```

</tab>
</tabs>

## Distribution target directory

By default, the results of a Kotlin/JS project build reside in the `/build/dist/<targetName>/<binaryName>` directory within the project root.

To set another location for project distribution files, in your build script inside the `browser {}` block, add a `distribution {}` block and assign a value to the `outputDirectory` property by using the `set()` method.
Once you run a project build task, Gradle will save the output bundle in this location together with project resources.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    js {
        browser {
            distribution {
                outputDirectory.set(projectDir.resolve("output"))
            }
        }
        binaries.executable()
        // ...
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    js {
        browser {
            distribution {
                outputDirectory = file("$projectDir/output")
            }
        }
        binaries.executable()
        // ...
    }
}
```

</tab>
</tabs>

## Module name

To adjust the name for the JavaScript _module_ (which is generated in `build/js/packages/myModuleName`), including
the corresponding `.js` and `.d.ts` files, use the `outputModuleName` option:

```kotlin
kotlin {
    js {
        outputModuleName = "myModuleName"
    }
}
```

Note that this does not affect the webpacked output in `build/dist`.

## package.json customization

The `package.json` file holds the metadata of a JavaScript package. Popular package registries such as npm require all 
published packages to have such a file. They use it to track and manage package publications.  

The Kotlin Multiplatform Gradle plugin automatically generates `package.json` for Kotlin/JS projects during build time. By default, 
the file contains essential data: name, version, license, dependencies, and some other package attributes.

Aside from basic package attributes, `package.json` can define how a JavaScript project should behave, for example,
identifying scripts that are available to run.

You can add custom entries to the project's `package.json` via the Gradle DSL. To add custom fields to your `package.json`,
use the `customField()` function in the compilations' `packageJson` block:

```kotlin
kotlin {
    js {
        compilations["main"].packageJson {
            customField("hello", mapOf("one" to 1, "two" to 2))
        }
    }
}
```

When you build the project, this code adds the following block to the `package.json` file:

```json
"hello": {
    "one": 1,
    "two": 2
}
```

Learn more about writing `package.json` files for the npm registry in the [npm docs](https://docs.npmjs.com/cli/v12/configuring-npm/package-json).
