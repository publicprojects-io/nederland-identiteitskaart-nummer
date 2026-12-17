---
title: "Identifier: National Identity Card Number (Netherlands)"
identifier: nederland-identiteitskaart-nummer
version: 0.1.1
status: accepted
---

# Identifier: National Identity Card Number (Netherlands)

| | |
|---|---|
| Country | Netherlands |
| Country (native) | Nederland |
| ISO 3166 code | `NL` |
| Identifier | National Identity Card Number |
| Native name | Identiteitskaart-nummer |
| Check digit | none published; format rules only |
| Error kinds reported | `Characters`, `Length`, `Structure` |

## Description

Nine characters: positions 1 and 2 are uppercase letters [A-Z] except O; positions 3–8 are alphanumeric [A-Z][0-9] except the letter O; position 9 is a digit [0-9]. The character O is disallowed (to avoid confusion with 0), but the digit 0 is allowed.

## Where it is found

Dutch national identity card (Nederlandse identiteitskaart), printed on the front of the card and in the machine-readable zone.

## Validation is not verification

A value that passes `validate` is well formed. Only the issuing authority can say whether it was
issued, whether it is current, and to whom it belongs.

## References

- [Dutch identity card](https://en.wikipedia.org/wiki/Dutch_identity_card)
- Lily Design System `nederland-identiteitskaart-nummer-input` and `nederland-identiteitskaart-nummer-view` components, whose documented format
  and validator the family follows.
- The reference implementation, the Rust crate [`nederland-identiteitskaart-nummer`](https://github.com/publicprojects-io/nederland-identiteitskaart-nummer/tree/main/implementations/rust).
