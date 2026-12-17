// ==== nederland-identiteitskaart-nummer
private func validateCompact(_ s: [UInt8]) -> ErrorKind? {
    // Identity cards use the same document-number layout as Dutch passports.
    dutchDocumentNumber(s)
}
/// Checks the Dutch travel-document number layout: nine digits or upper-case letters
/// (else `Characters` or `Length`), two letters first, a digit last, and no letter O anywhere
/// (else `Structure`). No check digit is published, so none is applied.
private func dutchDocumentNumber(_ s: [UInt8]) -> ErrorKind? {
    // Only digits and upper-case letters may appear.
    if !isUpperAlnum(s) {
        return .characters
    }
    // The document number is always nine characters.
    if s.count != 9 {
        return .length
    }
    // Positions 0-1 are letters, position 8 is a digit, positions 2-7 may be either; the
    // letter O is never issued so it cannot be confused with the digit 0.
    let shape = isUpper(s[0..<2]) && isDigits(s[8...]) && !s.contains(UInt8(ascii: "O"))
    // Any deviation from that layout is a Structure error.
    if shape {
        return nil
    }
    return .structure
}
// TESTS
func testCoversWorkedCases() {
    expect("IZR12345", .length)
    expect("0ZR123456", .structure)
}
