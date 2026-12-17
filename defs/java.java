// ==== nederland-identiteitskaart-nummer
private static ErrorKind validateCompact(String s) {
    // Identity cards use the same document-number layout as Dutch passports.
    return dutchDocumentNumber(s);
}
/**
 * Checks the Dutch travel-document number layout: nine digits or upper-case letters (else
 * {@code CHARACTERS} or {@code LENGTH}), two letters first, a digit last, and no letter O
 * anywhere (else {@code STRUCTURE}). No check digit is published, so none is applied.
 */
private static ErrorKind dutchDocumentNumber(String s) {
    // Only digits and upper-case letters may appear.
    if (!isUpperAlnum(s)) {
        return ErrorKind.CHARACTERS;
    }
    // The document number is always nine characters.
    if (s.length() != 9) {
        return ErrorKind.LENGTH;
    }
    // Positions 0-1 are letters, position 8 is a digit, positions 2-7 may be either; the
    // letter O is never issued so it cannot be confused with the digit 0.
    char last = s.charAt(8);
    boolean shape = isUpper(s.substring(0, 2)) && last >= '0' && last <= '9' && s.indexOf('O') < 0;
    // Any deviation from that layout is a Structure error.
    return shape ? null : ErrorKind.STRUCTURE;
}
// TESTS
@Test
void coversWorkedCases() {
    expect("IZR12345", ErrorKind.LENGTH);
    expect("0ZR123456", ErrorKind.STRUCTURE);
}
