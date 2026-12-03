<?php

declare(strict_types=1);

namespace PublicProjects\NederlandIdentiteitskaartNummer\Tests;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PublicProjects\NederlandIdentiteitskaartNummer\ErrorKind;
use PublicProjects\NederlandIdentiteitskaartNummer\IdentifierException;
use PublicProjects\NederlandIdentiteitskaartNummer\NederlandIdentiteitskaartNummer;

final class NederlandIdentiteitskaartNummerTest extends TestCase
{
    /**
     * Every worked example in spec/index.md, with its documented result (null when valid).
     *
     * @return list<array{string, ?ErrorKind}>
     */
    public static function worked(): array
    {
        return [
            ['IZR123456', null],
            ['IZR12345', ErrorKind::Length],
            ['0ZR123456', ErrorKind::Structure],
            ['§ZR123456', ErrorKind::Characters],
        ];
    }

    /**
     * Asserts the result of validate for one value; a null expected kind means valid.
     */
    private function expect(string $value, ?ErrorKind $expected): void
    {
        self::assertSame($expected, NederlandIdentiteitskaartNummer::validate($value), $value);
    }

    public function testExampleIsValidAndEveryConstructorAgrees(): void
    {
        $this->expect('IZR123456', null);
        self::assertTrue(NederlandIdentiteitskaartNummer::isValid('IZR123456'));
        $id = NederlandIdentiteitskaartNummer::parse('IZR123456');
        self::assertSame(NederlandIdentiteitskaartNummer::compact('IZR123456'), $id->value());
        self::assertSame('IZR123456', $id->value());
        self::assertSame($id->value(), (string) $id);
        $again = NederlandIdentiteitskaartNummer::tryParse('IZR123456');
        self::assertNotNull($again);
        self::assertTrue($id->equals($again));
        self::assertTrue($id->equals(NederlandIdentiteitskaartNummer::parse(NederlandIdentiteitskaartNummer::compact('IZR123456'))));
        self::assertFalse($id->equals($id->value()));
        self::assertSame('"IZR123456"', json_encode($id, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    }

    #[DataProvider('worked')]
    public function testWorkedExamples(string $value, ?ErrorKind $expected): void
    {
        $this->expect($value, $expected);
        self::assertSame($expected === null, NederlandIdentiteitskaartNummer::isValid($value));
        if ($expected === null) {
            self::assertSame(NederlandIdentiteitskaartNummer::compact($value), NederlandIdentiteitskaartNummer::parse($value)->value());
        } else {
            try {
                NederlandIdentiteitskaartNummer::parse($value);
                self::fail('parse accepted an invalid value');
            } catch (IdentifierException $e) {
                self::assertSame($expected, $e->kind());
            }
            self::assertNull(NederlandIdentiteitskaartNummer::tryParse($value));
        }
    }

    #[DataProvider('worked')]
    public function testCompactIsIdempotent(string $value, ?ErrorKind $expected): void
    {
        $once = NederlandIdentiteitskaartNummer::compact($value);
        self::assertSame($once, NederlandIdentiteitskaartNummer::compact($once));
        $this->expect($once, $expected);
    }

    public function testValidationIsTotal(): void
    {
        $chars = preg_split('//u', 'IZR123456', -1, PREG_SPLIT_NO_EMPTY);
        self::assertIsArray($chars);
        $n = count($chars);
        $values = [];
        for ($i = 0; $i < $n; $i++) {
            foreach (['é', '€', '𝟘', "\0", 'a', 'Z', '-', ' '] as $replacement) {
                $copy = $chars;
                $copy[$i] = $replacement;
                $values[] = implode('', $copy);
            }
        }
        for ($i = 0; $i + 1 < $n; $i++) {
            foreach (['é', 'ß', 'Ñ', '𝟘'] as $replacement) {
                $values[] = implode('', array_slice($chars, 0, $i)) . $replacement . implode('', array_slice($chars, $i + 2));
            }
        }
        for ($k = 0; $k < 40; $k++) {
            foreach (['0', '9', 'A', 'é', '€', '§'] as $c) {
                $values[] = str_repeat($c, $k);
            }
        }
        // Invalid UTF-8 is a PHP string too.
        $values[] = "\xff\xfe";
        foreach ($values as $value) {
            $result = NederlandIdentiteitskaartNummer::validate($value);
            self::assertSame($result === null, NederlandIdentiteitskaartNummer::isValid($value));
            $once = NederlandIdentiteitskaartNummer::compact($value);
            self::assertSame($once, NederlandIdentiteitskaartNummer::compact($once));
            self::assertSame($result, NederlandIdentiteitskaartNummer::validate($once));
        }
    }

    public function testErrorsNameTheRuleAndNeverEchoTheInput(): void
    {
        $this->expect('§ZR123456', ErrorKind::Characters);
        try {
            NederlandIdentiteitskaartNummer::parse('§ZR123456');
            self::fail('parse accepted an invalid value');
        } catch (IdentifierException $e) {
            self::assertSame(ErrorKind::Characters, $e->kind());
            self::assertSame(ErrorKind::Characters->description(), $e->getMessage());
            self::assertStringNotContainsString('§', $e->getMessage());
        }
        self::assertSame('the check digit or check letter does not match', ErrorKind::Checksum->description());
        self::assertSame(
            [ErrorKind::Characters, ErrorKind::Length, ErrorKind::Checksum, ErrorKind::Date, ErrorKind::Structure],
            ErrorKind::cases(),
        );
        foreach (ErrorKind::cases() as $kind) {
            self::assertSame($kind->name, $kind->value);
        }
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    public function testCoversWorkedCases(): void
    {
        $this->expect('IZR12345', ErrorKind::Length);
        $this->expect('0ZR123456', ErrorKind::Structure);
    }
}
