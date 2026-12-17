// ==== nederland-identiteitskaart-nummer
func validateCompact(s string) ErrorKind {
	// Identity cards use the same document-number layout as Dutch passports.
	return dutchDocumentNumber(s)
}

// dutchDocumentNumber checks the Dutch travel-document number layout: nine digits or
// upper-case letters (else Characters or Length), two letters first, a digit last, and no
// letter O anywhere (else Structure). No check digit is published, so none is applied.
func dutchDocumentNumber(s string) ErrorKind {
	// Only digits and upper-case letters may appear.
	if !isUpperAlnum(s) {
		return Characters
	}
	// The document number is always nine characters.
	if len(s) != 9 {
		return Length
	}
	// Positions 0-1 are letters, position 8 is a digit, positions 2-7 may be either; the
	// letter O is never issued so it cannot be confused with the digit 0.
	hasO := false
	for i := 0; i < len(s); i++ {
		if s[i] == 'O' {
			hasO = true
		}
	}
	shape := isUpper(s[:2]) && s[8] >= '0' && s[8] <= '9' && !hasO
	// Any deviation from that layout is a Structure error.
	if shape {
		return none
	}
	return Structure
}
// TESTS
func TestCoversWorkedCases(t *testing.T) {
	expect(t, "IZR12345", Length)
	expect(t, "0ZR123456", Structure)
}
