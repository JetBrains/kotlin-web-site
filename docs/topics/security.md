[//]: # (title: Security)

<show-structure depth="1"/>

We do our best to make sure our products are free of security vulnerabilities. To reduce the risk of introducing a vulnerability,
you can follow these best practices: 

* Always use the latest Kotlin release. For security purposes, we sign our releases published on [Maven Central](https://central.sonatype.com/search?q=g:org.jetbrains.kotlin) 
with these PGP keys:

  * UID: **Kotlin Release &lt;<kt-a@jetbrains.com>&gt;**
  * Fingerprint: **2FBA 29D0 8D2E 25EE 84C1 32C3 0729 A0AF F899 9A87**
  * Key size: **RSA 3072**

* Use the latest versions of your application's dependencies. If you need to use a specific version of a dependency, 
periodically check if any new security vulnerabilities have been discovered. You can follow 
[the guidelines from GitHub](https://docs.github.com/en/code-security) 
or browse known vulnerabilities in the [CVE base](https://cve.mitre.org/cgi-bin/cvekey.cgi?keyword=kotlin).

Starting with Kotlin 2.4.0, the Kotlin standard library for the JVM has an 18-month support window for each release line. 
Language releases (2._x_._0_) and the following tooling releases (2._x_._20_) belong to the same release line (2._x_).
To learn more about how we handle security vulnerabilities in the standard library for the JVM, see [Standard library security support](releases.md#standard-library-security-support).

We always want to hear about any security issues you find. To report vulnerabilities that you discover in Kotlin,
post a message directly to our [issue tracker](https://youtrack.jetbrains.com/newIssue?project=KT&c=Type%20Security%20Problem) or send us an [email](mailto:security@jetbrains.com). 

For more information on how our responsible disclosure process works, see the [JetBrains Coordinated Disclosure Policy](https://www.jetbrains.com/legal/docs/terms/coordinated-disclosure/).

## kotlinx libraries

In addition to Kotlin itself, we publish the kotlinx libraries, such as [kotlinx.coroutines](https://github.com/kotlin/kotlinx.coroutines) and [kotlinx.serialization](https://github.com/Kotlin/kotlinx.serialization),
to [Maven Central](https://central.sonatype.com/search?q=g:org.jetbrains.kotlinx) under the `org.jetbrains.kotlinx` group ID.
Latest versions publications are signed with a separate PGP key, which is available on public keyservers:

* UID: **Kotlin Libraries Release &lt;kt-libraries@jetbrains.com&gt;**
* Fingerprint: **BC90 0CD2 FC9A 9D90 6ECB A48B E382 2B59 020A 349D**
* Key size: **RSA 3072**

Each library has its own documentation. For security information specific to a library, such as supported versions or known issues,
check that library's documentation and repository.

## Kotlin security FAQ: Protobuf vulnerabilities in Kotlin artifacts
<!-- Separate when another entry added  -->

### Why do security scanners report Protobuf vulnerabilities in Kotlin artifacts?

Some Kotlin artifacts bundle Kotlin's modified fork of `protobuf-javalite` 2.6.1. As a result, security scanners may report
CVEs associated with this Protobuf version.

Two of these CVEs affect Kotlin. Both require attacker-controlled classes on the classpath and can slow down metadata parsing,
resulting in a denial of service.

Other commonly reported Protobuf CVEs affect code that Kotlin doesn't use or are already fixed in Kotlin's fork.

### Which Protobuf CVEs currently affect Kotlin?

* [CVE-2022-3171](https://nvd.nist.gov/vuln/detail/CVE-2022-3171)
* [CVE-2022-3510](https://nvd.nist.gov/vuln/detail/CVE-2022-3510)

Both vulnerabilities require attacker-controlled classes on the classpath. An attacker can cause the Protobuf parser
to spend excessive time parsing metadata, resulting in a denial of service. 

Neither vulnerability leads to data corruption, remote code execution, or other types of security compromise.

**Workaround:** Avoid using untrusted classes as dependencies.

### Which reported Protobuf CVEs _don't _ currently affect Kotlin?

* [CVE-2024-7254](https://nvd.nist.gov/vuln/detail/CVE-2024-7254) was fixed in Kotlin's Protobuf fork in Kotlin 2.3 (see [KT-80597](https://youtrack.jetbrains.com/issue/KT-80597)).
  Security scanners may still report this CVE for the fixed copy. Some artifacts still depend on an older version of 
  `kotlin-reflect` that is affected. See [Are there any other known problems?](#are-there-any-other-known-problems).
* [CVE-2022-3509](https://nvd.nist.gov/vuln/detail/CVE-2022-3509) doesn't affect Kotlin because Kotlin doesn't use the affected text-format parser.
* [CVE-2021-22569](https://nvd.nist.gov/vuln/detail/CVE-2021-22569) doesn't affect Kotlin.
  The `kotlin-compiler` and `kotlin-compiler-embeddable` artifacts bundle the full `protobuf-java`
  library for tests only. Compiler code can't reach it.
* [CVE-2015-5237](https://nvd.nist.gov/vuln/detail/CVE-2015-5237) and [CVE-2021-22570](https://nvd.nist.gov/vuln/detail/CVE-2021-22570) affect only C++ code and therefore don't affect Kotlin.

### Why can't Kotlin update Protobuf to a newer version?

Updating Protobuf requires significant compatibility and implementation changes. For technical details,
see [the explanation in KT-74258](https://youtrack.jetbrains.com/issue/KT-74258/IR-Bump-Protobuf-compiler-version#focus=Change-27-12595819.0-0).

The long-term plan is to replace the Protobuf dependency in the compiler, `kotlin-reflect`, and `kotlin-metadata-jvm` 
with a custom generator optimized for Kotlin's use cases. Follow these YouTrack issues to get the latest updates on this work:

* [KT-80594: Implement a custom protobuf generator](https://youtrack.jetbrains.com/issue/KT-80594)
* [KT-80595: Implement an optimized protobuf generator for metadata](https://youtrack.jetbrains.com/issue/KT-80595)

### Which Kotlin artifacts bundle Protobuf?

The following artifacts bundle Kotlin's modified fork of `protobuf-javalite` 2.6.1:

* `kotlin-compiler`
* `kotlin-reflect`
* `kotlin-metadata-jvm`
* `kotlin-build-tools-impl`
* `kotlin-compiler-embeddable`
* `kotlin-klib-commonizer-embeddable`

The `kotlin-compiler` and `kotlin-compiler-embeddable` artifacts also bundle the full `protobuf-java` library for tests.
Compiler code can't reach this library. Production code uses only `protobuf-javalite`.

### Are there any other known problems?

Several Kotlin artifacts, including versions 2.4.21 and 2.5.0, depend on `kotlin-reflect:1.6.10`. 
These include `kotlin-compiler`, `kotlin-compiler-embeddable`, `kotlin-daemon`, `kotlin-main-kts`, and scripting artifacts.

This version of `kotlin-reflect` is affected by [CVE-2024-7254](https://nvd.nist.gov/vuln/detail/CVE-2024-7254).
Exploitation requires attacker-controlled classes on the classpath.

**Workaround:** If your project embeds the Kotlin compiler or uses Kotlin scripting through `kotlin-main-kts` or JSR-223,
add an explicit dependency on `kotlin-reflect` version 2.3 or later.
