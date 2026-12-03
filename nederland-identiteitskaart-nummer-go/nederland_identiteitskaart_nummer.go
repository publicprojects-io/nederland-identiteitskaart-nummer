// Package nederland_identiteitskaart_nummer validates the National Identity Card Number of
// Netherlands (Identiteitskaart-nummer).
//
// Nine characters: positions 1 and 2 are uppercase letters [A-Z] except O; positions 3–8 are
// alphanumeric [A-Z][0-9] except the letter O; position 9 is a digit [0-9]. The character O is
// disallowed (to avoid confusion with 0), but the digit 0 is allowed.
//
// Nine upper-case characters in the passport-number layout: two letters, six letters or digits, and
// a digit. The letter O is never used (the digit 0 is). No check digit is published.
//
// The rules are tried in order and the first one broken is reported:
//
//   - Characters: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
//   - Length: too few or too many characters once separators are removed.
//   - Structure: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
//
// Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
// that passes is well formed; it does not prove that the identifier was issued.
//
// This module is the Go twin of the Rust crate nederland-identiteitskaart-nummer: same rules, same
// error kinds, same worked examples. The contract is in spec/index.md.
package nederland_identiteitskaart_nummer

// ErrorKind is why an identifier failed validation: which rule it broke. It implements error,
// and its message never contains any part of the input, so it is safe to log. The kinds are the
// same in every identifier module of this family, and match the Rust crates' Error variants.
type ErrorKind int

// none is the internal "no rule broken" result of the validator; Validate turns it into nil.
const none ErrorKind = -1

const (
	// Characters: Characters that cannot appear in this identifier. For this identifier: a character
	// outside the identifier's alphabet, such as a letter where only digits belong, a lower-case
	// letter, or a symbol.
	Characters ErrorKind = iota

	// Length: The wrong number of characters. For this identifier: too few or too many characters once
	// separators are removed.
	Length

	// Checksum: The check digit or check letter does not match. Never reported by this identifier; it
	// exists so that every identifier package has the same error kinds.
	Checksum

	// Date: An embedded date of birth that is not a real calendar date. Never reported by this
	// identifier; it exists so that every identifier package has the same error kinds.
	Date

	// Structure: Another structural rule of the scheme (an unassigned prefix, a reserved block, an
	// impossible serial). For this identifier: a rule of the scheme is broken, such as an unassigned
	// prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
	Structure
)

// Error returns a short lower-case description of the rule, the same text as the Rust crate's
// Display. It never contains any part of the input.
func (k ErrorKind) Error() string {
	switch k {
	case Characters:
		return "characters that cannot appear in this identifier"
	case Length:
		return "the wrong number of characters"
	case Checksum:
		return "the check digit or check letter does not match"
	case Date:
		return "an embedded date that is not a real calendar date"
	case Structure:
		return "a structural rule of the scheme is broken"
	}
	return "unknown error kind"
}

// String returns the kind's name, such as "Checksum".
func (k ErrorKind) String() string {
	switch k {
	case Characters:
		return "Characters"
	case Length:
		return "Length"
	case Checksum:
		return "Checksum"
	case Date:
		return "Date"
	case Structure:
		return "Structure"
	}
	return "ErrorKind(?)"
}

// Validate validates a National Identity Card Number (Netherlands). The value is first reduced to
// its Compact form; the rules then run in order and the first one broken is returned as an
// ErrorKind. It returns nil when every rule passes. A passing value is well formed; it is not proof
// that the identifier was issued.
func Validate(value string) error {
	// Separators are removed first, then the identifier's own rules run on what remains.
	if k := validateCompact(compactUnchecked(value)); k != none {
		return k
	}
	return nil
}

// IsValid reports whether Validate accepts the identifier.
func IsValid(value string) bool {
	return Validate(value) == nil
}

// Compact returns the form that is validated and stored. The identifier with its separators (space,
// dot, dash, slash) removed; nothing else is touched. It never fails: validation, not
// normalization, decides whether a value is acceptable. Applying it twice gives the same result as
// applying it once.
func Compact(value string) string {
	return compactUnchecked(value)
}

// NederlandIdentiteitskaartNummer is a National Identity Card Number (Netherlands) that has passed
// Validate, held in its Compact form. Make one with Parse; two spellings of one identifier give
// equal values. The zero value holds an empty string and was never validated.
type NederlandIdentiteitskaartNummer struct {
	value string
}

// Parse validates the identifier and keeps its Compact form. The error, when not nil, is the
// ErrorKind of the first rule broken.
func Parse(value string) (NederlandIdentiteitskaartNummer, error) {
	normalized := compactUnchecked(value)
	if k := validateCompact(normalized); k != none {
		return NederlandIdentiteitskaartNummer{}, k
	}
	return NederlandIdentiteitskaartNummer{value: normalized}, nil
}

// String returns the Compact form, without separators.
func (id NederlandIdentiteitskaartNummer) String() string {
	return id.value
}

// MarshalText returns the Compact form, so encoding/json writes the identifier as a string.
func (id NederlandIdentiteitskaartNummer) MarshalText() ([]byte, error) {
	return []byte(id.value), nil
}

// UnmarshalText validates the text as Parse does.
func (id *NederlandIdentiteitskaartNummer) UnmarshalText(text []byte) error {
	parsed, err := Parse(string(text))
	if err != nil {
		return err
	}
	*id = parsed
	return nil
}

// ---------------------------------------------------------------------------------------------
// The validator. It receives the compact form and applies the scheme's rules in order,
// returning the first rule broken, or none when every rule passes. It returns exactly what the
// Rust crate's validator returns for the same input.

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

// compactUnchecked removes separators; see Compact.
func compactUnchecked(value string) string {
	return stripSeparators(value)
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier module carries its own copy of the helpers it uses, so the
// modules share no code and have no dependencies.

// stripSeparators returns the identifier with its separators (space, dot, dash, slash)
// removed; nothing else is touched.
func stripSeparators(value string) string {
	out := make([]byte, 0, len(value))
	for i := 0; i < len(value); i++ {
		switch value[i] {
		case ' ', '.', '-', '/':
		default:
			out = append(out, value[i])
		}
	}
	return string(out)
}

// isUpper reports whether s is non-empty and every byte is an ASCII upper-case letter.
func isUpper(s string) bool {
	if len(s) == 0 {
		return false
	}
	for i := 0; i < len(s); i++ {
		if s[i] < 'A' || s[i] > 'Z' {
			return false
		}
	}
	return true
}

// isUpperAlnum reports whether s is non-empty and every byte is an ASCII digit or upper-case
// letter.
func isUpperAlnum(s string) bool {
	if len(s) == 0 {
		return false
	}
	for i := 0; i < len(s); i++ {
		c := s[i]
		if !((c >= '0' && c <= '9') || (c >= 'A' && c <= 'Z')) {
			return false
		}
	}
	return true
}
