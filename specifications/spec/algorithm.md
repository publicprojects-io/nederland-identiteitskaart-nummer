---
title: "Algorithm: National Identity Card Number (Netherlands)"
identifier: nederland-identiteitskaart-nummer
version: 0.1.0
status: accepted
---

# Algorithm: National Identity Card Number (Netherlands)

This document defines `validate` and `compact` exactly. It is written from the reference
implementation, the Rust crate [`nederland-identiteitskaart-nummer`](https://github.com/publicprojects-io/nederland-identiteitskaart-nummer/tree/main/implementations/rust) (validator `nederland-identiteitskaart-nummer`), and
its comments; an implementation that follows it gives the same result as the Rust crate for every
input ([REQ-11](requirements.md#req-11)).

## Conventions

- Strings are sequences of characters (Unicode scalar values). `len(s)` is the number of
  **bytes** of the UTF-8 encoding of `s`; once a step has established that `s` is all ASCII,
  bytes and characters coincide. Where a length is measured before the ASCII check, the steps
  say so.
- Positions are 0-based. `s[i]` is the character at position `i`; `s[a..b]` is the characters
  at positions `a` to `b - 1`; `s[a..]` runs to the end.
- `report K` stops and returns the error kind `K`; `accept` stops and returns success. `x mod n`
  is the non-negative remainder. Integer arithmetic is exact unless a step says otherwise.
- `code(c)` is the code point of a character; `utf8(s)` is the sequence of bytes of the UTF-8
  encoding of `s`. Character tests are ASCII-only: a digit is `0`-`9`,
  an upper-case letter is `A`-`Z`, and no other Unicode digit or letter qualifies.
- Helpers called by name are defined in [Helpers](#helpers) at the end.

## Overview

```text
function validate(value):
    return validate_compact(compact(value))

function is_valid(value):
    return validate(value) is success
```

Normalization: `compact(value) = strip_separators(value)`: every space, full stop `.`, hyphen-minus `-` and solidus `/` is removed; nothing else is touched. See [strip_separators](#strip_separators).

Summary of the rules: Nine upper-case characters in the passport-number layout: two letters, six letters or digits, and a digit. The letter O is never used (the digit 0 is). No check digit is published.

The error kinds this identifier can report, in the order its rules first reach them:

1. `Characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `Length`: too few or too many characters once separators are removed.
3. `Structure`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.

## Steps

The input `s` is the compact form of the value (see [Normalization](format.md#normalization)).

This identifier is checked for format only: no check digit is published, so no checksum is
applied. Dutch passports and identity cards share one document-number layout.

1. **Layout.** `dutch_document_number(s)` (below) reports `Characters`, `Length` or
   `Structure`, or accepts.
2. Accept.

### dutch_document_number

1. `is_upper_alnum(s)` must hold (non-empty, only ASCII digits and upper-case letters), else
   report `Characters`.
2. `len(s)` must be 9, else report `Length` (`s` is ASCII after the first rule).
3. `s[0..2]` must be upper-case letters (`is_upper`), `s[8]` a digit, and the letter `O` must
   not appear anywhere in `s`; otherwise report `Structure`. `s[2..8]` may be any mix of
   digits and letters other than `O`.

```text
function dutch_document_number(s):
    if not is_upper_alnum(s):
        report Characters                                      # Characters
    if len(s) != 9:
        report Length                                          # Length
    if not (is_upper(s[..2]) and s[8] is an ASCII digit and "O" not in s):
        report Structure                                       # Structure
    accept
```

## Pseudocode

```text
function validate_compact(s):
    dutch_document_number(s)                                   # Characters, Length, Structure
    accept
```

## Notes

- The letter `O` is never issued (the digit `0` is), so `SPOCI2014` is `Structure`. So are
  `S1ECI2014` (second character a digit) and `SPECI201X` (last character a letter).
- `SPECI2014` and `IZR123456` are valid.
- Lower-case letters and non-ASCII characters are `Characters`.

## Helpers

The shared helpers this algorithm uses, with the same names and meaning as in the reference
implementation.

### strip_separators

`strip_separators(value) -> string`

The value with every space (U+0020), full stop `.`, hyphen-minus `-` and solidus `/` removed. Every
other character, including other whitespace and non-ASCII characters, is kept in order.

```text
function strip_separators(value):
    out = ""
    for each character c of value:
        if c is not one of ' ', '.', '-', '/':
            out = out + c
    return out
```

### is_upper

`is_upper(s) -> boolean`

True when `s` is non-empty and every character is an ASCII upper-case letter `A`-`Z`.

```text
function is_upper(s):
    return len(s) > 0 and every character of s is in 'A'..'Z'
```

### is_upper_alnum

`is_upper_alnum(s) -> boolean`

True when `s` is non-empty and every character is an ASCII digit or an ASCII upper-case letter.

```text
function is_upper_alnum(s):
    return len(s) > 0 and every character of s is in '0'..'9' or 'A'..'Z'
```

## Source

The reference implementation is section `nederland-identiteitskaart-nummer` of `generator/defs/nederland-identiteitskaart-nummer/defs/rust.rs` in the Rust
generator, emitted as the crate [`nederland-identiteitskaart-nummer`](https://github.com/publicprojects-io/nederland-identiteitskaart-nummer/tree/main/implementations/rust).
