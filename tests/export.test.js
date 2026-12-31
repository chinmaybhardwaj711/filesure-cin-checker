import test from "node:test";
import assert from "node:assert/strict";

import { processBatch } from "../js/batch.js";
import { generateCSV } from "../js/export.js";


// Generate CSV and return data rows without the header

function rows(input) {

    return generateCSV(processBatch(input), input)
        .split("\r\n")
        .slice(1);

}


// CSV escaping

test("Escape commas and embedded quotes", () => {

    const [row] = rows('A,"B"');

    assert.ok(
        row.startsWith('"1","A,""B""","A,""B""","Invalid",')
    );

});


// Spreadsheet formula protection

const formulaInputs = [
    "=1+2",
    "+123",
    "-123",
    "@SUM(1)",
    "  =1",
    "\t=1"
];

for (const input of formulaInputs) {

    test(
        "Guard spreadsheet prefix " + JSON.stringify(input),
        () => {

            const [row] = rows(input);

            assert.ok(
                row.startsWith(
                    `"1","'${input}","'${input.trim()}",`
                )
            );

        }
    );

}


// Blank lines, duplicate references and leading zeroes

test("Keep line numbers, LLP zeroes and duplicate reference", () => {

    const data = rows("AAA-0007\r\n\r\naaa-0007");

    assert.equal(data.length, 3);

    assert.equal(
        data[1],
        '"2"' + ',""'.repeat(12)
    );

    assert.equal(
        data[2],
        '"3","aaa-0007","AAA-0007","Valid format","LLP","","","","","","0007","1",""'
    );

});


// Multiple validation errors

test("Export both errors without decoded company fields", () => {

    const [row] = rows("U12345ZZ2020XYZ123456");

    assert.ok(
        row.endsWith(
            '"Company"' +
            ',""'.repeat(7) +
            ',"Unrecognised state code: ZZ | Unrecognised company type: XYZ"'
        )
    );

});