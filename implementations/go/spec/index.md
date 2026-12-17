# Spec: National Identity Card Number (Netherlands) — Go

- **Package**: `github.com/publicprojects-io/nederland-identiteitskaart-nummer/implementations/go`
- **Source**: [`nederland_identiteitskaart_nummer.go`](../nederland_identiteitskaart_nummer.go)
- **Status**: implemented
- **Twin**: the Rust crate `nederland-identiteitskaart-nummer`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `nederland-identiteitskaart-nummer` components and validator; [Dutch identity card](https://en.wikipedia.org/wiki/Dutch_identity_card)

This file is the contract for the package and the source of truth. Where the code, the
Go doc comments, the README or the tests disagree with it, this file wins: fix the other file, or
change this spec on purpose and bring the others, and the Rust twin, into line in the same change.

## Identifier

| | |
|---|---|
| Country | Netherlands (Nederland) |
| ISO 3166 code | `NL` |
| Identifier | National Identity Card Number |
| Native name | Identiteitskaart-nummer |
| Check digit | none published |

Nine characters: positions 1 and 2 are uppercase letters [A-Z] except O; positions 3–8 are alphanumeric [A-Z][0-9] except the letter O; position 9 is a digit [0-9]. The character O is disallowed (to avoid confusion with 0), but the digit 0 is allowed.

Where a person finds it: Dutch national identity card (Nederlandse identiteitskaart), printed on the front of the card and in the machine-readable zone.

## Format

9 characters following the same format as the passport number; 'O' is disallowed but '0' is permitted.

## Normalization

### `Compact(value string) string`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; never panics.
- Idempotent: `Compact(Compact(x)) == Compact(x)`.

| Input | `compact` |
|---|---|
| `IZR123456` | `IZR123456` |

## Contract

### `Validate(value string) error`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Nine upper-case characters in the passport-number layout: two letters, six letters or digits, and a digit. The letter O is never used (the digit 0 is). No check digit is published.
- The rules are tried in this order and the first broken is returned:

1. `Characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `Length`: too few or too many characters once separators are removed.
3. `Structure`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `nil` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `nil`, `Err(Error::K)` ↔ the `ErrorKind` constant `K`).

- `Validate` returns either `nil` or an `ErrorKind` value.
- `IsValid(x)` is true exactly when `Validate(x)` is nil.
- `Parse(x)` returns the error `e` exactly when `Validate(x)` returns `e`; otherwise a `NederlandIdentiteitskaartNummer` holding `Compact(x)`.
- `NederlandIdentiteitskaartNummer.String()` and `MarshalText` give the compact form; `UnmarshalText` validates as `Parse` does; two values are `==` when their compact forms are equal.
- The zero `NederlandIdentiteitskaartNummer` holds an empty string and was never validated.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `Characters` | `characters that cannot appear in this identifier` | yes |
| `Length` | `the wrong number of characters` | yes |
| `Checksum` | `the check digit or check letter does not match` | no |
| `Date` | `an embedded date that is not a real calendar date` | no |
| `Structure` | `a structural rule of the scheme is broken` | yes |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `IZR123456` | `nil` |
| `IZR12345` | `nederland_identiteitskaart_nummer.Length` |
| `0ZR123456` | `nederland_identiteitskaart_nummer.Structure` |
| `§ZR123456` | `nederland_identiteitskaart_nummer.Characters` |

## Invariants

- Pure: no I/O, no global state, no locale; the same input always gives the same result.
- Total: no string makes validation fail with anything other than an error kind, including empty
  strings, multi-byte characters at any position and strings of any length.
- No runtime dependencies, no code shared with other packages.
- Errors never echo the input.

## Out of scope

- Whether the identifier was issued, is current, or belongs to a particular person.
- Formatting an identifier for display with separators.
- Other identifiers issued by the same authority with a different shape.

## Change workflow

A change to a rule, a signature or an error condition updates, together and in the same change:

1. this file, and the Rust twin's spec;
2. the code in `nederland_identiteitskaart_nummer.go`, and the Rust twin's;
3. the Go doc comments and the README;
4. the tests, including the worked examples table above.

## References

- [Dutch identity card](https://en.wikipedia.org/wiki/Dutch_identity_card)
- Lily Design System `nederland-identiteitskaart-nummer-input` and `nederland-identiteitskaart-nummer-view` component documentation.
