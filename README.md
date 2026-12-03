# National Identity Card Number (Netherlands)

Validate the **National Identity Card Number** of **Netherlands** — Identiteitskaart-nummer (Nederland) across
15 programming languages, backed by a single language-neutral specification.

## At a glance

| | |
|---|---|
| Country | Netherlands (Nederland), ISO 3166 code `NL` |
| Identifier | National Identity Card Number |
| Native name | Identiteitskaart-nummer |
| Example | `IZR123456` (compact form `IZR123456`) |
| Check digit | none published; format rules only |
| Error kinds reported | `Characters`, `Length`, `Structure` |

Nine characters: positions 1 and 2 are uppercase letters [A-Z] except O; positions 3–8 are alphanumeric [A-Z][0-9] except the letter O; position 9 is a digit [0-9]. The character O is disallowed (to avoid confusion with 0), but the digit 0 is allowed.

**Where to find it:** Dutch national identity card (Nederlandse identiteitskaart), printed on the front of the card and in the machine-readable zone.

## Format and validation rules

**Format:** 9 characters following the same format as the passport number; 'O' is disallowed but '0' is permitted.

**Rules:** Nine upper-case characters in the passport-number layout: two letters, six letters or digits, and a digit. The letter O is never used (the digit 0 is). No check digit is published.

Validation is not verification: a valid value is well formed, not proof that the identifier was
issued or belongs to a particular person.

## Specification

- [Language-neutral specification](../specifications/nederland-identiteitskaart-nummer-with-specifications/spec/index.md)
- [Algorithm (pseudocode)](../specifications/nederland-identiteitskaart-nummer-with-specifications/spec/algorithm.md)
- [Test vectors (JSON)](../specifications/nederland-identiteitskaart-nummer-with-specifications/test-vectors.json)
- [Dutch identity card](https://en.wikipedia.org/wiki/Dutch_identity_card)

## Implementations

Every package is standalone, has zero runtime dependencies, and agrees with the Rust reference
crate on every input:

| Language | Package | Documentation | Package spec |
|---|---|---|---|
| C | [`nederland-identiteitskaart-nummer-c`](nederland-identiteitskaart-nummer-c/) | [README](nederland-identiteitskaart-nummer-c/README.md) | [spec](nederland-identiteitskaart-nummer-c/spec/index.md) |
| C++ | [`nederland-identiteitskaart-nummer-cpp`](nederland-identiteitskaart-nummer-cpp/) | [README](nederland-identiteitskaart-nummer-cpp/README.md) | [spec](nederland-identiteitskaart-nummer-cpp/spec/index.md) |
| C# | [`nederland-identiteitskaart-nummer-csharp`](nederland-identiteitskaart-nummer-csharp/) | [README](nederland-identiteitskaart-nummer-csharp/README.md) | [spec](nederland-identiteitskaart-nummer-csharp/spec/index.md) |
| Elixir | [`nederland-identiteitskaart-nummer-elixir`](nederland-identiteitskaart-nummer-elixir/) | [README](nederland-identiteitskaart-nummer-elixir/README.md) | [spec](nederland-identiteitskaart-nummer-elixir/spec/index.md) |
| Go | [`nederland-identiteitskaart-nummer-go`](nederland-identiteitskaart-nummer-go/) | [README](nederland-identiteitskaart-nummer-go/README.md) | [spec](nederland-identiteitskaart-nummer-go/spec/index.md) |
| Java | [`nederland-identiteitskaart-nummer-java`](nederland-identiteitskaart-nummer-java/) | [README](nederland-identiteitskaart-nummer-java/README.md) | [spec](nederland-identiteitskaart-nummer-java/spec/index.md) |
| JavaScript | [`nederland-identiteitskaart-nummer-javascript`](nederland-identiteitskaart-nummer-javascript/) | [README](nederland-identiteitskaart-nummer-javascript/README.md) | [spec](nederland-identiteitskaart-nummer-javascript/spec/index.md) |
| Kotlin | [`nederland-identiteitskaart-nummer-kotlin`](nederland-identiteitskaart-nummer-kotlin/) | [README](nederland-identiteitskaart-nummer-kotlin/README.md) | [spec](nederland-identiteitskaart-nummer-kotlin/spec/index.md) |
| PHP | [`nederland-identiteitskaart-nummer-php`](nederland-identiteitskaart-nummer-php/) | [README](nederland-identiteitskaart-nummer-php/README.md) | [spec](nederland-identiteitskaart-nummer-php/spec/index.md) |
| Python | [`nederland-identiteitskaart-nummer-python`](nederland-identiteitskaart-nummer-python/) | [README](nederland-identiteitskaart-nummer-python/README.md) | [spec](nederland-identiteitskaart-nummer-python/spec/index.md) |
| Ruby | [`nederland-identiteitskaart-nummer-ruby`](nederland-identiteitskaart-nummer-ruby/) | [README](nederland-identiteitskaart-nummer-ruby/README.md) | [spec](nederland-identiteitskaart-nummer-ruby/spec/index.md) |
| Rust | [`nederland-identiteitskaart-nummer-rust`](nederland-identiteitskaart-nummer-rust/) | [README](nederland-identiteitskaart-nummer-rust/README.md) | [spec](nederland-identiteitskaart-nummer-rust/spec/index.md) |
| Swift | [`nederland-identiteitskaart-nummer-swift`](nederland-identiteitskaart-nummer-swift/) | [README](nederland-identiteitskaart-nummer-swift/README.md) | [spec](nederland-identiteitskaart-nummer-swift/spec/index.md) |
| TypeScript | [`nederland-identiteitskaart-nummer-typescript`](nederland-identiteitskaart-nummer-typescript/) | [README](nederland-identiteitskaart-nummer-typescript/README.md) | [spec](nederland-identiteitskaart-nummer-typescript/spec/index.md) |
| Zig | [`nederland-identiteitskaart-nummer-zig`](nederland-identiteitskaart-nummer-zig/) | [README](nederland-identiteitskaart-nummer-zig/README.md) | [spec](nederland-identiteitskaart-nummer-zig/spec/index.md) |

## Privacy and security

A national identifier is personal data. Validate it at the point of entry, store it only where
needed, and keep it out of logs, URLs, analytics, and error messages. None of these packages log,
store, or transmit input, and their errors carry no part of the rejected value.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](../LICENSE.md).
