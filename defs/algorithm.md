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
