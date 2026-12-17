# nederland-identiteitskaart-nummer-with-kotlin

Validate the **National Identity Card Number** of **Netherlands** — Identiteitskaart-nummer (Nederland) — in Kotlin.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Kotlin twin of the Rust crate [`nederland-identiteitskaart-nummer`](https://github.com/publicprojects-io/nederland-identiteitskaart-nummer/tree/main/implementations/rust): same rules, same results.

## Introduction

Nine characters: positions 1 and 2 are uppercase letters [A-Z] except O; positions 3–8 are alphanumeric [A-Z][0-9] except the letter O; position 9 is a digit [0-9]. The character O is disallowed (to avoid confusion with 0), but the digit 0 is allowed.

**Where to find it:** Dutch national identity card (Nederlandse identiteitskaart), printed on the front of the card and in the machine-readable zone.

| | |
|---|---|
| Country | Netherlands (Nederland), ISO 3166 code `NL` |
| Identifier | National Identity Card Number |
| Native name | Identiteitskaart-nummer |
| Check digit | none published; format rules only |

People mistype identifiers. A check digit, where the scheme has one, catches most single-digit
mistakes and swapped neighbours; format and date rules catch much of the rest. Validating at
the point of entry turns a silent data-quality problem into an immediate, specific message.

Validation is not verification. A valid value is well formed; only the issuing authority can say
whether it was issued, and to whom.

## Installation

Gradle (Kotlin DSL):

```kotlin
implementation("io.publicprojects:nederland-identiteitskaart-nummer-with-kotlin:0.1.1")
```

Maven:

```xml
<dependency>
  <groupId>io.publicprojects</groupId>
  <artifactId>nederland-identiteitskaart-nummer-with-kotlin</artifactId>
  <version>0.1.1</version>
</dependency>
```

The package targets the JVM, Java 17 or later, and its only runtime dependency is the Kotlin standard library. Its Kotlin package is `io.publicprojects.nederland_identiteitskaart_nummer`, so it can be used alongside the other identifier packages of this family. It is usable from Java too: the companion functions are `@JvmStatic`.

## Quick start

```kotlin
import io.publicprojects.nederland_identiteitskaart_nummer.NederlandIdentiteitskaartNummer

// A well-formed value passes.
NederlandIdentiteitskaartNummer.validate("IZR123456") // null
NederlandIdentiteitskaartNummer.isValid("IZR123456") // true

// A malformed value fails with the rule it broke.
NederlandIdentiteitskaartNummer.validate("\u00a7ZR123456") // ErrorKind.CHARACTERS
```

## Tutorial

### 1. Validate what the user typed

```kotlin
import io.publicprojects.nederland_identiteitskaart_nummer.NederlandIdentiteitskaartNummer
import io.publicprojects.nederland_identiteitskaart_nummer.ErrorKind
import io.publicprojects.nederland_identiteitskaart_nummer.IdentifierException
import kotlin.test.*

val typed = "IZR123456"
if (NederlandIdentiteitskaartNummer.validate(typed) == null) {
    // Accept the value.
}
assertTrue(NederlandIdentiteitskaartNummer.isValid(typed))
```

### 2. Tell the user what is wrong

```kotlin
import io.publicprojects.nederland_identiteitskaart_nummer.NederlandIdentiteitskaartNummer
import io.publicprojects.nederland_identiteitskaart_nummer.ErrorKind
import io.publicprojects.nederland_identiteitskaart_nummer.IdentifierException
import kotlin.test.*

fun message(error: ErrorKind): String = when (error) {
    ErrorKind.CHARACTERS -> "This number contains characters that are not allowed."
    ErrorKind.LENGTH -> "This number has the wrong number of characters."
    ErrorKind.CHECKSUM -> "This number looks mistyped: its check digit does not match."
    ErrorKind.DATE -> "The date of birth in this number is not a real date."
    ErrorKind.STRUCTURE -> "This number does not follow the issuing rules."
}

val error = NederlandIdentiteitskaartNummer.validate("\u00a7ZR123456")
assertEquals("This number contains characters that are not allowed.", error?.let { message(it) })
```

### 3. Keep the validated value

```kotlin
import io.publicprojects.nederland_identiteitskaart_nummer.NederlandIdentiteitskaartNummer
import io.publicprojects.nederland_identiteitskaart_nummer.ErrorKind
import io.publicprojects.nederland_identiteitskaart_nummer.IdentifierException
import kotlin.test.*

val id = NederlandIdentiteitskaartNummer.parse("IZR123456")
assertEquals("IZR123456", id.value)
assertEquals("stored 9 characters", "stored ${id.value.length} characters")
```

### 4. Normalize before storing

```kotlin
import io.publicprojects.nederland_identiteitskaart_nummer.NederlandIdentiteitskaartNummer
import io.publicprojects.nederland_identiteitskaart_nummer.ErrorKind
import io.publicprojects.nederland_identiteitskaart_nummer.IdentifierException
import kotlin.test.*

assertEquals("IZR123456", NederlandIdentiteitskaartNummer.compact("IZR123456"))
```

### 5. Check many values at once

```kotlin
import io.publicprojects.nederland_identiteitskaart_nummer.NederlandIdentiteitskaartNummer
import io.publicprojects.nederland_identiteitskaart_nummer.ErrorKind
import io.publicprojects.nederland_identiteitskaart_nummer.IdentifierException
import kotlin.test.*

val inputs = listOf("IZR123456", "\u00a7ZR123456", "")
val accepted = inputs.filter { NederlandIdentiteitskaartNummer.isValid(it) }
assertEquals(listOf("IZR123456"), accepted)

val problems = inputs.mapNotNull { NederlandIdentiteitskaartNummer.validate(it) }
assertEquals(2, problems.size)
```

### 6. Catch an invalid value

```kotlin
import io.publicprojects.nederland_identiteitskaart_nummer.NederlandIdentiteitskaartNummer
import io.publicprojects.nederland_identiteitskaart_nummer.ErrorKind
import io.publicprojects.nederland_identiteitskaart_nummer.IdentifierException
import kotlin.test.*

val thrown = assertFailsWith<IdentifierException> { NederlandIdentiteitskaartNummer.parse("\u00a7ZR123456") }
assertEquals(ErrorKind.CHARACTERS, thrown.kind)
assertNull(NederlandIdentiteitskaartNummer.parseOrNull("\u00a7ZR123456"))
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `IZR123456` | `null` |
| `IZR12345` | `ErrorKind.LENGTH` |
| `0ZR123456` | `ErrorKind.STRUCTURE` |
| `§ZR123456` | `ErrorKind.CHARACTERS` |

## Format

9 characters following the same format as the passport number; 'O' is disallowed but '0' is permitted.

## Validation rules

Nine upper-case characters in the passport-number layout: two letters, six letters or digits, and a digit. The letter O is never used (the digit 0 is). No check digit is published.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `ErrorKind.CHARACTERS` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§ZR123456` |
| `ErrorKind.LENGTH` | too few or too many characters once separators are removed | `IZR12345` |
| `ErrorKind.STRUCTURE` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `0ZR123456` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `NederlandIdentiteitskaartNummer.validate(value: String): ErrorKind?` | Check a value; on failure, name the rule it broke (`null` means valid). |
| `NederlandIdentiteitskaartNummer.isValid(value: String): Boolean` | Check a value when only yes or no matters. |
| `NederlandIdentiteitskaartNummer.compact(value: String): String` | The normalized form that is validated and stored. |
| `NederlandIdentiteitskaartNummer` | A validated value: `parse` (throws), `parseOrNull`, `value`, `toString`, `equals`, `hashCode`, `compareTo`. |
| `ErrorKind` | `CHARACTERS`, `LENGTH`, `CHECKSUM`, `DATE`, `STRUCTURE`; `description` gives a fixed description. |
| `IdentifierException` | Thrown by `parse`; `kind` names the rule. Extends `IllegalArgumentException`. |

Parameters are non-null `String`s; a Java caller passing null gets a `NullPointerException`, a programming error rather than invalid data. Full documentation is in the KDoc.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the KDoc and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Compiled with all warnings as errors; `NederlandIdentiteitskaartNummer` is a final, immutable class (a plain class rather than a value class, so that Java callers see ordinary, unmangled method names).
- **Same as Rust.** Results match the Rust crate `nederland-identiteitskaart-nummer` for every input.

## Privacy and security

A national identifier is personal data, and in many countries a sensitive one. Validate it where
it is entered; store it only where it is needed; keep it out of logs, URLs, analytics and error
messages. This package never logs, stores or transmits anything, and its errors carry no part
of the input.

## Limitations

- A valid value is well formed, not necessarily issued, current or belonging to the person who
  presents it. Only the issuing authority can confirm that.
- Only published rules are applied. This scheme publishes no check-digit algorithm, so format rules are all that can be checked.
- Rules follow the scheme as documented in the references below; issuing practice can change.

## Development

```sh
mvn verify        # compile with all warnings (and -Wextra checks) as errors, then run the tests
```

## References

- [Dutch identity card](https://en.wikipedia.org/wiki/Dutch_identity_card)
- [Specification](spec/index.md)
- Lily Design System `nederland-identiteitskaart-nummer-input` and `nederland-identiteitskaart-nummer-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
