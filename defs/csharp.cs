// ==== nederland-identiteitskaart-nummer
private static E? ValidateCompact(string s)
{
    // Identity cards use the same document-number layout as Dutch passports.
    return DutchDocumentNumber(s);
}
/// <summary>
/// Checks the Dutch travel-document number layout: nine digits or upper-case letters (else
/// <c>Characters</c> or <c>Length</c>), two letters first, a digit last, and no letter O
/// anywhere (else <c>Structure</c>). No check digit is published, so none is applied.
/// </summary>
private static E? DutchDocumentNumber(string s)
{
    // Only digits and upper-case letters may appear.
    if (!IsUpperAlnum(s))
    {
        return E.Characters;
    }
    // The document number is always nine characters.
    if (s.Length != 9)
    {
        return E.Length;
    }
    // Positions 0-1 are letters, position 8 is a digit, positions 2-7 may be either; the
    // letter O is never issued so it cannot be confused with the digit 0.
    var shape = IsUpper(s[..2]) && s[8] is >= '0' and <= '9' && !s.Contains('O');
    // Any deviation from that layout is a Structure error.
    return shape ? null : E.Structure;
}
// TESTS
/// <summary>Covers worked cases.</summary>
[Fact]
public void CoversWorkedCases()
{
    Assert.Equal(E.Length, Id.Validate("IZR12345"));
    Assert.Equal(E.Structure, Id.Validate("0ZR123456"));
}
