---
title: "Format: National Identity Card Number (Netherlands)"
identifier: nederland-identiteitskaart-nummer
version: 0.1.0
status: accepted
---

# Format: National Identity Card Number (Netherlands)

## Written format

9 characters following the same format as the passport number; 'O' is disallowed but '0' is permitted.

## Rules in brief

Nine upper-case characters in the passport-number layout: two letters, six letters or digits, and a digit. The letter O is never used (the digit 0 is). No check digit is published.

The rules are defined exactly, and in order, in [algorithm.md](algorithm.md).

## Normalization

`compact(value)` returns the form that is validated and stored.

The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.

Precisely: every space (U+0020), full stop `.`, hyphen-minus `-` and solidus `/` is removed, wherever it appears; every other character, including other whitespace, letters of any case and non-ASCII characters, is kept in order. See [`strip_separators`](algorithm.md#strip_separators).

`compact` is total (it returns for every string and never fails) and idempotent
(`compact(compact(x)) == compact(x)`). It decides nothing: whether the value is acceptable is
decided by `validate`, which reads `compact(value)`.

| Example | Input | `compact(input)` |
|---|---|---|
| [CV-1](test-vectors.md#cv-1) | `IZR123456` | `IZR123456` |

## Example

`IZR123456` is valid; its compact form is `IZR123456`.
