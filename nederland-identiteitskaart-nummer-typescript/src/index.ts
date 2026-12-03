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
 * ```ts
 * import { validate, NederlandIdentiteitskaartNummer } from "@publicprojects/nederland-identiteitskaart-nummer-with-typescript";
 *
 * validate("IZR123456"); // { valid: true }
 * NederlandIdentiteitskaartNummer.parse("IZR123456").value; // "IZR123456"
 * ```
 *
 * This package is the TypeScript twin of the Rust crate `nederland-identiteitskaart-nummer`: same
 * rules, same error
 * kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * @packageDocumentation
 */

/**
 * The rule an identifier broke. The kinds are the same in every identifier package of this
 * family, and match the Rust crates' `Error` variants.
 *
 * - `"Characters"`: reported for a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: reported for too few or too many characters once separators are removed.
 * - `"Checksum"`: never reported by this identifier.
 * - `"Date"`: never reported by this identifier.
 * - `"Structure"`: reported for a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 */
export type ErrorKind = "Characters" | "Length" | "Checksum" | "Date" | "Structure";

/**
 * A short lower-case description of each {@link ErrorKind}, the same text as the Rust crate's
 * `Display`. Suitable for a log line or as the basis of a user-facing message; it never contains
 * any part of the input.
 *
 * @example
 * ```ts
 * ERROR_MESSAGES.Checksum; // "the check digit or check letter does not match"
 * ```
 */
export const ERROR_MESSAGES: Readonly<Record<ErrorKind, string>> = Object.freeze({
    Characters: "characters that cannot appear in this identifier",
    Length: "the wrong number of characters",
    Checksum: "the check digit or check letter does not match",
    Date: "an embedded date that is not a real calendar date",
    Structure: "a structural rule of the scheme is broken",
});

/**
 * The result of {@link validate}: valid, or invalid with the first rule broken.
 */
export type ValidationResult =
    | { readonly valid: true }
    | { readonly valid: false; readonly error: ErrorKind };

/**
 * Thrown by {@link NederlandIdentiteitskaartNummer.parse} for a value that {@link validate} rejects. Its `kind` names
 * the rule broken and its `message` is {@link ERROR_MESSAGES}`[kind]`; neither contains any
 * part of the input, so it is safe to log.
 *
 * @example
 * ```ts
 * try {
 *     NederlandIdentiteitskaartNummer.parse("§ZR123456");
 * } catch (error) {
 *     if (error instanceof IdentifierError) error.kind; // "Characters"
 * }
 * ```
 */
export class IdentifierError extends Error {
    /** The rule the value broke. */
    readonly kind: ErrorKind;

    /** @param kind - The rule the value broke. */
    constructor(kind: ErrorKind) {
        super(ERROR_MESSAGES[kind]);
        this.name = "IdentifierError";
        this.kind = kind;
    }
}

/** The one valid result, shared because it carries no data. */
const VALID: ValidationResult = Object.freeze({ valid: true });

/**
 * A value that is not a string is a programming error, not invalid data, so it throws.
 *
 * @throws TypeError when `value` is not a string.
 */
function requireString(value: unknown, name: string): string {
    if (typeof value !== "string") {
        throw new TypeError(`${name}: expected a string, got ${typeof value}`);
    }
    return value;
}

/**
 * Validates a National Identity Card Number (Netherlands).
 *
 * Nine upper-case characters in the passport-number layout: two letters, six letters or digits, and
 * a digit. The letter O is never used (the digit 0 is). No check digit is published.
 *
 * The value is first reduced to its {@link compact} form; the rules then run in order and the
 * first one broken is returned. The errors this identifier can report, in that order:
 *
 * - `"Characters"`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: too few or too many characters once separators are removed.
 * - `"Structure"`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 *
 * @param value - The identifier as typed or stored, with or without separators.
 * @returns `{ valid: true }`, or `{ valid: false, error }` naming the first rule broken. A
 *   valid value is well formed; it is not proof that the identifier was issued.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * validate("IZR123456"); // { valid: true }
 * validate("§ZR123456"); // { valid: false, error: "Characters" }
 * ```
 */
export function validate(value: string): ValidationResult {
    // Separators are removed first, then the identifier's own rules run on what remains.
    const error = validateCompact(compactUnchecked(requireString(value, "validate")));
    return error === null ? VALID : Object.freeze({ valid: false, error });
}

/**
 * True when {@link validate} accepts the identifier. Use it where only a yes or no is needed,
 * such as filtering a list; use {@link validate} when the reason matters.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * isValid("IZR123456"); // true
 * isValid(""); // false
 * ```
 */
export function isValid(value: string): boolean {
    return validateCompact(compactUnchecked(requireString(value, "isValid"))) === null;
}

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * {@link validate} calls this first, and {@link NederlandIdentiteitskaartNummer} stores its result. It never fails on
 * a string: validation, not normalization, decides whether a value is acceptable. Applying it
 * twice gives the same result as applying it once.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * compact("IZR123456"); // "IZR123456"
 * ```
 */
export function compact(value: string): string {
    return compactUnchecked(requireString(value, "compact"));
}

/**
 * A National Identity Card Number (Netherlands) that has passed {@link validate}, held in its
 * {@link compact} form.
 *
 * The constructor is private: the only ways to make one are {@link NederlandIdentiteitskaartNummer.parse} and
 * {@link NederlandIdentiteitskaartNummer.tryParse}, and both validate first, so holding a `NederlandIdentiteitskaartNummer` proves the value
 * is well formed. Two spellings of one identifier give equal values.
 *
 * @example
 * ```ts
 * const id = NederlandIdentiteitskaartNummer.parse("IZR123456");
 * id.value; // "IZR123456"
 * String(id); // "IZR123456"
 * JSON.stringify({ id }); // "{\"id\":\"IZR123456\"}"
 * ```
 */
export class NederlandIdentiteitskaartNummer {
    readonly #value: string;

    private constructor(value: string) {
        this.#value = value;
    }

    /**
     * Validates the identifier and keeps its {@link compact} form.
     *
     * @param value - The identifier as typed or stored.
     * @returns The validated identifier.
     * @throws {@link IdentifierError} naming the first rule broken; see {@link validate}.
     * @throws TypeError when `value` is not a string.
     *
     * @example
     * ```ts
     * NederlandIdentiteitskaartNummer.parse("IZR123456").value; // "IZR123456"
     * ```
     */
    static parse(value: string): NederlandIdentiteitskaartNummer {
        const normalized = compactUnchecked(requireString(value, "NederlandIdentiteitskaartNummer.parse"));
        const error = validateCompact(normalized);
        if (error !== null) throw new IdentifierError(error);
        return new NederlandIdentiteitskaartNummer(normalized);
    }

    /**
     * Like {@link NederlandIdentiteitskaartNummer.parse}, but returns `undefined` instead of throwing for an invalid
     * value.
     *
     * @param value - The identifier as typed or stored.
     * @throws TypeError when `value` is not a string.
     *
     * @example
     * ```ts
     * NederlandIdentiteitskaartNummer.tryParse("§ZR123456"); // undefined
     * ```
     */
    static tryParse(value: string): NederlandIdentiteitskaartNummer | undefined {
        const normalized = compactUnchecked(requireString(value, "NederlandIdentiteitskaartNummer.tryParse"));
        return validateCompact(normalized) === null ? new NederlandIdentiteitskaartNummer(normalized) : undefined;
    }

    /** The identifier in its {@link compact} form. */
    get value(): string {
        return this.#value;
    }

    /** True when both hold the same identifier (compared in {@link compact} form). */
    equals(other: unknown): boolean {
        return other instanceof NederlandIdentiteitskaartNummer && this.#value === other.#value;
    }

    /** The {@link compact} form, without separators. */
    toString(): string {
        return this.#value;
    }

    /** The {@link compact} form, so `JSON.stringify` writes the identifier as a string. */
    toJSON(): string {
        return this.#value;
    }
}

// ---------------------------------------------------------------------------------------------
// The validator. It receives the compact form and applies the scheme's rules in order,
// returning the first rule broken, or null when every rule passes. It returns exactly what the
// Rust crate's validator returns for the same input.

function validateCompact(s: string): ErrorKind | null {
    // Identity cards use the same document-number layout as Dutch passports.
    return dutchDocumentNumber(s);
}
/**
 * Checks the Dutch travel-document number layout: nine digits or upper-case letters
 * (else `Characters` or `Length`), two letters first, a digit last, and no letter O anywhere
 * (else `Structure`). No check digit is published, so none is applied.
 */
function dutchDocumentNumber(s: string): ErrorKind | null {
    // Only digits and upper-case letters may appear.
    if (!isUpperAlnum(s)) return "Characters";
    // The document number is always nine characters.
    if (s.length !== 9) return "Length";
    // Positions 0-1 are letters, position 8 is a digit, positions 2-7 may be either; the
    // letter O is never issued so it cannot be confused with the digit 0.
    const shape = isUpper(s.slice(0, 2)) && isDigits(s.slice(8, 9)) && !s.includes("O");
    // Any deviation from that layout is a Structure error.
    return shape ? null : "Structure";
}

/** Separators removed; see the exported `compact`. */
function compactUnchecked(value: string): string {
    return stripSeparators(value);
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
// packages share no code and have no runtime dependencies.

/** The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched. */
function stripSeparators(value: string): string {
    return value.replace(/[ .\-/]/g, "");
}

/** True when `s` is non-empty and every character is an ASCII digit. */
function isDigits(s: string): boolean {
    return /^[0-9]+$/.test(s);
}

/** True when `s` is non-empty and every character is an ASCII upper-case letter. */
function isUpper(s: string): boolean {
    return /^[A-Z]+$/.test(s);
}

/** True when `s` is non-empty and every character is an ASCII digit or upper-case letter. */
function isUpperAlnum(s: string): boolean {
    return /^[0-9A-Z]+$/.test(s);
}
