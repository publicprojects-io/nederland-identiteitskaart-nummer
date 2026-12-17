// ==== nederland-identiteitskaart-nummer
/* Checks the Dutch travel-document number layout: nine digits or upper-case letters
 * (else Characters or Length), two letters first, a digit last, and no letter O anywhere
 * (else Structure). No check digit is published, so none is applied. */
static E dutch_document_number(const char *s, size_t n) {
    // Only digits and upper-case letters may appear.
    if (!is_upper_alnum(s, n)) {
        return E_CHARACTERS;
    }
    // The document number is always nine characters.
    if (n != 9) {
        return E_LENGTH;
    }
    // Positions 0-1 are letters, position 8 is a digit, positions 2-7 may be either; the
    // letter O is never issued so it cannot be confused with the digit 0.
    bool shape = is_upper(s, 2) && is_digit(s[8]);
    for (size_t i = 0; i < n; i++) {
        if (s[i] == 'O') {
            shape = false;
        }
    }
    // Any deviation from that layout is a Structure error.
    if (shape) {
        return E_OK;
    }
    return E_STRUCTURE;
}
static E validate_compact(const char *s, size_t n) {
    // Identity cards use the same document-number layout as Dutch passports.
    return dutch_document_number(s, n);
}
// TESTS
static void test_covers_worked_cases(void) {
    expect("IZR12345", E_LENGTH);
    expect("0ZR123456", E_STRUCTURE);
}
