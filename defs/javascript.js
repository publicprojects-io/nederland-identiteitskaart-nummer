// ==== nederland-identiteitskaart-nummer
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
// TESTS
test("covers worked cases", () => {
    assert.deepEqual(validate("IZR12345"), { valid: false, error: "Length" });
    assert.deepEqual(validate("0ZR123456"), { valid: false, error: "Structure" });
});
