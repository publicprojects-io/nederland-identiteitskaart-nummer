/**
 * @file nederland_identiteitskaart_nummer.h
 * @brief Validate the National Identity Card Number of Netherlands (Identiteitskaart-nummer).
 *
 * Nine characters: positions 1 and 2 are uppercase letters [A-Z] except O; positions 3–8 are
 * alphanumeric [A-Z][0-9] except the letter O; position 9 is a digit [0-9]. The character O is
 * disallowed (to avoid confusion with 0), but the digit 0 is allowed.
 *
 * Nine upper-case characters in the passport-number layout: two letters, six letters or digits, and
 * a digit. The letter O is never used (the digit 0 is). No check digit is published.
 *
 * The rules are tried in order and the first one broken is reported:
 *
 * - NEDERLAND_IDENTITEITSKAART_NUMMER_CHARACTERS: a character outside the identifier's alphabet,
 *   such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - NEDERLAND_IDENTITEITSKAART_NUMMER_LENGTH: too few or too many characters once separators are
 *   removed.
 * - NEDERLAND_IDENTITEITSKAART_NUMMER_STRUCTURE: a rule of the scheme is broken, such as an
 *   unassigned prefix, a reserved block, a region code that does not exist, or a serial that is
 *   never issued.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * Strings are NUL-terminated and read as bytes (UTF-8), exactly as the Rust crate reads its
 * &str. Every function is total: it returns for any string of any length and any bytes, never
 * reads or writes out of bounds, and keeps no state, so it is safe to call from any thread.
 *
 * This library is the C twin of the Rust crate nederland-identiteitskaart-nummer: same rules, same
 * error kinds, same worked examples. The contract is in spec/index.md.
 */
#ifndef NEDERLAND_IDENTITEITSKAART_NUMMER_H
#define NEDERLAND_IDENTITEITSKAART_NUMMER_H

#include <stdbool.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

/**
 * The result of validation: NEDERLAND_IDENTITEITSKAART_NUMMER_OK, or why the identifier failed
 * (which rule it broke).
 *
 * The error kinds are the same in every identifier library of this family, and match the Rust
 * crates' Error variants. Describe one with nederland_identiteitskaart_nummer_describe(); the
 * description never contains any part of the input, so it is safe to log.
 */
typedef enum nederland_identiteitskaart_nummer_result {
    /** Every rule passes: the value is well formed. */
    NEDERLAND_IDENTITEITSKAART_NUMMER_OK = 0,
    /**
     * Characters: Characters that cannot appear in this identifier. For this identifier: a
     * character outside the identifier's alphabet, such as a letter where only digits belong, a
     * lower-case letter, or a symbol.
     */
    NEDERLAND_IDENTITEITSKAART_NUMMER_CHARACTERS = 1,
    /**
     * Length: The wrong number of characters. For this identifier: too few or too many characters
     * once separators are removed.
     */
    NEDERLAND_IDENTITEITSKAART_NUMMER_LENGTH = 2,
    /**
     * Checksum: The check digit or check letter does not match. Never reported by this identifier;
     * it exists so that every identifier package has the same error kinds.
     */
    NEDERLAND_IDENTITEITSKAART_NUMMER_CHECKSUM = 3,
    /**
     * Date: An embedded date of birth that is not a real calendar date. Never reported by this
     * identifier; it exists so that every identifier package has the same error kinds.
     */
    NEDERLAND_IDENTITEITSKAART_NUMMER_DATE = 4,
    /**
     * Structure: Another structural rule of the scheme (an unassigned prefix, a reserved block, an
     * impossible serial). For this identifier: a rule of the scheme is broken, such as an
     * unassigned prefix, a reserved block, a region code that does not exist, or a serial that is
     * never issued.
     */
    NEDERLAND_IDENTITEITSKAART_NUMMER_STRUCTURE = 5,
} nederland_identiteitskaart_nummer_result;

/**
 * The size of nederland_identiteitskaart_nummer_value::compact: longer than the compact form of any
 * valid value.
 */
#define NEDERLAND_IDENTITEITSKAART_NUMMER_VALUE_CAPACITY 64

/**
 * A National Identity Card Number (Netherlands) that has passed
 * nederland_identiteitskaart_nummer_validate(), held in its compact form. Make one with
 * nederland_identiteitskaart_nummer_parse(); two spellings of one identifier give equal compact
 * strings (compare them with strcmp).
 */
typedef struct nederland_identiteitskaart_nummer_value {
    /** The compact form, NUL-terminated. */
    char compact[NEDERLAND_IDENTITEITSKAART_NUMMER_VALUE_CAPACITY];
} nederland_identiteitskaart_nummer_value;

/**
 * Validates a National Identity Card Number (Netherlands). The value is first reduced to its
 * compact form (see nederland_identiteitskaart_nummer_compact()); the rules then run in order and
 * the first one broken is returned. A passing value is well formed; it is not proof that the
 * identifier was issued.
 *
 * @param value A NUL-terminated string, read as UTF-8 bytes. NULL is rejected as
 *              NEDERLAND_IDENTITEITSKAART_NUMMER_CHARACTERS.
 * @return NEDERLAND_IDENTITEITSKAART_NUMMER_OK when every rule passes, otherwise the kind of the
 *     first rule broken.
 */
nederland_identiteitskaart_nummer_result nederland_identiteitskaart_nummer_validate(const char *value);

/**
 * True when nederland_identiteitskaart_nummer_validate() returns
 * NEDERLAND_IDENTITEITSKAART_NUMMER_OK.
 *
 * @param value A NUL-terminated string, or NULL (which is not valid).
 */
bool nederland_identiteitskaart_nummer_is_valid(const char *value);

/**
 * As nederland_identiteitskaart_nummer_validate(), for a string given by its bytes and length
 * rather than NUL-terminated, so
 * it may contain NUL bytes (which no identifier allows).
 *
 * @param value  The bytes of the string; NULL is rejected as
 *               NEDERLAND_IDENTITEITSKAART_NUMMER_CHARACTERS.
 * @param length The number of bytes.
 */
nederland_identiteitskaart_nummer_result nederland_identiteitskaart_nummer_validate_n(const char *value, size_t length);

/**
 * True when nederland_identiteitskaart_nummer_validate_n() returns
 * NEDERLAND_IDENTITEITSKAART_NUMMER_OK.
 *
 * @param value  The bytes of the string, or NULL (which is not valid).
 * @param length The number of bytes.
 */
bool nederland_identiteitskaart_nummer_is_valid_n(const char *value, size_t length);

/**
 * Writes the form that is validated and stored. The identifier with its separators (space, dot,
 * dash, slash) removed; nothing else is touched. It never fails: validation, not normalization,
 * decides whether a value is acceptable. Applying it twice gives the same result as applying it
 * once.
 *
 * It behaves like snprintf: it returns the length of the whole compact form (without the NUL)
 * and, when out_size is not zero, writes as much of it as fits in out_size - 1 bytes followed by
 * a NUL. The result was cut short exactly when the return value is out_size or more; a cut may
 * fall inside a multi-byte character. Nothing is written when out_size is zero.
 *
 * @param value    A NUL-terminated string; NULL compacts to the empty string.
 * @param out      The buffer to write to; may be NULL (nothing is written).
 * @param out_size The size of out in bytes.
 * @return The length of the compact form, which may be more than out_size - 1.
 */
size_t nederland_identiteitskaart_nummer_compact(const char *value, char *out, size_t out_size);

/**
 * As nederland_identiteitskaart_nummer_compact(), for a string given by its bytes and length rather
 * than NUL-terminated. A NUL
 * byte in the value is kept in the compact form like any other non-separator byte, so use the
 * returned length rather than strlen on the result.
 *
 * @param value    The bytes of the string; NULL compacts to the empty string.
 * @param length   The number of bytes.
 * @param out      The buffer to write to; may be NULL (nothing is written).
 * @param out_size The size of out in bytes.
 * @return The length of the compact form, which may be more than out_size - 1.
 */
size_t nederland_identiteitskaart_nummer_compact_n(const char *value, size_t length, char *out, size_t out_size);

/**
 * Validates the value as nederland_identiteitskaart_nummer_validate() does and, when it is valid,
 * keeps its compact form.
 *
 * @param value A NUL-terminated string, or NULL (rejected as
 *              NEDERLAND_IDENTITEITSKAART_NUMMER_CHARACTERS).
 * @param out   Receives the compact form when the result is NEDERLAND_IDENTITEITSKAART_NUMMER_OK,
 *              and the empty string
 *              otherwise; NULL is rejected as NEDERLAND_IDENTITEITSKAART_NUMMER_CHARACTERS.
 * @return The same result as nederland_identiteitskaart_nummer_validate().
 */
nederland_identiteitskaart_nummer_result nederland_identiteitskaart_nummer_parse(const char *value, nederland_identiteitskaart_nummer_value *out);

/**
 * A short lower-case description of a result, the same text as the Rust crate's Display for
 * the matching Error (and "valid" for NEDERLAND_IDENTITEITSKAART_NUMMER_OK). It never contains any
 * part of the input.
 *
 * @param result A nederland_identiteitskaart_nummer_result value.
 * @return A static string; "unknown result" for a value outside the enum.
 */
const char *nederland_identiteitskaart_nummer_describe(nederland_identiteitskaart_nummer_result result);

#ifdef __cplusplus
}
#endif

#endif /* NEDERLAND_IDENTITEITSKAART_NUMMER_H */
