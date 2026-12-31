import { processBatch } from "./batch.js";
import { downloadCSV } from "./export.js";
import {
    STATES,
    LISTING_STATUS,
    COMPANY_TYPES
} from "./constants.js";

const exportBtn = document.getElementById("exportBtn");

let currentResults = [];
const input = document.getElementById("identifierInput");

const checkBtn = document.getElementById("checkBtn");

const clearBtn = document.getElementById("clearBtn");

const sampleBtn = document.getElementById("sampleBtn");

const lineCount = document.getElementById("lineCount");

const resultsSection = document.getElementById("resultsSection");

const summary = document.getElementById("summary");

const resultsContainer =
    document.getElementById("resultsContainer");


exportBtn.addEventListener("click", () => {

    if (currentResults.length === 0) {
        return;
    }

    downloadCSV(currentResults, input.value);

});
function updateInputState() {
    currentResults = [];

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

resultsContainer.replaceChildren();

summary.replaceChildren();
}
function createElement(tag, text, className = "") {

    const element = document.createElement(tag);

    element.textContent = text;

    element.className = className;

    return element;
}

function renderSummary(results) {

    summary.replaceChildren();

    const filters = [

        {
            label: "Total",
            records: results,
            style: ""
        },

        {
            label: "Valid",
            records: results.filter(
                result => result.valid
            ),
            style: "valid"
        },

        {
            label: "Invalid",
            records: results.filter(
                result => !result.valid
            ),
            style: "invalid"
        },

        {
            label: "Duplicates",
            records: results.filter(
                result => result.duplicateOf !== null
            ),
            style: ""
        }
    ];


    for (const filter of filters) {

        const button = createElement(
            "button",
            `${filter.label}: ${filter.records.length}`,
            `summary-item ${filter.style}`
        );

        button.disabled = filter.records.length === 0;

        const isSelected = filter.label === "Total";

        button.classList.toggle("active", isSelected);

        button.setAttribute("aria-pressed", isSelected);


        button.addEventListener("click", () => {

            const buttons =
                summary.querySelectorAll(".summary-item");

            for (const btn of buttons) {

                btn.classList.remove("active");

                btn.setAttribute("aria-pressed", "false");
            }

            button.classList.add("active");

            button.setAttribute("aria-pressed", "true");

            renderResults(filter.records);

        });

        summary.append(button);
    }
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
function createBreakdown(data) {

    const container = createElement(
        "details",
        "",
        "breakdown"
    );

    const title = createElement(
        "summary",
        "View CIN breakdown"
    );

    const grid = createElement(
        "div",
        "",
        "breakdown-grid"
    );

    const fields = [
        [data.listing, LISTING_STATUS[data.listing]],
        [data.industry, "Industry code"],
        [data.state, STATES[data.state]],
        [data.year, "Incorporation year"],
        [data.companyType, COMPANY_TYPES[data.companyType]],
        [data.registrationNumber, "Registration number"]
    ];

    for (const [value, label] of fields) {

        const item = createElement(
            "div",
            "",
            "breakdown-item"
        );

        const code = createElement(
            "strong",
            value
        );

        const description = createElement(
            "span",
            label
        );

        item.append(code, description);

        grid.append(item);
    }

    container.append(title, grid);

    return container;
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

    card.append(createBreakdown(data));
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
                "Locate error →",
                "fix-btn"
            );

            fixBtn.setAttribute(
            "aria-label",
            `Locate ${error.field} error on line ${result.lineNumber}`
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
    currentResults = results;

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