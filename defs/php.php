// ==== nederland-identiteitskaart-nummer
private static function validateCompact(string $s): ?ErrorKind
{
    // Identity cards use the same document-number layout as Dutch passports.
    return self::dutchDocumentNumber($s);
}

/**
 * Checks the Dutch travel-document number layout: nine digits or upper-case letters (else
 * Characters or Length), two letters first, a digit last, and no letter O anywhere (else
 * Structure). No check digit is published, so none is applied.
 */
private static function dutchDocumentNumber(string $s): ?ErrorKind
{
    // Only digits and upper-case letters may appear.
    if (!self::isUpperAlnum($s)) {
        return ErrorKind::Characters;
    }
    // The document number is always nine characters.
    if (strlen($s) !== 9) {
        return ErrorKind::Length;
    }
    // Positions 0-1 are letters, position 8 is a digit, positions 2-7 may be either; the
    // letter O is never issued so it cannot be confused with the digit 0.
    $shape = self::isUpper(substr($s, 0, 2)) && self::isDigits($s[8]) && !str_contains($s, 'O');
    // Any deviation from that layout is a Structure error.
    return $shape ? null : ErrorKind::Structure;
}
// TESTS
public function testCoversWorkedCases(): void
{
    $this->expect('IZR12345', ErrorKind::Length);
    $this->expect('0ZR123456', ErrorKind::Structure);
}
