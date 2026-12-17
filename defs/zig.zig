// ==== nederland-identiteitskaart-nummer
/// The longest compact form a valid value can have.
const max_compact_length: usize = 9;

fn validateCompact(s: []const u8) ?ErrorKind {
    // Identity cards use the same document-number layout as Dutch passports.
    return dutchDocumentNumber(s);
}
/// Checks the Dutch travel-document number layout: nine digits or upper-case letters
/// (else `Characters` or `Length`), two letters first, a digit last, and no letter O anywhere
/// (else `Structure`). No check digit is published, so none is applied.
fn dutchDocumentNumber(s: []const u8) ?ErrorKind {
    // Only digits and upper-case letters may appear.
    if (!isUpperAlnum(s)) return .characters;
    // The document number is always nine characters.
    if (s.len != 9) return .length;
    // Positions 0-1 are letters, position 8 is a digit, positions 2-7 may be either; the
    // letter O is never issued so it cannot be confused with the digit 0.
    const shape = isUpper(s[0..2]) and isAsciiDigit(s[8]) and std.mem.indexOfScalar(u8, s, 'O') == null;
    // Any deviation from that layout is a Structure error.
    if (shape) return null;
    return .structure;
}
// TESTS
test "covers_worked_cases" {
    try expect("IZR12345", .length);
    try expect("0ZR123456", .structure);
}
