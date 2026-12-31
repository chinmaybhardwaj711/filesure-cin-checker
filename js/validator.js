import {
    LISTING_STATUS,
    COMPANY_TYPES,
    STATES
    
} from "./constants.js";


// Extract individual components of a CIN

export function parseCIN(cin) {

    const listing = cin.slice(0, 1);

    const industry = cin.slice(1, 6);

    const state = cin.slice(6, 8);

    const year = cin.slice(8, 12);

    const companyType = cin.slice(12, 15);

    const registrationNumber = cin.slice(15, 21);


    return {
        listing,
        industry,
        state,
        year,
        companyType,
        registrationNumber
    };
}


export function validateCIN(cin) {

    const errors = [];

    // 1. Check length

    if (cin.length !== 21) {

        errors.push({
            field: "length",
            message: `Expected 21 characters, received ${cin.length}`,
            start: 0,
            end: cin.length
        });

        return {
            valid: false,
            errors,
            data: null
        };
    }


    // 2. Extract components

    const data = parseCIN(cin);


    // 3. Validate listing status

    if (!Object.hasOwn(LISTING_STATUS, data.listing)) {

        errors.push({
            field: "listing",
            message: "Listing status must be L or U",
            start: 0,
            end: 1
        });
    }


    // 4. Validate industry code

    if (!/^[0-9]{5}$/.test(data.industry)) {

        errors.push({
            field: "industry",
            message: "Industry code must contain 5 digits",
            start: 1,
            end: 6
        });
    }


    // 5. Validate state

    if (!Object.hasOwn(STATES, data.state)) {

        errors.push({
            field: "state",
            message: `Unrecognised state code: ${data.state}`,
            start: 6,
            end: 8
        });
    }


    // 6. Validate incorporation year

    const currentYear = new Date().getFullYear();

    if (!/^[1-9][0-9]{3}$/.test(data.year)) {

        errors.push({
            field: "year",
            message: "Enter a valid four-digit year",
            start: 8,
            end: 12
        });

    } else if (Number(data.year) > currentYear) {

        errors.push({
            field: "year",
            message: "Incorporation year cannot be in the future",
            start: 8,
            end: 12
        });
    }


    // 7. Validate company type

    if (!Object.hasOwn(COMPANY_TYPES, data.companyType)) {

        errors.push({
            field: "companyType",
            message: `Unrecognised company type: ${data.companyType}`,
            start: 12,
            end: 15
        });
    }


    // 8. Validate registration number

    if (!/^[0-9]{6}$/.test(data.registrationNumber)) {

        errors.push({
            field: "registrationNumber",
            message: "Registration number must contain 6 digits",
            start: 15,
            end: 21
        });
    }


    // 9. Return final result

    return {
        valid: errors.length === 0,
        errors,
        data
    };
}




export function validateLLPIN(llpin) {

    const errors = [];
        // Detect a missing hyphen before generic length validation

    if (/^[A-Z]{3}[0-9]{4}$/.test(llpin)) {

        return {
            valid: false,
            errors: [
                {
                    field: "separator",
                    message: "Missing hyphen after the first three letters. Use AAA-1234.",
                    start: 3,
                    end: 3
                }
            ],
            data: null
        };

    }


    // 1. Validate length

    if (llpin.length !== 8) {

        errors.push({
            field: "length",
            message: `Expected 8 characters, received ${llpin.length}`,
            start: 0,
            end: llpin.length
        });

        return {
            valid: false,
            errors,
            data: null
        };
    }


    // 2. Validate prefix

    const prefix = llpin.slice(0, 3);

    if (!/^[A-Z]{3}$/.test(prefix)) {

        errors.push({
            field: "prefix",
            message: "First 3 characters must be letters",
            start: 0,
            end: 3
        });
    }


    // 3. Validate hyphen

    if (llpin[3] !== "-") {

        errors.push({
            field: "separator",
            message: "Fourth character must be a hyphen",
            start: 3,
            end: 4
        });
    }


    // 4. Validate registration number

    const registrationNumber = llpin.slice(4, 8);

    if (!/^[0-9]{4}$/.test(registrationNumber)) {

        errors.push({
            field: "registrationNumber",
            message: "Last 4 characters must be digits",
            start: 4,
            end: 8
        });
    }


    return {
        valid: errors.length === 0,
        errors,
        data: {
            prefix,
            registrationNumber
        }
    };
}





// // Temporary testing

// const result = parseCIN("L17110MH1973PLC019786");

// console.log(result);

// console.log(LISTING_STATUS[result.listing]);
// console.log(STATES[result.state]);
// console.log(COMPANY_TYPES[result.companyType]);