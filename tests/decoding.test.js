import test from "node:test";
import assert from "node:assert/strict";

import { processBatch } from "../js/batch.js";
import { generateCSV } from "../js/export.js";

import {
    STATES,
    COMPANY_TYPES,
    LISTING_STATUS
} from "../js/constants.js";


// Independent expected values for regression testing.
// Synthetic CINs verify structural decoding.
// UI rendering is tested separately.

const states = {
    AN: "Andaman and Nicobar Islands",
    AP: "Andhra Pradesh",
    AR: "Arunachal Pradesh",
    AS: "Assam",
    BR: "Bihar",
    CH: "Chandigarh",
    CT: "Chhattisgarh",
    DD: "Daman and Diu",
    DN: "Dadra and Nagar Haveli",
    DL: "Delhi",
    GA: "Goa",
    GJ: "Gujarat",
    HR: "Haryana",
    HP: "Himachal Pradesh",
    JK: "Jammu and Kashmir",
    JH: "Jharkhand",
    KA: "Karnataka",
    KL: "Kerala",
    LH: "Ladakh",
    LD: "Lakshadweep",
    MP: "Madhya Pradesh",
    MH: "Maharashtra",
    PN: "Maharashtra",
    MN: "Manipur",
    ML: "Meghalaya",
    MZ: "Mizoram",
    NL: "Nagaland",
    OR: "Odisha",
    OD: "Odisha",
    PY: "Puducherry",
    PB: "Punjab",
    RJ: "Rajasthan",
    SK: "Sikkim",
    TN: "Tamil Nadu",
    TZ: "Tamil Nadu",
    TG: "Telangana",
    TS: "Telangana",
    TR: "Tripura",
    UP: "Uttar Pradesh",
    UR: "Uttarakhand",
    UT: "Uttarakhand",
    WB: "West Bengal"
};


const companyTypes = {
    PLC: "Public Limited Company",
    PTC: "Private Limited Company",
    OPC: "One Person Company",
    GOI: "Union Government Company",
    SGC: "State Government Company",
    NPL: "Non-Profit Company",
    FLC: "Public Limited Foreign Company Incorporated in India",
    FTC: "Private Limited Foreign Company Incorporated in India",
    ULL: "Public Unlimited Liability Company",
    ULT: "Private Unlimited Liability Company",
    GAP: "Public Guarantee and Association Company",
    GAT: "Private Guarantee and Association Company"
};


const listings = {
    L: "Listed",
    U: "Unlisted"
};


// Group expected values with production dictionaries

const groups = [
    ["state", states, STATES],
    ["companyType", companyTypes, COMPANY_TYPES],
    ["listing", listings, LISTING_STATUS]
];


// Parameterized decoding and CSV tests

for (const [field, expected, actual] of groups) {

    // Detect missing codes or newly added codes
    // without corresponding regression tests

    test(`${field} fixture coverage`, () => {

        assert.deepEqual(
            Object.keys(actual).sort(),
            Object.keys(expected).sort()
        );

    });


    for (const code of Object.keys(expected)) {

        const state =
            field === "state" ? code : "MH";

        const companyType =
            field === "companyType" ? code : "PLC";

        const listing =
            field === "listing" ? code : "U";


        // Generate a synthetic CIN with one variable component

        const cin =
            `${listing}01234${state}2019${companyType}001234`;


        // Test classification, validation and field extraction

        test(`Batch decoding | ${field} ${code}`, () => {

            const results = processBatch(cin);

            assert.equal(results.length, 1);

            const [result] = results;

            assert.equal(result.type, "Company");

            assert.deepEqual(result.errors, []);

            assert.equal(result.valid, true);

            assert.deepEqual(result.data, {
                listing,
                industry: "01234",
                state,
                year: "2019",
                companyType,
                registrationNumber: "001234"
            });

        });


        // Test human-readable decoded values in CSV output

        test(`CSV labels | ${field} ${code}`, () => {

            const csv = generateCSV(
                processBatch(cin),
                cin
            );

            const [header, row] = csv.split("\r\n");

            assert.ok(
                header.includes(
                    '"Listing","State","Year","Company Type"'
                )
            );

            const columns = [
                "1",
                cin,
                cin,
                "Valid format",
                "Company",
                listings[listing],
                states[state],
                "2019",
                companyTypes[companyType],
                "01234",
                "001234",
                "",
                ""
            ];

            // Controlled fixtures contain no embedded
            // quotation marks or line breaks

            assert.equal(
                row,
                '"' + columns.join('","') + '"'
            );

        });

    }

}


// Unknown code rejection and error-position tests

for (const [cin, field, start, end] of [

    ["X01234MH2019PLC001234", "listing", 0, 1],

    ["U01234ZZ2019PLC001234", "state", 6, 8],

    ["U01234MH2019XYZ001234", "companyType", 12, 15]

]) {

    test(`Reject unknown ${field} at the correct position`, () => {

        const [result] = processBatch(cin);

        assert.equal(result.type, "Company");

        assert.equal(result.valid, false);

        assert.deepEqual(
            result.errors.map(error => [
                error.field,
                error.start,
                error.end
            ]),
            [[field, start, end]]
        );

    });

}