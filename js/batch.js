import {
     parseCIN,
    validateCIN,
    validateLLPIN
} from "./validator.js";


function resemblesLLPIN(identifier) {

    let score = 0;

    // First three uppercase letters
    if (/^[A-Z]{3}/.test(identifier)) {
        score++;
    }

    // Hyphen at fourth position
    if (identifier[3] === "-") {
        score++;
    }

    // Last four digits
    if (/[0-9]{4}$/.test(identifier)) {
        score++;
    }

    return score >= 2;
}

function resemblesCIN(identifier) {

    if (identifier.length !== 21) {
        return false;
    }

    const data = parseCIN(identifier);

    let score = 0;

    // Listing status
    if (/^[LU]$/.test(data.listing)) {
        score++;
    }

    // Industry code
    if (/^[0-9]{5}$/.test(data.industry)) {
        score++;
    }

    // State code
    if (/^[A-Z]{2}$/.test(data.state)) {
        score++;
    }

    // Incorporation year
    if (/^[0-9]{4}$/.test(data.year)) {
        score++;
    }

    // Company type
    if (/^[A-Z]{3}$/.test(data.companyType)) {
        score++;
    }

    // Registration number
    if (/^[0-9]{6}$/.test(data.registrationNumber)) {
        score++;
    }

    return score >= 4;
}

export function processBatch(input) {

    // Separate input into individual lines
   const lines = input.replace(/\r\n?/g, "\n").split("\n");

    const results = [];

    // Store first occurrence of each identifier
    const seen = new Map();
    let offset = 0;


    for (let i = 0; i < lines.length; i++) {

        const original = lines[i];

        const lineNumber = i + 1;

        const leadingSpaces =
            original.length - original.trimStart().length;

        const lineStart = offset + leadingSpaces;

        offset += original.length + 1;

        const trimmed = original.trim();

        // Skip empty lines
        if (trimmed === "") {
            continue;
        }

        // Convert lowercase English letters to uppercase
        const identifier = trimmed.replace(
            /[a-z]/g,
            char => char.toUpperCase()
        );


        let type;
        let validation;


              // Identify CIN
        // Allow one missing or extra registration digit
        // for structurally recognisable malformed CINs.

        if (
            resemblesCIN(identifier) ||
            /^[A-Z][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{5,7}$/
                .test(identifier)
        ) {

            type = "Company";
            validation = validateCIN(identifier);

        }

        // Identify LLPIN
        // Recognise incorrect lengths and missing hyphens
        // without accepting unrestricted trailing text.

        else if (
            (
                identifier.length === 8 &&
                resemblesLLPIN(identifier)
            ) ||
            /^[A-Z]{3}-[0-9]{3,5}$/.test(identifier) ||
            /^[A-Z]{3}[0-9]{4}$/.test(identifier)
        ) {

            type = "LLP";
            validation = validateLLPIN(identifier);

        }

        // Unknown identifier

        else {

            type = "Unknown";

            validation = {
                valid: false,
                errors: [
                    {
                        field: "format",
                        message: "Expected a 21-character CIN or an LLPIN like AAA-1234",
                        start: 0,
                        end: identifier.length
                    }
                ],
                data: null
            };

        }

        // Duplicate detection

        let duplicateOf = null;

        if (seen.has(identifier)) {

            duplicateOf = seen.get(identifier);

        } else {

            seen.set(identifier, lineNumber);

        }


        // Store complete result

        results.push({
            lineNumber,
            lineStart,
            original,
            identifier,
            type,
            duplicateOf,
            valid: validation.valid,
            errors: validation.errors,
            data: validation.data
        });

    }


    return results;
}