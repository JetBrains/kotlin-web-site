---
description: Create the compatibility guide for a new Kotlin version. Use when the user asks you to create or fill in a compatibility guide for a new Kotlin language release.
---

# Create the compatibility guide for a new Kotlin version

## What is a compatibility guide

A compatibility guide lists all source-, binary-, and behavior-incompatible changes when migrating from the previous
language release. For example, [Compatibility guide for Kotlin 2.2](compatibility-guide-22.html) references all
incompatible changes for migration from Kotlin 2.1 to Kotlin 2.2. The guide divides the changes between three
categories: language, standard library, and tools.

Only **language** releases have compatibility guides. These are major Kotlin versions, for example 2.3.0, 2.4.0, 2.5.0.

Changes that occurred in minor versions are covered by compatibility guides of major Kotlin versions. For example, the
compatibility guide for Kotlin 2.2 is also used for the tooling release 2.2.20 and the bug-fix release 2.2.21.

## Create the guide

* In `docs/topics/compatibility-guides`, create a new file for the new compatibility guide, for example
  `compatibility-guide-25.md`. Use the content and structure from the previous compatibility guides stored in
  `docs/topics/compatibility-guides`.
* Keep the commented-out issue template at the beginning of the `Language` section. Using this template, fill in the
  information for all the issues per topic.
* A guide has only three top-level sections, always in this order: `Language`, `Standard library`, and `Tools`.
  Don't create any other top-level sections. All tooling entries, including Gradle, Maven, and Build tools API entries,
  belong to the `Tools` section.
* Register the new guide in `docs/kr.tree`:
  * Add the new guide to the `What's new in Kotlin` element, after the `What's new` topic of the same release. Move the
    `accepts-web-file-names="compatibility-guide.html"` attribute from the previous guide to the new one.
  * Move the previous guide under the element of its own release in the `Releases and roadmap` part of the tree, so that
    the `What's new in Kotlin` element never shows two elements with the `Compatibility guide` title.

### Issues with a deprecation cycle

* If a compatibility change has never been mentioned in any previous compatibility guides, create an entry for it in the
  guide for this release, regardless of the stage its deprecation cycle is currently at. The cycle doesn't have to start
  from the beginning of the overall deprecation process.
* If an existing deprecation cycle progresses with this release, update the existing entry in the compatibility guide
  where the cycle was first added. Don't add the issue to the current guide again.
* Only existing entries are updated in previous compatibility guides. Don't add new entries to previous guides. If a
  change was not announced in time and the earlier guides have no entry for it, add a new entry to the new guide
  instead of adding it retroactively to an older guide.

### Fill out the template

For each issue, read the YouTrack ticket contents and fill out the template in the guide:

* A title that describes the change in one sentence. See [Write the title](#write-the-title).
* In the **Issue** field, the YouTrack number with a hyperlink. Use the issue that tracks the change itself, and check
  that the link text and the link target refer to the same issue.
* In the **Component** field, one of the components that the previous guides already use, for example:
  * `Core language` for changes in the language itself.
  * `Compiler` for changes in the compiler and in how you run it, for example compiler options or the runtime JDK.
  * `kotlin-stdlib` for standard library changes.
  * `Gradle`, `Build tools API`, `Kotlin/JVM`, `Kotlin/Native`, `Reflection`, `Scripting`, and so on for the rest.
* In the **Incompatible change type** field, specify the type or types of the change (the types are defined as "Basic terms"
  at the beginning of the guide). A change can have more than one type, for example binary and behavioral:
  * source
  * behavioral
  * binary
* In the **Short summary** field, a few sentences describing the change. See [Write the short summary](#write-the-short-summary).
* In the **Deprecation cycle** field, the release versions where changes were made. See [Write the deprecation cycle](#write-the-deprecation-cycle).

### Write the title

* Start the title with a verb in the imperative mood, for example "Deprecate", "Report", "Raise", or "Drop support for".
* Use the verb that matches the actual state of the change. For example, use "Deprecate" when the API still works but
  reports a warning, and "Remove" only when the API is gone.
* Name the exact declaration, compiler option, or Gradle property that the change affects. Avoid broad titles that
  sound like a bigger change than it is. For example, write
  "Drop support for `-language-version=2.0` and `-language-version=2.1`" instead of "Remove language versions 2.0 and
  2.1", which reads as if the language versions themselves no longer exist.
* If a previous guide has an entry for a similar change, reuse its wording to keep the guides consistent.

### Write the short summary

* Describe one change per entry. If a ticket covers two independent changes, for example two deprecations with
  different deprecation cycles, create a separate entry for each of them.
* Write full sentences, and put API names, options, and properties in code style. Add parentheses to function names,
  for example `applyCommandLineArguments()`.
* Say what the previous behavior was, what the new behavior is, and who is affected.
* Add a migration instruction that starts with "To migrate,".
* If the change also affects a related declaration, for example a function that replaces a deprecated one, mention that
  declaration too.
* Be specific. Avoid vague wording such as "newer versions" or "in some cases": name the version or the case.

### Write the deprecation cycle

* If applicable, list the full history of the cycle, including the steps that happened in releases before this one.
  If the research shows that an API was deprecated in an earlier release, add that release to the list.
* Name the affected declaration in every line of the cycle, instead of writing bare steps. For example, write
  "1.8.20: report a warning when using the `implementationMetadataConfigurationName` property" instead of
  "1.8.20: report a warning".
* Use one list of cycle steps per entry. If an entry needs two cycles, split it into two entries.
* Include instructions on how to revert to the previous behavior if such an option exists.

## The list of issues to take into account

### Language

For the Language section, use the following YouTrack query:
`https://youtrack.jetbrains.com/issues/KTLC?q=New%20behavior%20since:%20<kotlin-release>%20%20%23Approved`

Change `<kotlin-release>` to the necessary release, for example
`https://youtrack.jetbrains.com/issues/KTLC?q=New%20behavior%20since:%202.5.0%20%20%23Approved`

Take the information for the compatibility guide entries from the YouTrack issue descriptions.

The Language section is not limited to the issues from this query. It can also contain compiler and platform changes
that come from other YouTrack issues, for example `Compiler`, `Kotlin/JVM`, and `Kotlin/Native` issues. In the
compatibility guide for Kotlin 2.5.0, such entries are, for example, `KT-86131` about the `-language-version`
compiler option, `KTLC-377` about Java declarations in Kotlin/JVM, and `KT-61582` about a Kotlin/Native compiler
option.

Consider such an issue for the Language section when both of these are true:

* The issue has the necessary release in the `Planned for` or `Available in` field, or in a similar target version
  field, for example `Fix versions`.
* The issue has a comment with the filled-in template "Request compatibility guide documentation" or
  "[Request compatibility guide documentation]". Use only the information from these comments for the entries.

To decide between the `Language` and the `Tools` sections, use the nature of the change, not the component:

* Changes in the language, in the compiler options, and in the behavior of Kotlin/JVM and Kotlin/Native go to the
  `Language` section.
* Changes in the build tools, for example in the Kotlin Gradle plugin, Maven, or the Build tools API, go to the
  `Tools` section. Changes in the environment that the build needs, for example the minimum runtime JDK version of
  the compiler, also go to the `Tools` section.

### Tools

For the Tools section, use the subtasks of the parent meta issue dedicated to this release, for example
`KT-84247 Update Kotlin Gradle plugin deprecations before 2.5.0 release`.

Of all the subtasks, consider only those with a comment containing the filled-in template
"Request compatibility guide documentation" or "[Request compatibility guide documentation]".

Use only the information from these comments for the compatibility guide entries.

#### Build tools API

Build tools API entries are part of the `Tools` section of the guide, not a separate section.

For these entries, use the subtasks of the parent meta issue dedicated to this release, for example
`KT-83887 Update BTA deprecations before 2.5.0`.

Of all the subtasks, consider only those with a comment containing the filled-in template
"Request compatibility guide documentation" or "[Request compatibility guide documentation]".

Use only the information from these comments for the compatibility guide entries.

### Standard library

For the Standard library section, use the following YouTrack query:
`https://youtrack.jetbrains.com/issues?q=tag:%20%7BKotlin%20to%20be%20documented%7D%20and%20tag:%20Libraries%20and%20%28Planned%20for:%20<kotlin-release>*%20or%20Available%20in:%20<kotlin-release>*%29%20`

Change `<kotlin-release>` to the necessary release, for example
`https://youtrack.jetbrains.com/issues?q=tag:%20%7BKotlin%20to%20be%20documented%7D%20and%20tag:%20Libraries%20and%20%28Planned%20for:%202.5.0*%20or%20Available%20in:%202.5.0*%29%20`

Of all the issues, consider only issues that have a comment with the filled-in template
"Request compatibility guide documentation" or "[Request compatibility guide documentation]".

Use only the information from these comments for the compatibility guide entries.

## Before you finish

Do not create a pull request or merge any changes.
