import {
    validateCIN,
    validateLLPIN
} from "./validator.js";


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

        if (
            identifier.length === 21 ||
            /^[LU][0-9]{5}/.test(identifier)
        ) {

            type = "Company";

            validation = validateCIN(identifier);

        }


        // Identify LLPIN

        else if (
            identifier.length === 8 ||
            /^[A-Z]{3}-/.test(identifier) ||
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