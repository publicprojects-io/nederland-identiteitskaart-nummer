// ==== nederland-identiteitskaart-nummer
// EXAMPLE: "IZR123456"
/// Nine upper-case characters in the passport-number layout: two letters, six letters or
/// digits, and a digit. The letter O is never used (the digit 0 is). No check digit is
/// published.
fn validate_compact(s: &str) -> Result<(), E> {
    // Identity cards use the same document-number layout as Dutch passports.
    dutch_document_number(s)
}
/// Checks the Dutch travel-document number layout: nine digits or upper-case letters
/// (else `Characters` or `Length`), two letters first, a digit last, and no letter O anywhere
/// (else `Structure`). No check digit is published, so none is applied.
fn dutch_document_number(s: &str) -> Result<(), E> {
    // Only digits and upper-case letters may appear.
    if !is_upper_alnum(s) {
        return Err(E::Characters);
    }
    // The document number is always nine characters.
    if s.len() != 9 {
        return Err(E::Length);
    }
    let b = s.as_bytes();
    // Positions 0-1 are letters, position 8 is a digit, positions 2-7 may be either; the
    // letter O is never issued so it cannot be confused with the digit 0.
    let shape = is_upper(&s[..2]) && b[8].is_ascii_digit() && !b.contains(&b'O');
    // Any deviation from that layout is a Structure error.
    if shape { Ok(()) } else { Err(E::Structure) }
}
// TESTS
#[test]
fn covers_worked_cases() {
    assert_eq!(validate("IZR12345"), Err(E::Length));
    assert_eq!(validate("0ZR123456"), Err(E::Structure));
}
