defmodule PublicProjects.NederlandIdentiteitskaartNummer do
  @moduledoc ~S"""
  Validates the National Identity Card Number of Netherlands (Identiteitskaart-nummer).

  Nine characters: positions 1 and 2 are uppercase letters [A-Z] except O; positions 3–8 are
  alphanumeric [A-Z][0-9] except the letter O; position 9 is a digit [0-9]. The character O is
  disallowed (to avoid confusion with 0), but the digit 0 is allowed.

  Nine upper-case characters in the passport-number layout: two letters, six letters or digits,
  and a digit. The letter O is never used (the digit 0 is). No check digit is published.

  The rules are tried in order and the first one broken is reported:

  * `:characters`: a character outside the identifier's alphabet, such as a letter where only
    digits belong, a lower-case letter, or a symbol.
  * `:length`: too few or too many characters once separators are removed.
  * `:structure`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block,
    a region code that does not exist, or a serial that is never issued.

  Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
  that passes is well formed; it does not prove that the identifier was issued.

  ## Examples

      iex> PublicProjects.NederlandIdentiteitskaartNummer.validate("IZR123456")
      :ok
      iex> PublicProjects.NederlandIdentiteitskaartNummer.validate("§ZR123456")
      {:error, :characters}
      iex> PublicProjects.NederlandIdentiteitskaartNummer.compact("IZR123456")
      "IZR123456"

  This module is the Elixir twin of the Rust crate `nederland-identiteitskaart-nummer`: same
  rules, same error kinds, same worked examples. The contract is in `spec/index.md`.
  """

  @enforce_keys [:value]
  defstruct [:value]

  @typedoc """
  A National Identity Card Number (Netherlands) that has passed `validate/1`, held in its compact
  form. Make one with `parse/1` or `parse!/1`; two spellings of one identifier give equal structs.
  """
  @type t :: %__MODULE__{value: String.t()}

  @typedoc """
  Why an identifier failed validation: which rule it broke. The kinds are the same in every
  identifier package of this family, and match the Rust crates' `Error` variants:

  * `:characters`: Characters that cannot appear in this identifier. For this identifier: a
    character outside the identifier's alphabet, such as a letter where only digits belong, a
    lower-case letter, or a symbol.
  * `:length`: The wrong number of characters. For this identifier: too few or too many characters
    once separators are removed.
  * `:checksum`: The check digit or check letter does not match. Never reported by this
    identifier; it exists so that every identifier package has the same error kinds.
  * `:date`: An embedded date of birth that is not a real calendar date. Never reported by this
    identifier; it exists so that every identifier package has the same error kinds.
  * `:structure`: Another structural rule of the scheme (an unassigned prefix, a reserved block,
    an impossible serial). For this identifier: a rule of the scheme is broken, such as an
    unassigned prefix, a reserved block, a region code that does not exist, or a serial that is
    never issued.
  """
  @type kind :: :characters | :length | :checksum | :date | :structure

  defmodule Error do
    @moduledoc """
    Raised by `PublicProjects.NederlandIdentiteitskaartNummer.parse!/1` when a value fails
    validation. The `:kind` field is the rule broken; the message is
    `PublicProjects.NederlandIdentiteitskaartNummer.describe(kind)` and never contains any part of
    the input, so it is safe to log.
    """
    defexception [:kind]

    @type t :: %__MODULE__{kind: PublicProjects.NederlandIdentiteitskaartNummer.kind()}

    @impl true
    def message(%__MODULE__{kind: kind}),
      do: PublicProjects.NederlandIdentiteitskaartNummer.describe(kind)
  end

  @doc ~S"""
  Validates a National Identity Card Number (Netherlands). The value is first reduced to its
  compact form; the rules then run in order and the first one broken is returned as `{:error,
  kind}`. Returns `:ok` when every rule passes. A passing value is well formed; it is not proof
  that the identifier was issued.

  ## Examples

      iex> PublicProjects.NederlandIdentiteitskaartNummer.validate("IZR123456")
      :ok
      iex> PublicProjects.NederlandIdentiteitskaartNummer.validate("§ZR123456")
      {:error, :characters}
  """
  @spec validate(String.t()) :: :ok | {:error, kind()}
  def validate(value) when is_binary(value) do
    # Separators are removed first, then the identifier's own rules run on what remains.
    validate_compact(compact_unchecked(value))
  end

  @doc ~S"""
  Returns `true` when `validate/1` accepts the identifier.

  ## Examples

      iex> PublicProjects.NederlandIdentiteitskaartNummer.valid?("IZR123456")
      true
      iex> PublicProjects.NederlandIdentiteitskaartNummer.valid?("")
      false
  """
  @spec valid?(String.t()) :: boolean()
  def valid?(value) when is_binary(value), do: validate(value) == :ok

  @doc ~S"""
  Returns the form that is validated and stored. The identifier with its separators (space, dot,
  dash, slash) removed; nothing else is touched. It never fails: validation, not normalization,
  decides whether a value is acceptable. Applying it twice gives the same result as applying it
  once.

  ## Examples

      iex> PublicProjects.NederlandIdentiteitskaartNummer.compact("IZR123456")
      "IZR123456"
  """
  @spec compact(String.t()) :: String.t()
  def compact(value) when is_binary(value), do: compact_unchecked(value)

  @doc ~S"""
  Returns the fixed, lower-case description of an error kind, the same text as the Rust crate's
  `Display`. It never contains any part of the input.

  ## Examples

      iex> PublicProjects.NederlandIdentiteitskaartNummer.describe(:checksum)
      "the check digit or check letter does not match"
  """
  @spec describe(kind()) :: String.t()
  def describe(:characters), do: "characters that cannot appear in this identifier"

  def describe(:length), do: "the wrong number of characters"

  def describe(:checksum), do: "the check digit or check letter does not match"

  def describe(:date), do: "an embedded date that is not a real calendar date"

  def describe(:structure), do: "a structural rule of the scheme is broken"

  @doc ~S"""
  Validates the identifier and keeps its compact form in a `PublicProjects.NederlandIdentiteitskaartNummer` struct.

  ## Examples

      iex> PublicProjects.NederlandIdentiteitskaartNummer.parse("IZR123456")
      {:ok, %PublicProjects.NederlandIdentiteitskaartNummer{value: "IZR123456"}}
      iex> PublicProjects.NederlandIdentiteitskaartNummer.parse("§ZR123456")
      {:error, :characters}
  """
  @spec parse(String.t()) :: {:ok, t()} | {:error, kind()}
  def parse(value) when is_binary(value) do
    case validate(value) do
      :ok -> {:ok, %__MODULE__{value: compact_unchecked(value)}}
      {:error, kind} -> {:error, kind}
    end
  end

  @doc ~S"""
  Like `parse/1`, but returns the struct itself and raises `PublicProjects.NederlandIdentiteitskaartNummer.Error` when the value
  is not valid.

  ## Examples

      iex> to_string(PublicProjects.NederlandIdentiteitskaartNummer.parse!("IZR123456"))
      "IZR123456"
      iex> PublicProjects.NederlandIdentiteitskaartNummer.parse!("§ZR123456")
      ** (PublicProjects.NederlandIdentiteitskaartNummer.Error) characters that cannot appear in this identifier
  """
  @spec parse!(String.t()) :: t()
  def parse!(value) when is_binary(value) do
    case parse(value) do
      {:ok, id} -> id
      {:error, kind} -> raise Error, kind: kind
    end
  end

  defimpl String.Chars do
    def to_string(%{value: value}), do: value
  end

  # -------------------------------------------------------------------------------------------
  # The validator. It receives the compact form and applies the scheme's rules in order,
  # returning the first rule broken as {:error, kind}, or :ok when every rule passes. It
  # returns exactly what the Rust crate's validator returns for the same input.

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

  # Removes separators; see compact/1.
  defp compact_unchecked(value) do
    strip_separators(value)
  end

  # -------------------------------------------------------------------------------------------
  # Private helpers. Each identifier package carries its own copy of the helpers it uses, so
  # the packages share no code and have no dependencies.

  # The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
  # The separators are ASCII, so working on bytes leaves every multi-byte character intact.
  defp strip_separators(value) do
    for <<b <- value>>, b not in [?\s, ?., ?-, ?/], into: "", do: <<b>>
  end

  # True when `s` is non-empty and every byte is an ASCII upper-case letter.
  defp is_upper(s) do
    s != "" and Enum.all?(:binary.bin_to_list(s), &(&1 in ?A..?Z))
  end

  # True when `s` is non-empty and every byte is an ASCII digit or upper-case letter.
  defp is_upper_alnum(s) do
    s != "" and Enum.all?(:binary.bin_to_list(s), &(&1 in ?0..?9 or &1 in ?A..?Z))
  end
end
