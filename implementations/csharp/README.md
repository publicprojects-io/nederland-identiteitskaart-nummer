# PublicProjects.NederlandIdentiteitskaartNummer

Validate the **National Identity Card Number** of **Netherlands** — Identiteitskaart-nummer (Nederland) — in C#.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The C# twin of the Rust crate [`nederland-identiteitskaart-nummer`](https://github.com/publicprojects-io/nederland-identiteitskaart-nummer/tree/main/implementations/rust): same rules, same results.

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
dotnet add package PublicProjects.NederlandIdentiteitskaartNummer
```

The package targets .NET 8 or later. Everything is in the `PublicProjects` namespace, under names unique to this identifier, so it can be used alongside the other identifier packages of this family.

## Quick start

```csharp
using PublicProjects;

// A well-formed value passes.
NederlandIdentiteitskaartNummer.Validate("IZR123456"); // null
NederlandIdentiteitskaartNummer.IsValid("IZR123456"); // true

// A malformed value fails with the rule it broke.
NederlandIdentiteitskaartNummer.Validate("\u00a7ZR123456"); // NederlandIdentiteitskaartNummerError.Characters
```

## Tutorial

### 1. Validate what the user typed

```csharp
using PublicProjects;
using Xunit;

var typed = "IZR123456";
if (NederlandIdentiteitskaartNummer.Validate(typed) is null)
{
    // Accept the value.
}
Assert.True(NederlandIdentiteitskaartNummer.IsValid(typed));
```

### 2. Tell the user what is wrong

```csharp
using PublicProjects;
using Xunit;

static string Message(NederlandIdentiteitskaartNummerError error) => error switch
{
        NederlandIdentiteitskaartNummerError.Characters => "This number contains characters that are not allowed.",
        NederlandIdentiteitskaartNummerError.Length => "This number has the wrong number of characters.",
        NederlandIdentiteitskaartNummerError.Checksum => "This number looks mistyped: its check digit does not match.",
        NederlandIdentiteitskaartNummerError.Date => "The date of birth in this number is not a real date.",
        NederlandIdentiteitskaartNummerError.Structure => "This number does not follow the issuing rules.",
    _ => "This number is not valid.",
};

var error = NederlandIdentiteitskaartNummer.Validate("\u00a7ZR123456");
Assert.Equal("This number contains characters that are not allowed.", error is { } e ? Message(e) : "");
```

### 3. Keep the validated value

```csharp
using PublicProjects;
using Xunit;

static string Record(NederlandIdentiteitskaartNummer id) => $"stored {id.Value.Length} characters";

var id = NederlandIdentiteitskaartNummer.Parse("IZR123456");
Assert.Equal("IZR123456", id.Value);
Assert.Equal("stored 9 characters", Record(id));
```

### 4. Normalize before storing

```csharp
using PublicProjects;
using Xunit;

Assert.Equal("IZR123456", NederlandIdentiteitskaartNummer.Compact("IZR123456"));
```

### 5. Check many values at once

```csharp
using PublicProjects;
using Xunit;

string[] inputs = ["IZR123456", "\u00a7ZR123456", ""];
var accepted = inputs.Where(NederlandIdentiteitskaartNummer.IsValid).ToArray();
Assert.Equal(new[] { "IZR123456" }, accepted);

var problems = inputs.Select(NederlandIdentiteitskaartNummer.Validate).Where(error => error is not null).ToArray();
Assert.Equal(2, problems.Length);
```

### 6. Catch an invalid value

```csharp
using PublicProjects;
using Xunit;

var thrown = Assert.Throws<NederlandIdentiteitskaartNummerException>(() => NederlandIdentiteitskaartNummer.Parse("\u00a7ZR123456"));
Assert.Equal(NederlandIdentiteitskaartNummerError.Characters, thrown.Error);
Assert.False(NederlandIdentiteitskaartNummer.TryParse("\u00a7ZR123456", out _));
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `IZR123456` | `null` |
| `IZR12345` | `NederlandIdentiteitskaartNummerError.Length` |
| `0ZR123456` | `NederlandIdentiteitskaartNummerError.Structure` |
| `§ZR123456` | `NederlandIdentiteitskaartNummerError.Characters` |

## Format

9 characters following the same format as the passport number; 'O' is disallowed but '0' is permitted.

## Validation rules

Nine upper-case characters in the passport-number layout: two letters, six letters or digits, and a digit. The letter O is never used (the digit 0 is). No check digit is published.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `NederlandIdentiteitskaartNummerError.Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§ZR123456` |
| `NederlandIdentiteitskaartNummerError.Length` | too few or too many characters once separators are removed | `IZR12345` |
| `NederlandIdentiteitskaartNummerError.Structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `0ZR123456` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `NederlandIdentiteitskaartNummer.Validate(string) : NederlandIdentiteitskaartNummerError?` | Check a value; on failure, name the rule it broke. |
| `NederlandIdentiteitskaartNummer.IsValid(string?) : bool` | Check a value when only yes or no matters. |
| `NederlandIdentiteitskaartNummer.Compact(string) : string` | The normalized form that is validated and stored. |
| `NederlandIdentiteitskaartNummer` | A validated value: `Parse` (throws), `TryParse`, `Value`, `ToString`, equality; implements `IParsable`. |
| `NederlandIdentiteitskaartNummerError` | `Characters`, `Length`, `Checksum`, `Date`, `Structure`. |
| `NederlandIdentiteitskaartNummer.Describe(NederlandIdentiteitskaartNummerError) : string` | A fixed description of each error kind. |
| `NederlandIdentiteitskaartNummerException` | Thrown by `Parse`; `Error` names the rule. Extends `FormatException`. |

A null string is a programming error, not invalid data: `Validate`, `Compact` and `Parse` throw `ArgumentNullException`, while `IsValid` and `TryParse` return false. Full documentation is in the XML documentation comments.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the XML documentation and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Nullable reference types, warnings as errors, and the recommended .NET analyzers; trimming- and AOT-compatible.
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
dotnet test     # unit tests, worked examples and the README examples
dotnet pack -c Release
```

## References

- [Dutch identity card](https://en.wikipedia.org/wiki/Dutch_identity_card)
- [Specification](spec/index.md)
- Lily Design System `nederland-identiteitskaart-nummer-input` and `nederland-identiteitskaart-nummer-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
