# nederland-identiteitskaart-nummer-with-java

Validate the **National Identity Card Number** of **Netherlands** — Identiteitskaart-nummer (Nederland) — in Java.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Java twin of the Rust crate [`nederland-identiteitskaart-nummer`](https://github.com/publicprojects-io/nederland-identiteitskaart-nummer/tree/main/implementations/rust): same rules, same results.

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

Maven:

```xml
<dependency>
  <groupId>io.publicprojects</groupId>
  <artifactId>nederland-identiteitskaart-nummer-with-java</artifactId>
  <version>0.1.0</version>
</dependency>
```

Gradle:

```kotlin
implementation("io.publicprojects:nederland-identiteitskaart-nummer-with-java:0.1.0")
```

The package needs Java 17 or later. Its Java package is `io.publicprojects.nederland_identiteitskaart_nummer` (the JPMS module has the same name), so it can be used alongside the other identifier packages of this family.

## Quick start

```java
import io.publicprojects.nederland_identiteitskaart_nummer.NederlandIdentiteitskaartNummer;

// A well-formed value passes.
NederlandIdentiteitskaartNummer.validate("IZR123456"); // Optional.empty
NederlandIdentiteitskaartNummer.isValid("IZR123456"); // true

// A malformed value fails with the rule it broke.
NederlandIdentiteitskaartNummer.validate("\u00a7ZR123456"); // Optional[CHARACTERS]
```

## Tutorial

### 1. Validate what the user typed

```java
import io.publicprojects.nederland_identiteitskaart_nummer.NederlandIdentiteitskaartNummer;
import io.publicprojects.nederland_identiteitskaart_nummer.ErrorKind;
import io.publicprojects.nederland_identiteitskaart_nummer.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

String typed = "IZR123456";
if (NederlandIdentiteitskaartNummer.validate(typed).isEmpty()) {
    // Accept the value.
}
assertTrue(NederlandIdentiteitskaartNummer.isValid(typed));
```

### 2. Tell the user what is wrong

```java
import io.publicprojects.nederland_identiteitskaart_nummer.NederlandIdentiteitskaartNummer;
import io.publicprojects.nederland_identiteitskaart_nummer.ErrorKind;
import io.publicprojects.nederland_identiteitskaart_nummer.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

java.util.function.Function<ErrorKind, String> message = error -> switch (error) {
        case CHARACTERS -> "This number contains characters that are not allowed.";
        case LENGTH -> "This number has the wrong number of characters.";
        case CHECKSUM -> "This number looks mistyped: its check digit does not match.";
        case DATE -> "The date of birth in this number is not a real date.";
        case STRUCTURE -> "This number does not follow the issuing rules.";
};

Optional<ErrorKind> error = NederlandIdentiteitskaartNummer.validate("\u00a7ZR123456");
assertEquals("This number contains characters that are not allowed.", error.map(message).orElse(""));
```

### 3. Keep the validated value

```java
import io.publicprojects.nederland_identiteitskaart_nummer.NederlandIdentiteitskaartNummer;
import io.publicprojects.nederland_identiteitskaart_nummer.ErrorKind;
import io.publicprojects.nederland_identiteitskaart_nummer.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

NederlandIdentiteitskaartNummer id = NederlandIdentiteitskaartNummer.parse("IZR123456");
assertEquals("IZR123456", id.value());
assertEquals("stored 9 characters", "stored " + id.value().length() + " characters");
```

### 4. Normalize before storing

```java
import io.publicprojects.nederland_identiteitskaart_nummer.NederlandIdentiteitskaartNummer;
import io.publicprojects.nederland_identiteitskaart_nummer.ErrorKind;
import io.publicprojects.nederland_identiteitskaart_nummer.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

assertEquals("IZR123456", NederlandIdentiteitskaartNummer.compact("IZR123456"));
```

### 5. Check many values at once

```java
import io.publicprojects.nederland_identiteitskaart_nummer.NederlandIdentiteitskaartNummer;
import io.publicprojects.nederland_identiteitskaart_nummer.ErrorKind;
import io.publicprojects.nederland_identiteitskaart_nummer.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

List<String> inputs = List.of("IZR123456", "\u00a7ZR123456", "");
List<String> accepted = inputs.stream().filter(NederlandIdentiteitskaartNummer::isValid).toList();
assertEquals(List.of("IZR123456"), accepted);

long problems = inputs.stream().map(NederlandIdentiteitskaartNummer::validate).filter(Optional::isPresent).count();
assertEquals(2, problems);
```

### 6. Catch an invalid value

```java
import io.publicprojects.nederland_identiteitskaart_nummer.NederlandIdentiteitskaartNummer;
import io.publicprojects.nederland_identiteitskaart_nummer.ErrorKind;
import io.publicprojects.nederland_identiteitskaart_nummer.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

IdentifierException thrown = assertThrows(IdentifierException.class, () -> NederlandIdentiteitskaartNummer.parse("\u00a7ZR123456"));
assertEquals(ErrorKind.CHARACTERS, thrown.kind());
assertTrue(NederlandIdentiteitskaartNummer.tryParse("\u00a7ZR123456").isEmpty());
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `IZR123456` | `Optional.empty()` |
| `IZR12345` | `Optional.of(ErrorKind.LENGTH)` |
| `0ZR123456` | `Optional.of(ErrorKind.STRUCTURE)` |
| `§ZR123456` | `Optional.of(ErrorKind.CHARACTERS)` |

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
| `NederlandIdentiteitskaartNummer.validate(String) : Optional<ErrorKind>` | Check a value; on failure, name the rule it broke. |
| `NederlandIdentiteitskaartNummer.isValid(String) : boolean` | Check a value when only yes or no matters. |
| `NederlandIdentiteitskaartNummer.compact(String) : String` | The normalized form that is validated and stored. |
| `NederlandIdentiteitskaartNummer` | A validated value: `parse` (throws), `tryParse` (returns `Optional`), `value`, `toString`, `equals`, `hashCode`, `compareTo`. |
| `ErrorKind` | `CHARACTERS`, `LENGTH`, `CHECKSUM`, `DATE`, `STRUCTURE`; `description()` gives a fixed description. |
| `IdentifierException` | Thrown by `parse`; `kind()` names the rule. Extends `IllegalArgumentException`. |

A null string is a programming error, not invalid data: every method throws `NullPointerException` for it. Full documentation is in the Javadoc.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Javadoc and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Compiled with `-Xlint:all -Werror`; the class is final and immutable.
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
mvn verify        # compile with all lint warnings as errors, then run the tests
mvn javadoc:javadoc
```

## References

- [Dutch identity card](https://en.wikipedia.org/wiki/Dutch_identity_card)
- [Specification](spec/index.md)
- Lily Design System `nederland-identiteitskaart-nummer-input` and `nederland-identiteitskaart-nummer-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
