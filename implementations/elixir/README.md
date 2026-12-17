# nederland-identiteitskaart-nummer-with-elixir

Validate the **National Identity Card Number** of **Netherlands** — Identiteitskaart-nummer (Nederland) — in Elixir.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Elixir twin of the Rust crate [`nederland-identiteitskaart-nummer`](https://github.com/publicprojects-io/nederland-identiteitskaart-nummer/tree/main/implementations/rust): same rules, same results.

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

Add the package to the dependencies in `mix.exs`:

```elixir
def deps do
  [
    {:nederland_identiteitskaart_nummer, "~> 0.1.0"}
  ]
end
```

The package needs Elixir 1.15 or later and has no dependencies. Its module is `PublicProjects.NederlandIdentiteitskaartNummer`.

## Quick start

```elixir
iex> alias PublicProjects.NederlandIdentiteitskaartNummer
iex> NederlandIdentiteitskaartNummer.validate("IZR123456")
:ok
iex> NederlandIdentiteitskaartNummer.valid?("IZR123456")
true
iex> NederlandIdentiteitskaartNummer.validate("§ZR123456")
{:error, :characters}
```

## Tutorial

### 1. Validate what the user typed

```elixir
iex> alias PublicProjects.NederlandIdentiteitskaartNummer
iex> typed = "IZR123456"
iex> NederlandIdentiteitskaartNummer.validate(typed)
:ok
iex> NederlandIdentiteitskaartNummer.valid?(typed)
true
```

### 2. Tell the user what is wrong

```elixir
iex> alias PublicProjects.NederlandIdentiteitskaartNummer
iex> message = fn
...>   :ok -> nil
...>   {:error, :characters} -> "This number contains characters that are not allowed."
...>   {:error, :length} -> "This number has the wrong number of characters."
...>   {:error, :checksum} -> "This number looks mistyped: its check digit does not match."
...>   {:error, :date} -> "The date of birth in this number is not a real date."
...>   {:error, :structure} -> "This number does not follow the issuing rules."
...> end
iex> message.(NederlandIdentiteitskaartNummer.validate("§ZR123456"))
"This number contains characters that are not allowed."
```

### 3. Keep the validated value

```elixir
iex> alias PublicProjects.NederlandIdentiteitskaartNummer
iex> {:ok, id} = NederlandIdentiteitskaartNummer.parse("IZR123456")
iex> to_string(id)
"IZR123456"
iex> byte_size(to_string(id))
9
```

### 4. Normalize before storing

```elixir
iex> alias PublicProjects.NederlandIdentiteitskaartNummer
iex> NederlandIdentiteitskaartNummer.compact("IZR123456")
"IZR123456"
```

### 5. Check many values at once

```elixir
iex> alias PublicProjects.NederlandIdentiteitskaartNummer
iex> Enum.split_with(["IZR123456", "§ZR123456", ""], &NederlandIdentiteitskaartNummer.valid?/1)
{["IZR123456"], ["§ZR123456", ""]}
```

### 6. Catch an invalid value

```elixir
iex> alias PublicProjects.NederlandIdentiteitskaartNummer
iex> NederlandIdentiteitskaartNummer.parse("§ZR123456")
{:error, :characters}
iex> NederlandIdentiteitskaartNummer.parse!("§ZR123456")
** (PublicProjects.NederlandIdentiteitskaartNummer.Error) characters that cannot appear in this identifier
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `IZR123456` | `:ok` |
| `IZR12345` | `{:error, :length}` |
| `0ZR123456` | `{:error, :structure}` |
| `§ZR123456` | `{:error, :characters}` |

## Format

9 characters following the same format as the passport number; 'O' is disallowed but '0' is permitted.

## Validation rules

Nine upper-case characters in the passport-number layout: two letters, six letters or digits, and a digit. The letter O is never used (the digit 0 is). No check digit is published.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `:characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§ZR123456` |
| `:length` | too few or too many characters once separators are removed | `IZR12345` |
| `:structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `0ZR123456` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `validate(value)` | Check a value: `:ok`, or `{:error, kind}` naming the rule it broke. |
| `valid?(value)` | Check a value when only yes or no matters. |
| `compact(value)` | The normalized form that is validated and stored. |
| `parse(value)` | `{:ok, %PublicProjects.NederlandIdentiteitskaartNummer{value: compact}}` or `{:error, kind}`. |
| `parse!(value)` | The validated `%PublicProjects.NederlandIdentiteitskaartNummer{}`, or raises `PublicProjects.NederlandIdentiteitskaartNummer.Error`. |
| `describe(kind)` | The fixed description of an error kind; it never contains any part of the input. |
| `%PublicProjects.NederlandIdentiteitskaartNummer{}` | A validated value in its compact form; `to_string/1` gives the compact form; two spellings of one identifier give equal structs. |
| `PublicProjects.NederlandIdentiteitskaartNummer.Error` | The exception raised by `parse!/1`; its `:kind` field is the rule broken. |
| kinds | `:characters`, `:length`, `:checksum`, `:date`, `:structure`. |

Every public function accepts any binary and never raises for one (except `parse!/1`, on purpose); a non-binary argument is a `FunctionClauseError`. Full documentation is in the module's `@doc` attributes (`h PublicProjects.NederlandIdentiteitskaartNummer` in IEx).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the `@doc` documentation and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Compiles with `--warnings-as-errors` and is `mix format` clean; byte-level ASCII tests, as the Rust crate's.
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
mix test                          # unit tests, doctests, worked examples and the README examples
mix compile --warnings-as-errors
mix format --check-formatted
```

## References

- [Dutch identity card](https://en.wikipedia.org/wiki/Dutch_identity_card)
- [Specification](spec/index.md)
- Lily Design System `nederland-identiteitskaart-nummer-input` and `nederland-identiteitskaart-nummer-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
