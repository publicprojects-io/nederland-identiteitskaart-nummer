package io.publicprojects.nederland_identiteitskaart_nummer

/**
 * A National Identity Card Number (Netherlands) that has passed validate, held in its compact form;
 * its companion object holds the functions that validate one.
 *
 * Nine characters: positions 1 and 2 are uppercase letters [A-Z] except O; positions 3–8 are
 * alphanumeric [A-Z][0-9] except the letter O; position 9 is a digit [0-9]. The character O is
 * disallowed (to avoid confusion with 0), but the digit 0 is allowed.
 *
 * Nine upper-case characters in the passport-number layout: two letters, six letters or digits, and
 * a digit. The letter O is never used (the digit 0 is). No check digit is published.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * The constructor is private: the only ways to make a value are [parse] and [parseOrNull], and
 * both validate first, so holding one proves the value is well formed. Equality uses the compact
 * form, so two spellings of the same identifier are equal. This is a plain class rather than a
 * value class so that Java callers see ordinary method names.
 *
 * This package is the Kotlin twin of the Rust crate `nederland-identiteitskaart-nummer`: same
 * rules, same error kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * ```kotlin
 * NederlandIdentiteitskaartNummer.validate("IZR123456") // null
 * NederlandIdentiteitskaartNummer.parse("IZR123456").value // "IZR123456"
 * ```
 *
 * @property value The identifier in its [compact] form.
 */
class NederlandIdentiteitskaartNummer private constructor(val value: String) : Comparable<NederlandIdentiteitskaartNummer> {
    /** True when both hold the same compact form. */
    override fun equals(other: Any?): Boolean = other is NederlandIdentiteitskaartNummer && value == other.value

    override fun hashCode(): Int = value.hashCode()

    /** Orders by the compact form. */
    override fun compareTo(other: NederlandIdentiteitskaartNummer): Int = value.compareTo(other.value)

    /** The [compact] form, without separators. */
    override fun toString(): String = value

    companion object {
        /**
         * Validates a National Identity Card Number (Netherlands). The value is first
         * reduced to its [compact] form; the rules then run in order and the first one broken is
         * returned. The errors this identifier can report, in that order:
         *
         * - [ErrorKind.CHARACTERS]: a character outside the identifier's alphabet, such as a letter
         *   where only digits belong, a lower-case letter, or a symbol.
         * - [ErrorKind.LENGTH]: too few or too many characters once separators are removed.
         * - [ErrorKind.STRUCTURE]: a rule of the scheme is broken, such as an unassigned prefix, a
         *   reserved block, a region code that does not exist, or a serial that is never issued.
         *
         * @param value the identifier as typed or stored, with or without separators
         * @return null when every rule passes, otherwise the first rule broken. A passing value is
         *     well formed; it is not proof that the identifier was issued.
         */
        @JvmStatic
        fun validate(value: String): ErrorKind? =
            // Separators are removed first, then the identifier's own rules run on what remains.
            validateCompact(compactUnchecked(value))

        /**
         * True when [validate] accepts the identifier.
         *
         * @param value the identifier as typed or stored
         */
        @JvmStatic
        fun isValid(value: String): Boolean = validate(value) == null

        /**
         * The identifier with its separators (space, dot, dash, slash) removed; nothing else is
         * touched.
         *
         * [validate] calls this first, and [NederlandIdentiteitskaartNummer] stores its result. It
         * never fails on a string: validation, not normalization, decides whether a value is
         * acceptable. Applying it twice gives the same result as applying it once.
         *
         * @param value the identifier as typed or stored
         * @return the compact form
         */
        @JvmStatic
        fun compact(value: String): String = compactUnchecked(value)

        /**
         * Validates the identifier and keeps its [compact] form.
         *
         * @param value the identifier as typed or stored
         * @return the validated identifier
         * @throws IdentifierException naming the first rule broken
         */
        @JvmStatic
        fun parse(value: String): NederlandIdentiteitskaartNummer {
            validate(value)?.let { throw IdentifierException(it) }
            return NederlandIdentiteitskaartNummer(compactUnchecked(value))
        }

        /**
         * Like [parse], but returns null instead of throwing for an invalid value.
         *
         * @param value the identifier as typed or stored
         * @return the validated identifier, or null
         */
        @JvmStatic
        fun parseOrNull(value: String): NederlandIdentiteitskaartNummer? = if (isValid(value)) NederlandIdentiteitskaartNummer(compactUnchecked(value)) else null

        // -------------------------------------------------------------------------------------
        // The validator. It receives the compact form and applies the scheme's rules in order,
        // returning the first rule broken, or null when every rule passes. It returns exactly
        // what the Rust crate's validator returns for the same input.

        private fun validateCompact(s: String): ErrorKind? {
            // Identity cards use the same document-number layout as Dutch passports.
            return dutchDocumentNumber(s)
        }
        /**
         * Checks the Dutch travel-document number layout: nine digits or upper-case letters (else
         * CHARACTERS or LENGTH), two letters first, a digit last, and no letter O anywhere (else
         * STRUCTURE). No check digit is published, so none is applied.
         */
        private fun dutchDocumentNumber(s: String): ErrorKind? {
            // Only digits and upper-case letters may appear.
            if (!isUpperAlnum(s)) {
                return ErrorKind.CHARACTERS
            }
            // The document number is always nine characters.
            if (s.length != 9) {
                return ErrorKind.LENGTH
            }
            // Positions 0-1 are letters, position 8 is a digit, positions 2-7 may be either; the
            // letter O is never issued so it cannot be confused with the digit 0.
            val shape = isUpper(s.substring(0, 2)) && s[8] in '0'..'9' && s.indexOf('O') < 0
            // Any deviation from that layout is a Structure error.
            return if (shape) null else ErrorKind.STRUCTURE
        }

        /** Separators removed; see [compact]. */
        private fun compactUnchecked(value: String): String = stripSeparators(value)
    }
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
// packages share no code and have no dependencies beyond the Kotlin standard library.

/** The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched. */
private fun stripSeparators(value: String): String =
    value.filter { it != ' ' && it != '.' && it != '-' && it != '/' }

/** True when [s] is non-empty and every character is an ASCII upper-case letter. */
private fun isUpper(s: String): Boolean = s.isNotEmpty() && s.all { it in 'A'..'Z' }

/** True when [s] is non-empty and every character is an ASCII digit or upper-case letter. */
private fun isUpperAlnum(s: String): Boolean =
    s.isNotEmpty() && s.all { it in '0'..'9' || it in 'A'..'Z' }
