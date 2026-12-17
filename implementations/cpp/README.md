# nederland-identiteitskaart-nummer-with-cpp

Validate the **National Identity Card Number** of **Netherlands** — Identiteitskaart-nummer (Nederland) — in C++.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The C++ twin of the Rust crate [`nederland-identiteitskaart-nummer`](https://github.com/publicprojects-io/nederland-identiteitskaart-nummer/tree/main/implementations/rust): same rules, same results.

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

The library is a single header, `include/publicprojects/nederland_identiteitskaart_nummer.hpp`: copy it into your
project, or let CMake fetch it and link the target `publicprojects::nederland_identiteitskaart_nummer`:

```cmake
include(FetchContent)
FetchContent_Declare(nederland_identiteitskaart_nummer
  GIT_REPOSITORY https://github.com/publicprojects-io/nederland-identiteitskaart-nummer.git
  GIT_TAG implementations/cpp/v0.1.0
  SOURCE_SUBDIR implementations/cpp)
FetchContent_MakeAvailable(nederland_identiteitskaart_nummer)
target_link_libraries(your_target PRIVATE publicprojects::nederland_identiteitskaart_nummer)
```

After `cmake --install`, `find_package(nederland_identiteitskaart_nummer CONFIG REQUIRED)` provides the same target.

The library needs C++17 or later and only the standard library. Include it as `#include <publicprojects/nederland_identiteitskaart_nummer.hpp>`; everything is in the namespace `publicprojects::nederland_identiteitskaart_nummer`, so it can be used alongside the other identifier libraries of this family.

## Quick start

```cpp
#include <publicprojects/nederland_identiteitskaart_nummer.hpp>

namespace id = publicprojects::nederland_identiteitskaart_nummer;

// A well-formed value passes.
id::validate("IZR123456"); // std::nullopt
id::is_valid("IZR123456"); // true

// A malformed value fails with the rule it broke.
id::validate("§ZR123456"); // id::error_kind::characters
```

## Tutorial

### 1. Validate what the user typed

```cpp
#include <publicprojects/nederland_identiteitskaart_nummer.hpp>

#include <cassert>
#include <string>
#include <string_view>
#include <vector>

namespace id = publicprojects::nederland_identiteitskaart_nummer;

int main() {
    const std::string typed = "IZR123456";
    if (const auto error = id::validate(typed); !error) {
        // No rule is broken: accept the value.
    }
    assert(id::is_valid(typed));
}
```

### 2. Tell the user what is wrong

```cpp
#include <publicprojects/nederland_identiteitskaart_nummer.hpp>

#include <cassert>
#include <string>
#include <string_view>
#include <vector>

namespace id = publicprojects::nederland_identiteitskaart_nummer;

int main() {
    const auto message = [](id::error_kind error) -> std::string_view {
        switch (error) {
        case id::error_kind::characters:
            return "This number contains characters that are not allowed.";
        case id::error_kind::length:
            return "This number has the wrong number of characters.";
        case id::error_kind::checksum:
            return "This number looks mistyped: its check digit does not match.";
        case id::error_kind::date:
            return "The date of birth in this number is not a real date.";
        case id::error_kind::structure:
            return "This number does not follow the issuing rules.";
        }
        return "This number is not valid.";
    };

    const auto error = id::validate("§ZR123456");
    assert(error && message(*error) == "This number contains characters that are not allowed.");
}
```

### 3. Keep the validated value

```cpp
#include <publicprojects/nederland_identiteitskaart_nummer.hpp>

#include <cassert>
#include <string>
#include <string_view>
#include <vector>

namespace id = publicprojects::nederland_identiteitskaart_nummer;

int main() {
    const id::identifier parsed = id::identifier::parse("IZR123456");
    assert(parsed.value() == "IZR123456");
    assert(parsed.value().size() == 9);
}
```

### 4. Normalize before storing

```cpp
#include <publicprojects/nederland_identiteitskaart_nummer.hpp>

#include <cassert>
#include <string>
#include <string_view>
#include <vector>

namespace id = publicprojects::nederland_identiteitskaart_nummer;

int main() {
    assert(id::compact("IZR123456") == "IZR123456");
}
```

### 5. Check many values at once

```cpp
#include <publicprojects/nederland_identiteitskaart_nummer.hpp>

#include <cassert>
#include <string>
#include <string_view>
#include <vector>

namespace id = publicprojects::nederland_identiteitskaart_nummer;

int main() {
    const std::vector<std::string> inputs = {"IZR123456", "§ZR123456", ""};
    std::vector<std::string> accepted;
    int problems = 0;
    for (const std::string& value : inputs) {
        if (id::is_valid(value)) {
            accepted.push_back(value);
        } else {
            ++problems;
        }
    }
    assert(accepted.size() == 1 && accepted[0] == "IZR123456");
    assert(problems == 2);
}
```

### 6. Catch an invalid value

```cpp
#include <publicprojects/nederland_identiteitskaart_nummer.hpp>

#include <cassert>
#include <string>
#include <string_view>
#include <vector>

namespace id = publicprojects::nederland_identiteitskaart_nummer;

int main() {
    try {
        static_cast<void>(id::identifier::parse("§ZR123456"));
        assert(false && "parse accepted an invalid value");
    } catch (const id::identifier_error& e) {
        assert(e.kind() == id::error_kind::characters);
        assert(std::string_view(e.what()) == "characters that cannot appear in this identifier");
    }
    assert(!id::identifier::try_parse("§ZR123456"));
}
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `IZR123456` | `std::nullopt` |
| `IZR12345` | `error_kind::length` |
| `0ZR123456` | `error_kind::structure` |
| `§ZR123456` | `error_kind::characters` |

## Format

9 characters following the same format as the passport number; 'O' is disallowed but '0' is permitted.

## Validation rules

Nine upper-case characters in the passport-number layout: two letters, six letters or digits, and a digit. The letter O is never used (the digit 0 is). No check digit is published.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `error_kind::characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§ZR123456` |
| `error_kind::length` | too few or too many characters once separators are removed | `IZR12345` |
| `error_kind::structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `0ZR123456` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `validate(std::string_view) -> std::optional<error_kind>` | Check a value; on failure, name the rule it broke. |
| `is_valid(std::string_view) -> bool` | Check a value when only yes or no matters. |
| `compact(std::string_view) -> std::string` | The normalized form that is validated and stored. |
| `identifier` | A validated value: `parse` (throws), `try_parse` (returns `std::optional`), `value`, `==`, `!=`, `<`, `<=`, `>`, `>=`, `std::hash`. |
| `error_kind` | `characters`, `length`, `checksum`, `date`, `structure`; `describe(error_kind)` gives a fixed description. |
| `identifier_error` | Thrown by `identifier::parse`; derives from `std::invalid_argument`; `kind()` names the rule broken. |

Every function is total over strings: only `identifier::parse` throws, and only `identifier_error` (or `std::bad_alloc`). The input is read as bytes, as Rust reads a `&str`; UTF-8 is expected but never required. Full documentation is in the header's Doxygen comments.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Doxygen comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Header-only.** One header, no dependencies beyond the C++17 standard library, no macros, no global state; private helpers live in the namespace `detail`.
- **Strict.** Built and tested with `-Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion -Wshadow`, and again under AddressSanitizer and UndefinedBehaviorSanitizer; byte-level ASCII tests that never consult the locale, as the Rust crate's.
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
make test   # strict warnings, then AddressSanitizer and UBSan; unit tests, worked examples and the README examples
cmake -S . -B build/cmake && cmake --build build/cmake && ctest --test-dir build/cmake
```

## References

- [Dutch identity card](https://en.wikipedia.org/wiki/Dutch_identity_card)
- [Specification](spec/index.md)
- Lily Design System `nederland-identiteitskaart-nummer-input` and `nederland-identiteitskaart-nummer-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
