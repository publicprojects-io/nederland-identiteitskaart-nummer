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
 * @module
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
 *
 * @typedef {"Characters" | "Length" | "Checksum" | "Date" | "Structure"} ErrorKind
 */

/**
 * The result of {@link validate}: valid, or invalid with the first rule broken.
 *
 * @typedef {{ readonly valid: true } | { readonly valid: false; readonly error: ErrorKind }} ValidationResult
 */

/**
 * A short lower-case description of each {@link ErrorKind}, the same text as the Rust crate's
 * `Display`. Suitable for a log line or as the basis of a user-facing message; it never contains
 * any part of the input.
 *
 * @example
 * ```js
 * ERROR_MESSAGES.Checksum; // "the check digit or check letter does not match"
 * ```
 *
 * @type {Readonly<Record<ErrorKind, string>>}
 */
export const ERROR_MESSAGES = Object.freeze({
    Characters: "characters that cannot appear in this identifier",
    Length: "the wrong number of characters",
    Checksum: "the check digit or check letter does not match",
    Date: "an embedded date that is not a real calendar date",
    Structure: "a structural rule of the scheme is broken",
});

/**
 * Thrown by {@link NederlandIdentiteitskaartNummer.parse} for a value that {@link validate} rejects. Its `kind` names
 * the rule broken and its `message` is {@link ERROR_MESSAGES}`[kind]`; neither contains any
 * part of the input, so it is safe to log.
 *
 * @example
 * ```js
 * try {
 *     NederlandIdentiteitskaartNummer.parse("§ZR123456");
 * } catch (error) {
 *     if (error instanceof IdentifierError) error.kind; // "Characters"
 * }
 * ```
 */
export class IdentifierError extends Error {
    /**
     * @param {ErrorKind} kind - The rule the value broke.
     */
    constructor(kind) {
        super(ERROR_MESSAGES[kind]);
        this.name = "IdentifierError";
        /**
         * The rule the value broke.
         *
         * @readonly
         * @type {ErrorKind}
         */
        this.kind = kind;
    }
}

/**
 * The one valid result, shared because it carries no data.
 *
 * @type {ValidationResult}
 */
const VALID = Object.freeze({ valid: true });

/**
 * A value that is not a string is a programming error, not invalid data, so it throws.
 *
 * @param {unknown} value - The argument to check.
 * @param {string} name - The function name, for the error message.
 * @returns {string} The value, now known to be a string.
 * @throws {TypeError} when `value` is not a string.
 */
function requireString(value, name) {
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
 * @example
 * ```js
 * validate("IZR123456"); // { valid: true }
 * validate("§ZR123456"); // { valid: false, error: "Characters" }
 * ```
 *
 * @param {string} value - The identifier as typed or stored, with or without separators.
 * @returns {ValidationResult} `{ valid: true }`, or `{ valid: false, error }` naming the first
 *   rule broken. A valid value is well formed; it is not proof that the identifier was issued.
 * @throws {TypeError} when `value` is not a string.
 */
export function validate(value) {
    // Separators are removed first, then the identifier's own rules run on what remains.
    const error = validateCompact(compactUnchecked(requireString(value, "validate")));
    return error === null ? VALID : Object.freeze({ valid: false, error });
}

/**
 * True when {@link validate} accepts the identifier. Use it where only a yes or no is needed,
 * such as filtering a list; use {@link validate} when the reason matters.
 *
 * @example
 * ```js
 * isValid("IZR123456"); // true
 * isValid(""); // false
 * ```
 *
 * @param {string} value - The identifier as typed or stored.
 * @returns {boolean} Whether the identifier is well formed.
 * @throws {TypeError} when `value` is not a string.
 */
export function isValid(value) {
    return validateCompact(compactUnchecked(requireString(value, "isValid"))) === null;
}

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * {@link validate} calls this first, and {@link NederlandIdentiteitskaartNummer} stores its result. It never fails on
 * a string: validation, not normalization, decides whether a value is acceptable. Applying it
 * twice gives the same result as applying it once.
 *
 * @example
 * ```js
 * compact("IZR123456"); // "IZR123456"
 * ```
 *
 * @param {string} value - The identifier as typed or stored.
 * @returns {string} The compact form.
 * @throws {TypeError} when `value` is not a string.
 */
export function compact(value) {
    return compactUnchecked(requireString(value, "compact"));
}

/** Proves that a call to the {@link NederlandIdentiteitskaartNummer} constructor comes from this module. */
const CONSTRUCT = Symbol("NederlandIdentiteitskaartNummer");

/**
 * A National Identity Card Number (Netherlands) that has passed {@link validate}, held in its
 * {@link compact} form.
 *
 * The constructor is private: the only ways to make one are {@link NederlandIdentiteitskaartNummer.parse} and
 * {@link NederlandIdentiteitskaartNummer.tryParse}, and both validate first, so holding a `NederlandIdentiteitskaartNummer` proves the value
 * is well formed. Two spellings of one identifier give equal values.
 *
 * @example
 * ```js
 * const id = NederlandIdentiteitskaartNummer.parse("IZR123456");
 * id.value; // "IZR123456"
 * String(id); // "IZR123456"
 * JSON.stringify({ id }); // "{\"id\":\"IZR123456\"}"
 * ```
 */
export class NederlandIdentiteitskaartNummer {
    /** @type {string} */
    #value;

    /**
     * Private: use {@link NederlandIdentiteitskaartNummer.parse} or {@link NederlandIdentiteitskaartNummer.tryParse}.
     *
     * @private
     * @param {symbol} token - The module's private construction token.
     * @param {string} value - The compact form of a valid identifier.
     * @throws {TypeError} when called from outside this module.
     */
    constructor(token, value) {
        if (token !== CONSTRUCT) {
            throw new TypeError("NederlandIdentiteitskaartNummer: use NederlandIdentiteitskaartNummer.parse or NederlandIdentiteitskaartNummer.tryParse");
        }
        this.#value = value;
    }

    /**
     * Validates the identifier and keeps its {@link compact} form.
     *
     * @example
     * ```js
     * NederlandIdentiteitskaartNummer.parse("IZR123456").value; // "IZR123456"
     * ```
     *
     * @param {string} value - The identifier as typed or stored.
     * @returns {NederlandIdentiteitskaartNummer} The validated identifier.
     * @throws {IdentifierError} naming the first rule broken; see {@link validate}.
     * @throws {TypeError} when `value` is not a string.
     */
    static parse(value) {
        const normalized = compactUnchecked(requireString(value, "NederlandIdentiteitskaartNummer.parse"));
        const error = validateCompact(normalized);
        if (error !== null) throw new IdentifierError(error);
        return new NederlandIdentiteitskaartNummer(CONSTRUCT, normalized);
    }

    /**
     * Like {@link NederlandIdentiteitskaartNummer.parse}, but returns `undefined` instead of throwing for an invalid
     * value.
     *
     * @example
     * ```js
     * NederlandIdentiteitskaartNummer.tryParse("§ZR123456"); // undefined
     * ```
     *
     * @param {string} value - The identifier as typed or stored.
     * @returns {NederlandIdentiteitskaartNummer | undefined} The validated identifier, or `undefined` when it is invalid.
     * @throws {TypeError} when `value` is not a string.
     */
    static tryParse(value) {
        const normalized = compactUnchecked(requireString(value, "NederlandIdentiteitskaartNummer.tryParse"));
        return validateCompact(normalized) === null ? new NederlandIdentiteitskaartNummer(CONSTRUCT, normalized) : undefined;
    }

    /**
     * The identifier in its {@link compact} form.
     *
     * @returns {string}
     */
    get value() {
        return this.#value;
    }

    /**
     * True when both hold the same identifier (compared in {@link compact} form).
     *
     * @param {unknown} other - The identifier to compare with.
     * @returns {boolean}
     */
    equals(other) {
        return other instanceof NederlandIdentiteitskaartNummer && this.#value === other.#value;
    }

    /**
     * The {@link compact} form, without separators.
     *
     * @returns {string}
     */
    toString() {
        return this.#value;
    }

    /**
     * The {@link compact} form, so `JSON.stringify` writes the identifier as a string.
     *
     * @returns {string}
     */
    toJSON() {
        return this.#value;
    }
}

// ---------------------------------------------------------------------------------------------
// The validator. It receives the compact form and applies the scheme's rules in order,
// returning the first rule broken, or null when every rule passes. It returns exactly what the
// Rust crate's validator returns for the same input.

/**
 * The scheme's rules, applied in order to the compact form: the first rule broken, or `null`
 * when every rule passes. Returns exactly what the Rust crate's `validate_compact` returns.
 *
 * @param {string} s
 * @returns {ErrorKind | null}
 */
function validateCompact(s) {
    // Identity cards use the same document-number layout as Dutch passports.
    return dutchDocumentNumber(s);
}
/**
 * Checks the Dutch travel-document number layout: nine digits or upper-case letters
 * (else `Characters` or `Length`), two letters first, a digit last, and no letter O anywhere
 * (else `Structure`). No check digit is published, so none is applied.
 *
 * @param {string} s
 * @returns {ErrorKind | null}
 */
function dutchDocumentNumber(s) {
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

/**
 * Separators removed; see the exported `compact`.
 *
 * @param {string} value
 * @returns {string}
 */
function compactUnchecked(value) {
    return stripSeparators(value);
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
// packages share no code and have no dependencies.

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * @param {string} value
 * @returns {string}
 */
function stripSeparators(value) {
    return value.replace(/[ .\-/]/g, "");
}

/**
 * True when `s` is non-empty and every character is an ASCII digit.
 *
 * @param {string} s
 * @returns {boolean}
 */
function isDigits(s) {
    return /^[0-9]+$/.test(s);
}

/**
 * True when `s` is non-empty and every character is an ASCII upper-case letter.
 *
 * @param {string} s
 * @returns {boolean}
 */
function isUpper(s) {
    return /^[A-Z]+$/.test(s);
}

/**
 * True when `s` is non-empty and every character is an ASCII digit or upper-case letter.
 *
 * @param {string} s
 * @returns {boolean}
 */
function isUpperAlnum(s) {
    return /^[0-9A-Z]+$/.test(s);
}
