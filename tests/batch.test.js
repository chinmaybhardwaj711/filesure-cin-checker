import test from "node:test";

import assert from "node:assert/strict";

import { processBatch } from "../js/batch.js";


// TEST 1: Multiple identifiers

test("Process multiple identifiers", () => {

    const input = "AAA-1234\nL17110MH1973PLC019786";

    const result = processBatch(input);

    assert.equal(result.length, 2);
    assert.equal(result[0].type, "LLP");
    assert.equal(result[1].type, "Company");
    assert.equal(result[0].valid, true);
    assert.equal(result[1].valid, true);

});


// TEST 2: Lowercase input

test("Normalise lowercase identifiers", () => {

    const result = processBatch("aaa-1234");

    assert.equal(result[0].identifier, "AAA-1234");
    assert.equal(result[0].valid, true);

});


// TEST 3: Surrounding spaces

test("Remove surrounding whitespace", () => {

    const result = processBatch("   AAA-1234   ");

    assert.equal(result[0].identifier, "AAA-1234");
    assert.equal(result[0].valid, true);

});


// TEST 4: Empty input

test("Handle empty input", () => {

    const result = processBatch("");

    assert.equal(result.length, 0);

});


// TEST 5: Blank lines

test("Skip blank lines and preserve line numbers", () => {

    const result = processBatch("AAA-1234\n\nBBB-5678");

    assert.equal(result.length, 2);
    assert.equal(result[1].lineNumber, 3);

});


// TEST 6: Duplicate detection

test("Detect duplicate identifiers", () => {

    const result = processBatch("AAA-1234\naaa-1234");

    assert.equal(result[0].duplicateOf, null);
    assert.equal(result[1].duplicateOf, 1);

});


// TEST 7: First occurrence preserved

test("Always remember first occurrence", () => {

    const result = processBatch(
        "AAA-1234\nAAA-1234\nAAA-1234"
    );

    assert.equal(result[2].duplicateOf, 1);

});


// TEST 8: Unknown format

test("Reject unknown identifier format", () => {

    const result = processBatch("ABC");

    assert.equal(result[0].valid, false);
    assert.equal(result[0].type, "Unknown");

});


// TEST 9: Windows line breaks

test("Support Windows line breaks", () => {

    const result = processBatch("AAA-1234\r\nBBB-5678");

    assert.equal(result.length, 2);
    assert.equal(result[1].valid, true);

});


// TEST 10: Large input

test("Process 10000 identifiers", () => {

    const input = "AAA-1234\n".repeat(10000);

    const result = processBatch(input);

    assert.equal(result.length, 10000);
    assert.equal(result[9999].duplicateOf, 1);

});

test("Reject random eight-digit input as unknown", () => {

    const result = processBatch("12345678");

    assert.equal(result[0].type, "Unknown");
    assert.equal(result[0].valid, false);

});


test("Reject random eight-letter input as unknown", () => {

    const result = processBatch("ABCDEFGH");

    assert.equal(result[0].type, "Unknown");

});


test("Recognise LLPIN with incorrect separator", () => {

    const result = processBatch("ABC@1234");

    assert.equal(result[0].type, "LLP");
    assert.equal(result[0].valid, false);
    assert.equal(result[0].errors[0].field, "separator");

});


// CIN structural classification tests

test("Reject 21 random letters as unknown", () => {

    const result = processBatch("A".repeat(21));

    assert.equal(result[0].type, "Unknown");
    assert.equal(result[0].valid, false);

});


test("Reject 21 random digits as unknown", () => {

    const result = processBatch("1".repeat(21));

    assert.equal(result[0].type, "Unknown");

});


test("Recognise CIN with multiple invalid fields", () => {

    const result = processBatch("X12345ZZ2099XYZ123456");

    assert.equal(result[0].type, "Company");
    assert.equal(result[0].valid, false);
    assert.equal(result[0].errors.length, 4);

});


test("Recognise CIN with incorrect length", () => {

    const result = processBatch("U12345DL2020PTC12345");

    assert.equal(result[0].type, "Company");
    assert.equal(result[0].errors[0].field, "length");

});


test("Distinguish structural matching from validation", () => {

    const result = processBatch("U12345ZZ2020PTC123456");

    assert.equal(result[0].type, "Company");
    assert.equal(result[0].valid, false);
    assert.equal(result[0].errors[0].field, "state");

});


// Heuristic classification and diagnostic regression tests

const diagnosticCases = [

    // Unrelated text should remain unknown

    [
        "XYZ-HELLO WORLD",
        "Unknown",
        ["format"]
    ],

    // Malformed CIN with incorrect listing and length

    [
        "X12345DL2020PTC12345",
        "Company",
        ["length"]
    ],

    // Missing LLPIN separator

    [
        "AAA1234",
        "LLP",
        ["separator"]
    ],

    // Preserve short LLPIN recognition

    [
        "AAA-123",
        "LLP",
        ["length"]
    ],

    // Preserve long LLPIN recognition

    [
        "AAA-12345",
        "LLP",
        ["length"]
    ],

    // Incorrect LLPIN prefix

    [
        "A1A-1234",
        "LLP",
        ["prefix"]
    ],

    // Incorrect LLPIN registration number

    [
        "AAA-12AB",
        "LLP",
        ["registrationNumber"]
    ],

    // Preserve multiple CIN error reporting

    [
        "X12345ZZ2099XYZ123456",
        "Company",
        [
            "listing",
            "state",
            "year",
            "companyType"
        ]
    ]

];


for (const [input, type, fields] of diagnosticCases) {

    test(`Diagnose ${input}`, () => {

        const [result] = processBatch(input);

        assert.equal(result.valid, false);

        assert.equal(result.type, type);

        assert.deepEqual(
            result.errors.map(error => error.field).sort(),
            [...fields].sort()
        );


        // Missing separator should identify the insertion point

        if (input === "AAA1234") {

            assert.match(
                result.errors[0].message,
                /hyphen/i
            );

            assert.deepEqual(
                [
                    result.errors[0].start,
                    result.errors[0].end
                ],
                [3, 3]
            );

        }

    });

}
// Classification boundary regression tests

const boundaryCases = [

    // LLPIN with too few registration digits
    [
        "AAA-12",
        "Unknown",
        "format"
    ],

    // LLPIN with excessive registration digits
    [
        "AAA-123456",
        "Unknown",
        "format"
    ],

    // Extremely long numeric suffix
    [
        "AAA-" + "1".repeat(10000),
        "Unknown",
        "format"
    ],

    // CIN prefix followed by unrelated text
    [
        "U12345DL2020HELLO WORLD",
        "Unknown",
        "format"
    ],

    // Valid CIN followed by arbitrary text
    [
        "U12345DL2020PTC123456 notes",
        "Unknown",
        "format"
    ],

    // CIN with two extra registration digits
    [
        "U12345DL2020PTC12345678",
        "Unknown",
        "format"
    ],

    // Preserve recognition of one extra digit
    [
        "U12345DL2020PTC1234567",
        "Company",
        "length"
    ],

    // Preserve registration-specific diagnostics
    [
        "U12345DL2020PTC12345A",
        "Company",
        "registrationNumber"
    ]

];


for (const [input, type, field] of boundaryCases) {

    test(
        `Boundary: ${input.slice(0, 30)} (${input.length} chars)`,
        () => {

            const [result] = processBatch(input);

            assert.equal(result.valid, false);

            assert.equal(result.type, type);

            assert.deepEqual(
                result.errors.map(error => error.field),
                [field]
            );

        }
    );

}