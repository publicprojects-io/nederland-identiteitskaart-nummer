# nederland-identiteitskaart-nummer-with-go

Validate the **National Identity Card Number** of **Netherlands** — Identiteitskaart-nummer (Nederland) — in Go.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Go twin of the Rust crate [`nederland-identiteitskaart-nummer`](https://github.com/publicprojects-io/nederland-identiteitskaart-nummer/tree/main/implementations/rust): same rules, same results.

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

```sh
go get github.com/publicprojects-io/nederland-identiteitskaart-nummer/implementations/go
```

The module needs Go 1.22 or later. Import it as `nederland_identiteitskaart_nummer "github.com/publicprojects-io/nederland-identiteitskaart-nummer/implementations/go"`.

## Quick start

```go
// A well-formed value passes.
nederland_identiteitskaart_nummer.Validate("IZR123456") // nil
nederland_identiteitskaart_nummer.IsValid("IZR123456") // true

// A malformed value fails with the rule it broke.
errors.Is(nederland_identiteitskaart_nummer.Validate("§ZR123456"), nederland_identiteitskaart_nummer.Characters) // true
```

## Tutorial

### 1. Validate what the user typed

```go
package main

import (
	"fmt"

	nederland_identiteitskaart_nummer "github.com/publicprojects-io/nederland-identiteitskaart-nummer/implementations/go"
)

func main() {
	typed := "IZR123456"
	if err := nederland_identiteitskaart_nummer.Validate(typed); err == nil {
		// Accept the value.
		fmt.Println("accepted")
	}
	// Output:
	// accepted
}
```

### 2. Tell the user what is wrong

```go
package main

import (
	"errors"
	"fmt"

	nederland_identiteitskaart_nummer "github.com/publicprojects-io/nederland-identiteitskaart-nummer/implementations/go"
)

func main() {
	message := func(err error) string {
		switch {
		case errors.Is(err, nederland_identiteitskaart_nummer.Characters):
			return "This number contains characters that are not allowed."
		case errors.Is(err, nederland_identiteitskaart_nummer.Length):
			return "This number has the wrong number of characters."
		case errors.Is(err, nederland_identiteitskaart_nummer.Checksum):
			return "This number looks mistyped: its check digit does not match."
		case errors.Is(err, nederland_identiteitskaart_nummer.Date):
			return "The date of birth in this number is not a real date."
		case errors.Is(err, nederland_identiteitskaart_nummer.Structure):
			return "This number does not follow the issuing rules."
		}
		return "This number is not valid."
	}

	fmt.Println(message(nederland_identiteitskaart_nummer.Validate("§ZR123456")))
	// Output:
	// This number contains characters that are not allowed.
}
```

### 3. Keep the validated value

```go
package main

import (
	"fmt"

	nederland_identiteitskaart_nummer "github.com/publicprojects-io/nederland-identiteitskaart-nummer/implementations/go"
)

func main() {
	id, err := nederland_identiteitskaart_nummer.Parse("IZR123456")
	if err != nil {
		panic(err)
	}
	fmt.Println(id)
	fmt.Printf("stored %d characters\n", len(id.String()))
	// Output:
	// IZR123456
	// stored 9 characters
}
```

### 4. Normalize before storing

```go
package main

import (
	"fmt"

	nederland_identiteitskaart_nummer "github.com/publicprojects-io/nederland-identiteitskaart-nummer/implementations/go"
)

func main() {
	fmt.Println(nederland_identiteitskaart_nummer.Compact("IZR123456"))
	// Output:
	// IZR123456
}
```

### 5. Check many values at once

```go
package main

import (
	"fmt"

	nederland_identiteitskaart_nummer "github.com/publicprojects-io/nederland-identiteitskaart-nummer/implementations/go"
)

func main() {
	inputs := []string{"IZR123456", "§ZR123456", ""}
	var accepted []string
	problems := 0
	for _, value := range inputs {
		if nederland_identiteitskaart_nummer.IsValid(value) {
			accepted = append(accepted, value)
		} else {
			problems++
		}
	}
	fmt.Println(len(accepted), problems)
	// Output:
	// 1 2
}
```

### 6. Catch an invalid value

```go
package main

import (
	"errors"
	"fmt"

	nederland_identiteitskaart_nummer "github.com/publicprojects-io/nederland-identiteitskaart-nummer/implementations/go"
)

func main() {
	_, err := nederland_identiteitskaart_nummer.Parse("§ZR123456")
	var kind nederland_identiteitskaart_nummer.ErrorKind
	fmt.Println(errors.As(err, &kind), kind == nederland_identiteitskaart_nummer.Characters)
	fmt.Println(err)
	// Output:
	// true true
	// characters that cannot appear in this identifier
}
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `IZR123456` | `nil` |
| `IZR12345` | `nederland_identiteitskaart_nummer.Length` |
| `0ZR123456` | `nederland_identiteitskaart_nummer.Structure` |
| `§ZR123456` | `nederland_identiteitskaart_nummer.Characters` |

## Format

9 characters following the same format as the passport number; 'O' is disallowed but '0' is permitted.

## Validation rules

Nine upper-case characters in the passport-number layout: two letters, six letters or digits, and a digit. The letter O is never used (the digit 0 is). No check digit is published.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§ZR123456` |
| `Length` | too few or too many characters once separators are removed | `IZR12345` |
| `Structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `0ZR123456` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `Validate(value string) error` | Check a value; on failure, return the `ErrorKind` of the rule it broke. |
| `IsValid(value string) bool` | Check a value when only yes or no matters. |
| `Compact(value string) string` | The normalized form that is validated and stored. |
| `NederlandIdentiteitskaartNummer` | A validated value: `Parse` (returns an error), `String`, `MarshalText`, `UnmarshalText`; comparable with `==`. |
| `ErrorKind` | `Characters`, `Length`, `Checksum`, `Date`, `Structure`; implements `error`, so `errors.Is` and `errors.As` work. |

Every exported function is total over strings: none panics. Full documentation is in the Go doc comments (`go doc`).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Go doc comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** `go vet` clean; byte-level ASCII tests, as the Rust crate's.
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
go test ./...   # unit tests, worked examples and the README examples
go vet ./...
```

## References

- [Dutch identity card](https://en.wikipedia.org/wiki/Dutch_identity_card)
- [Specification](spec/index.md)
- Lily Design System `nederland-identiteitskaart-nummer-input` and `nederland-identiteitskaart-nummer-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
