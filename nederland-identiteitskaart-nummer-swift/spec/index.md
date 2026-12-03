# Spec: National Identity Card Number (Netherlands) — Swift

- **Package**: `nederland-identiteitskaart-nummer-with-swift`
- **Source**: [`Sources/PublicProjectsNederlandIdentiteitskaartNummer/NederlandIdentiteitskaartNummer.swift`](../Sources/PublicProjectsNederlandIdentiteitskaartNummer/NederlandIdentiteitskaartNummer.swift)
- **Status**: implemented
- **Twin**: the Rust crate `nederland-identiteitskaart-nummer`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `nederland-identiteitskaart-nummer` components and validator; [Dutch identity card](https://en.wikipedia.org/wiki/Dutch_identity_card)

This file is the contract for the package and the source of truth. Where the code, the
Swift doc comments, the README or the tests disagree with it, this file wins: fix the other file, or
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

### `NederlandIdentiteitskaartNummer.compact(_ value: String) -> String`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; never traps.
- Idempotent: `compact(compact(x)) == compact(x)`.

| Input | `compact` |
|---|---|
| `IZR123456` | `IZR123456` |

## Contract

### `NederlandIdentiteitskaartNummer.validate(_ value: String) -> ErrorKind?`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Nine upper-case characters in the passport-number layout: two letters, six letters or digits, and a digit. The letter O is never used (the digit 0 is). No check digit is published.
- The rules are tried in this order and the first broken is returned:

1. `.characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `.length`: too few or too many characters once separators are removed.
3. `.structure`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `nil` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `nil`, `Err(Error::K)` ↔ `ErrorKind.k`, whose `rawValue` is `"K"`).

- `validate` returns either `nil` or an `ErrorKind`.
- `isValid(x)` is true exactly when `validate(x)` is `nil`.
- `parse(x)` throws `e` exactly when `validate(x)` returns `e`; otherwise it returns a `NederlandIdentiteitskaartNummer` holding `compact(x)`. `NederlandIdentiteitskaartNummer(x)` is `nil` exactly when `parse(x)` throws.
- `NederlandIdentiteitskaartNummer.value` and `description` give the compact form; encoding writes it as a single string and decoding validates as `parse` does; two values are equal when the UTF-8 bytes of their compact forms are equal, and order by those bytes.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `.characters` | `characters that cannot appear in this identifier` | yes |
| `.length` | `the wrong number of characters` | yes |
| `.checksum` | `the check digit or check letter does not match` | no |
| `.date` | `an embedded date that is not a real calendar date` | no |
| `.structure` | `a structural rule of the scheme is broken` | yes |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `IZR123456` | `nil` |
| `IZR12345` | `.length` |
| `0ZR123456` | `.structure` |
| `§ZR123456` | `.characters` |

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
2. the code in `Sources/PublicProjectsNederlandIdentiteitskaartNummer/NederlandIdentiteitskaartNummer.swift`, and the Rust twin's;
3. the Swift doc comments and the README;
4. the tests, including the worked examples table above.

## References

- [Dutch identity card](https://en.wikipedia.org/wiki/Dutch_identity_card)
- Lily Design System `nederland-identiteitskaart-nummer-input` and `nederland-identiteitskaart-nummer-view` component documentation.
