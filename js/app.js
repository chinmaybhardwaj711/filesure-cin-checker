import { processBatch } from "./batch.js";

import {
    STATES,
    LISTING_STATUS,
    COMPANY_TYPES
} from "./constants.js";


const input = document.getElementById("identifierInput");

const checkBtn = document.getElementById("checkBtn");

const clearBtn = document.getElementById("clearBtn");

const sampleBtn = document.getElementById("sampleBtn");

const lineCount = document.getElementById("lineCount");

const resultsSection = document.getElementById("resultsSection");

const summary = document.getElementById("summary");

const resultsContainer =
    document.getElementById("resultsContainer");



function updateInputState() {

    const lines = input.value.split("\n");

    const count = lines.filter(
        line => line.trim() !== ""
    ).length;

    lineCount.textContent =
        `${count} identifier${count === 1 ? "" : "s"}`;

    checkBtn.disabled = count === 0;

    clearBtn.disabled = input.value.length === 0;

    sampleBtn.disabled = input.value.trim() !== "";

    resultsSection.hidden = true;
}
function createElement(tag, text, className = "") {

    const element = document.createElement(tag);

    element.textContent = text;

    element.className = className;

    return element;
}


function renderSummary(results) {

    summary.replaceChildren();

    const total = results.length;

    const valid = results.filter(
        result => result.valid
    ).length;

    const invalid = total - valid;

    const duplicates = results.filter(
        result => result.duplicateOf !== null
    ).length;


    summary.append(

        createElement(
            "div",
            `Total: ${total}`,
            "summary-item"
        ),

        createElement(
            "div",
            `Valid: ${valid}`,
            "summary-item valid"
        ),

        createElement(
            "div",
            `Invalid: ${invalid}`,
            "summary-item invalid"
        ),

        createElement(
            "div",
            `Duplicates: ${duplicates}`,
            "summary-item"
        )

    );
}
function highlightError(result, error) {

    const start = result.lineStart + error.start;

    const end = result.lineStart + error.end;

    input.focus();

    input.setSelectionRange(start, end);

    input.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


function createResultCard(result) {

    const card = createElement(
        "article",
        "",
        "result-card"
    );

    const header = createElement(
        "div",
        "",
        "result-header"
    );


    const identifier = createElement(
        "div",
        `Line ${result.lineNumber} · ${result.identifier}`,
        "identifier"
    );


    const status = createElement(
        "span",
        result.valid ? "✓ Valid format" : "✕ Invalid",
        result.valid ? "valid" : "invalid"
    );


    header.append(identifier, status);

    card.append(header);


    // Valid company

    if (result.valid && result.type === "Company") {

        const data = result.data;

        const details = [
            "Company",
            LISTING_STATUS[data.listing],
            STATES[data.state],
            data.year,
            COMPANY_TYPES[data.companyType]
        ];

        card.append(
            createElement(
                "p",
                details.join(" · "),
                "details"
            )
        );
    }


    // Valid LLP

    else if (result.valid && result.type === "LLP") {

        card.append(
            createElement(
                "p",
                "Limited Liability Partnership · State and year are not encoded in an LLPIN.",
                "details"
            )
        );
    }// Invalid identifiers

    else {

        for (const error of result.errors) {

            const errorRow = createElement(
                "div",
                "",
                "error-row"
            );

            const message = createElement(
                "span",
                error.message,
                "invalid"
            );

            const fixBtn = createElement(
                "button",
                "Fix →",
                "fix-btn"
            );

            fixBtn.setAttribute(
                "aria-label",
                `Fix ${error.field} on line ${result.lineNumber}`
            );

            fixBtn.addEventListener("click", () => {
                highlightError(result, error);
            });

            errorRow.append(message, fixBtn);

            card.append(errorRow);
        }
    }


    // Duplicate information


    // Invalid identifiers




    // Duplicate information

    if (result.duplicateOf !== null) {

        card.append(
            createElement(
                "p",
                `Duplicate of line ${result.duplicateOf}`,
                "duplicate"
            )
        );
    }


    return card;
}


const PAGE_SIZE = 25;

function renderResults(results) {

    resultsContainer.replaceChildren();

    let displayed = 0;


    function showMore() {

        const nextResults = results.slice(
            displayed,
            displayed + PAGE_SIZE
        );

        for (const result of nextResults) {

            const card = createResultCard(result);

            resultsContainer.append(card);
        }

        displayed += nextResults.length;


        if (displayed < results.length) {

            const moreBtn = createElement(
                "button",
                "Show more results",
                "secondary-btn"
            );

            moreBtn.addEventListener("click", () => {

                moreBtn.remove();

                showMore();

            });

            resultsContainer.append(moreBtn);
        }
    }

    showMore();
}


// Check identifiers

checkBtn.addEventListener("click", () => {

    const results = processBatch(input.value);

    if (results.length === 0) {
        return;
    }

    renderSummary(results);

    renderResults(results);

    resultsSection.hidden = false;

    resultsSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});


// Clear input

clearBtn.addEventListener("click", () => {

    input.value = "";

    resultsContainer.replaceChildren();

    summary.replaceChildren();

    updateInputState();

    input.focus();

});


// Load sample data

sampleBtn.addEventListener("click", () => {

    if (input.value.trim() !== "") {
        return;
    }

    input.value = [
        "L17110MH1973PLC019786",
        "AAA-1234",
        "U12345DL2020PTC123456",
        "U12345ZZ2020PTC123456",
        "aaa-1234",
        "X12345ZZ2099XYZ123456"
    ].join("\n");

    updateInputState();

    input.focus();

});


// Listen for typing

input.addEventListener("input", updateInputState);


// Initial page state

updateInputState();