// The README's code examples, run as tests so that the README cannot drift from the code.
// Generated from the same snippets as the README.
package io.publicprojects.nederland_identiteitskaart_nummer

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertNull
import kotlin.test.assertTrue

class ReadmeTest {
    /** README: 1. Validate what the user typed */
    @Test
    fun tutorial1() {
        val typed = "IZR123456"
        if (NederlandIdentiteitskaartNummer.validate(typed) == null) {
            // Accept the value.
        }
        assertTrue(NederlandIdentiteitskaartNummer.isValid(typed))
    }

    /** README: 2. Tell the user what is wrong */
    @Test
    fun tutorial2() {
        fun message(error: ErrorKind): String = when (error) {
            ErrorKind.CHARACTERS -> "This number contains characters that are not allowed."
            ErrorKind.LENGTH -> "This number has the wrong number of characters."
            ErrorKind.CHECKSUM -> "This number looks mistyped: its check digit does not match."
            ErrorKind.DATE -> "The date of birth in this number is not a real date."
            ErrorKind.STRUCTURE -> "This number does not follow the issuing rules."
        }

        val error = NederlandIdentiteitskaartNummer.validate("\u00a7ZR123456")
        assertEquals("This number contains characters that are not allowed.", error?.let { message(it) })
    }

    /** README: 3. Keep the validated value */
    @Test
    fun tutorial3() {
        val id = NederlandIdentiteitskaartNummer.parse("IZR123456")
        assertEquals("IZR123456", id.value)
        assertEquals("stored 9 characters", "stored ${id.value.length} characters")
    }

    /** README: 4. Normalize before storing */
    @Test
    fun tutorial4() {
        assertEquals("IZR123456", NederlandIdentiteitskaartNummer.compact("IZR123456"))
    }

    /** README: 5. Check many values at once */
    @Test
    fun tutorial5() {
        val inputs = listOf("IZR123456", "\u00a7ZR123456", "")
        val accepted = inputs.filter { NederlandIdentiteitskaartNummer.isValid(it) }
        assertEquals(listOf("IZR123456"), accepted)

        val problems = inputs.mapNotNull { NederlandIdentiteitskaartNummer.validate(it) }
        assertEquals(2, problems.size)
    }

    /** README: 6. Catch an invalid value */
    @Test
    fun tutorial6() {
        val thrown = assertFailsWith<IdentifierException> { NederlandIdentiteitskaartNummer.parse("\u00a7ZR123456") }
        assertEquals(ErrorKind.CHARACTERS, thrown.kind)
        assertNull(NederlandIdentiteitskaartNummer.parseOrNull("\u00a7ZR123456"))
    }
}
