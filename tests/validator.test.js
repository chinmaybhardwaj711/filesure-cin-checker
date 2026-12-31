import test from "node:test";

import assert from "node:assert/strict";


import { STATES } from "../js/constants.js";


import {
    parseCIN,
    validateCIN,
    validateLLPIN
} from "../js/validator.js";


// TEST 1: Correct CIN parsing

test("Extract CIN components correctly", () => {

    const result = parseCIN("L17110MH1973PLC019786");

    assert.equal(result.listing, "L");
    assert.equal(result.industry, "17110");
    assert.equal(result.state, "MH");
    assert.equal(result.year, "1973");
    assert.equal(result.companyType, "PLC");
    assert.equal(result.registrationNumber, "019786");

});


// TEST 2: Valid listed company

test("Accept valid listed CIN", () => {

    const result = validateCIN("L17110MH1973PLC019786");

    assert.equal(result.valid, true);
    assert.equal(result.errors.length, 0);

});


// TEST 3: Valid unlisted company

test("Accept valid unlisted CIN", () => {

    const result = validateCIN("U12345DL2020PTC123456");

    assert.equal(result.valid, true);

});


// TEST 4: Incorrect length

test("Reject incorrect CIN length", () => {

    const result = validateCIN("ABC123");

    assert.equal(result.valid, false);
    assert.equal(result.errors[0].field, "length");

});


// TEST 5: Incorrect state

test("Reject unrecognised state code", () => {

    const result = validateCIN("U12345ZZ2020PTC123456");

    assert.equal(result.valid, false);
    assert.equal(result.errors[0].field, "state");

});


// TEST 6: Multiple errors

test("Detect multiple CIN errors together", () => {

    const result = validateCIN("X12345ZZ2099XYZ123456");

    assert.equal(result.valid, false);
    assert.equal(result.errors.length, 4);

});


// TEST 7: Valid LLPIN

test("Accept valid LLPIN", () => {

    const result = validateLLPIN("AAA-1234");

    assert.equal(result.valid, true);

});


// TEST 8: Incorrect separator

test("Reject incorrect LLPIN separator", () => {

    const result = validateLLPIN("AAA@1234");

    assert.equal(result.valid, false);
    assert.equal(result.errors[0].field, "separator");

});


// TEST 9: Incorrect LLPIN prefix

test("Reject numbers in LLPIN prefix", () => {

    const result = validateLLPIN("A1A-1234");

    assert.equal(result.valid, false);

});


// TEST 10: Incorrect LLPIN digits

test("Reject letters in LLPIN registration number", () => {

    const result = validateLLPIN("AAA-12AB");

    assert.equal(result.valid, false);

});


// TEST 11: Error position

test("Return correct error positions for state", () => {

    const result = validateCIN("U12345ZZ2020PTC123456");

    assert.equal(result.errors[0].start, 6);
    assert.equal(result.errors[0].end, 8);

});


// TEST 12: Ladakh regression test

test("Recognise LH as Ladakh state code", () => {

    const result = validateCIN("U74999LH2021GOI011282");

    assert.equal(result.valid, true);
    assert.equal(result.data.state, "LH");

});


for (const [code, cin, state] of [
    ["TZ", "L29269TZ1962PLC000463", "Tamil Nadu"],
    ["TS", "U62020TS2023PTC175114", "Telangana"],
    ["OD", "U42900OD2024PTC044766", "Odisha"],
    ["UT", "U11011UT2024PLC018229", "Uttarakhand"],
    ["PN", "L65993PN2007PLC130076", "Maharashtra"]
]) {
    test(`${code} decodes to ${state}`, () => {

        const result = validateCIN(cin);

        assert.equal(result.valid, true, JSON.stringify(result.errors));
        assert.equal(result.data.state, code);
        assert.equal(STATES[result.data.state], state);

    });
}