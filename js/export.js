import {
    STATES,
    LISTING_STATUS,
    COMPANY_TYPES
} from "./constants.js";


// Escape CSV special characters

function escapeCSV(value) {

    let text = String(value ?? "");

    // Reduce spreadsheet formula execution risk
    if (/^[\s]*[=+\-@]/.test(text) ||
        /^[\t\r\n]/.test(text)) {

        text = "'" + text;
    }

    return '"' + text.replace(/"/g, '""') + '"';
}


// Convert validation results into CSV

export function generateCSV(results, originalInput) {

    const rows = [];

    const headers = [
        "Line",
        "Original Input",
        "Identifier",
        "Format Status",
        "Entity",
        "Listing",
        "State",
        "Year",
        "Company Type",
        "Industry Code",
        "Registration Number",
        "Duplicate Of",
        "Errors"
    ];

    rows.push(headers);


    const resultsByLine = new Map();

    for (const result of results) {

        resultsByLine.set(
            result.lineNumber,
            result
        );
    }


    const lines = originalInput.split(/\r\n|\n|\r/);


    for (let i = 0; i < lines.length; i++) {

        const result = resultsByLine.get(i + 1);


        // Preserve blank rows

        if (!result) {

            rows.push([
                i + 1,
                ...Array(headers.length - 1).fill("")
            ]);

            continue;
        }


        const data = result.data;

        const isCompany =
            result.valid && result.type === "Company";


        const errors = result.errors
            .map(error => error.message)
            .join(" | ");


        rows.push([

            result.lineNumber,

            result.original,

            result.identifier,

            result.valid ? "Valid format" : "Invalid",

            result.type,

            isCompany
                ? LISTING_STATUS[data.listing]
                : "",

            isCompany
                ? STATES[data.state]
                : "",

            isCompany ? data.year : "",

            isCompany
                ? COMPANY_TYPES[data.companyType]
                : "",

            isCompany ? data.industry : "",

            result.valid
                ? data.registrationNumber
                : "",

            result.duplicateOf ?? "",

            errors
        ]);
    }


    return rows
        .map(row => row.map(escapeCSV).join(","))
        .join("\r\n");
}


// Download CSV in the browser

export function downloadCSV(results, originalInput) {

    const csv = generateCSV(results, originalInput);

    const blob = new Blob(
        ["\uFEFF", csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "filesure-results.csv";

    document.body.append(link);

    link.click();

    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);
}