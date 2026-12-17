# ==== nederland-identiteitskaart-nummer
defp validate_compact(s) do
  # Identity cards use the same document-number layout as Dutch passports.
  dutch_document_number(s)
end

# Checks the Dutch travel-document number layout: nine digits or upper-case letters
# (else `Characters` or `Length`), two letters first, a digit last, and no letter O anywhere
# (else `Structure`). No check digit is published, so none is applied.
defp dutch_document_number(s) do
  cond do
    # Only digits and upper-case letters may appear.
    not is_upper_alnum(s) ->
      {:error, :characters}

    # The document number is always nine characters.
    byte_size(s) != 9 ->
      {:error, :length}

    true ->
      # Positions 0-1 are letters, position 8 is a digit, positions 2-7 may be either; the
      # letter O is never issued so it cannot be confused with the digit 0.
      shape =
        is_upper(binary_part(s, 0, 2)) and :binary.at(s, 8) in ?0..?9 and
          ?O not in :binary.bin_to_list(s)

      # Any deviation from that layout is a Structure error.
      if shape, do: :ok, else: {:error, :structure}
  end
end
# TESTS
test "covers worked cases" do
  expect("IZR12345", :length)
  expect("0ZR123456", :structure)
end
