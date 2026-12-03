/**
 * # National Identity Card Number — Netherlands
 *
 * Validate the National Identity Card Number of Netherlands (Identiteitskaart-nummer).
 *
 * Nine characters: positions 1 and 2 are uppercase letters [A-Z] except O; positions 3–8 are
 * alphanumeric [A-Z][0-9] except the letter O; position 9 is a digit [0-9]. The character O is
 * disallowed (to avoid confusion with 0), but the digit 0 is allowed.
 *
 * **Where to find it:** Dutch national identity card (Nederlandse identiteitskaart), printed on the
 * front of the card and in the machine-readable zone.
 *
 * | | |
 * |---|---|
 * | Country | Netherlands (Nederland), ISO 3166 code `NL` |
 * | Identifier | National Identity Card Number |
 * | Native name | Identiteitskaart-nummer |
 * | Check digit | none published; format rules only |
 *
 * ## Format
 *
 * 9 characters following the same format as the passport number; 'O' is disallowed but '0' is
 * permitted.
 *
 * ## Validation rules
 *
 * Nine upper-case characters in the passport-number layout: two letters, six letters or digits, and
 * a digit. The letter O is never used (the digit 0 is). No check digit is published.
 *
 * The rules are tried in order and the first one broken is reported:
 *
 * - `"Characters"`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: too few or too many characters once separators are removed.
 * - `"Structure"`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * ## Example
 *
 * ```js
 * import { validate, NederlandIdentiteitskaartNummer } from "@publicprojects/nederland-identiteitskaart-nummer-with-javascript";
 *
 * validate("IZR123456"); // { valid: true }
 * NederlandIdentiteitskaartNummer.parse("IZR123456").value; // "IZR123456"
 * ```
 *
 * This package is the JavaScript twin of the Rust crate `nederland-identiteitskaart-nummer`: same
 * rules, same error
 * kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * @packageDocumentation
 */

/**
 * The rule an identifier broke. The kinds are the same in every identifier package of this
 * family, and match the Rust crates' `Error` variants.
 */
export type ErrorKind = "Characters" | "Length" | "Checksum" | "Date" | "Structure";

/** The result of {@link validate}: valid, or invalid with the first rule broken. */
export type ValidationResult =
    | { readonly valid: true }
    | { readonly valid: false; readonly error: ErrorKind };

/**
 * A short lower-case description of each {@link ErrorKind}, the same text as the Rust crate's
 * `Display`. It never contains any part of the input.
 */
export declare const ERROR_MESSAGES: {
    readonly Characters: "characters that cannot appear in this identifier";
    readonly Length: "the wrong number of characters";
    readonly Checksum: "the check digit or check letter does not match";
    readonly Date: "an embedded date that is not a real calendar date";
    readonly Structure: "a structural rule of the scheme is broken";
};

/**
 * Thrown by {@link NederlandIdentiteitskaartNummer.parse} for a value that {@link validate} rejects. Its `kind` names
 * the rule broken and its `message` is {@link ERROR_MESSAGES}`[kind]`; neither contains any
 * part of the input, so it is safe to log.
 */
export declare class IdentifierError extends Error {
    /** The rule the value broke. */
    readonly kind: ErrorKind;
    /** @param kind - The rule the value broke. */
    constructor(kind: ErrorKind);
}

/**
 * Validates a National Identity Card Number (Netherlands): `{ valid: true }`, or
 * `{ valid: false, error }` naming the first rule broken.
 *
 * @param value - The identifier as typed or stored, with or without separators.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * validate("IZR123456"); // { valid: true }
 * validate("§ZR123456"); // { valid: false, error: "Characters" }
 * ```
 */
export declare function validate(value: string): ValidationResult;

/**
 * True when {@link validate} accepts the identifier.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 */
export declare function isValid(value: string): boolean;

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * compact("IZR123456"); // "IZR123456"
 * ```
 */
export declare function compact(value: string): string;

/**
 * A National Identity Card Number (Netherlands) that has passed {@link validate}, held in its
 * {@link compact} form. Make one with {@link NederlandIdentiteitskaartNummer.parse} or {@link NederlandIdentiteitskaartNummer.tryParse}.
 */
export declare class NederlandIdentiteitskaartNummer {
    #private;
    private constructor();
    /**
     * Validates the identifier and keeps its {@link compact} form.
     *
     * @throws {@link IdentifierError} naming the first rule broken.
     * @throws TypeError when `value` is not a string.
     */
    static parse(value: string): NederlandIdentiteitskaartNummer;
    /**
     * Like {@link NederlandIdentiteitskaartNummer.parse}, but returns `undefined` instead of throwing for an
     * invalid value.
     *
     * @throws TypeError when `value` is not a string.
     */
    static tryParse(value: string): NederlandIdentiteitskaartNummer | undefined;
    /** The identifier in its {@link compact} form. */
    get value(): string;
    /** True when both hold the same identifier (compared in {@link compact} form). */
    equals(other: unknown): boolean;
    /** The {@link compact} form, without separators. */
    toString(): string;
    /** The {@link compact} form, so `JSON.stringify` writes the identifier as a string. */
    toJSON(): string;
}
