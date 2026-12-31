# CIN & LLPIN Checker

A browser-based application for validating and decoding Indian Corporate
Identity Numbers (CINs) and Limited Liability Partnership Identification
Numbers (LLPINs) in bulk.

Built as part of the **FileSure AI Builder Intern take-home assignment**.

**Author:** Chinmay Bhardwaj

## Live Demo

[Open CIN & LLPIN Checker](https://chinmaybhardwaj711.github.io/filesure-cin-checker/)

No installation, registration or sign-in required.

Click **Try sample data** to explore validation, error navigation,
duplicate detection, CIN breakdowns and CSV export.

## Overview

The application is designed for chartered accountants, legal professionals,
business owners and compliance teams who need to check multiple corporate
identifiers quickly.

Users can paste a list of identifiers, identify formatting errors,
inspect decoded company information and export the complete results
as a CSV file.

All validation runs locally in the browser without requiring an external
API or database.

## Features

- Bulk CIN and LLPIN validation
- Automatic identifier classification
- Field-level validation errors
- Interactive error location within the original input
- Listing status, state, incorporation year and company type decoding
- Historical and regional CIN code support
- Case normalisation and whitespace handling
- Duplicate detection with original line references
- Interactive result filters
- Expandable CIN component breakdown
- CSV export with spreadsheet formula mitigation
- Incremental rendering for large batches
- Responsive desktop and mobile layouts

## Example usage

Paste one identifier per line.

```text
L17110MH1973PLC019786
AAA-1234
U12345DL2020PTC123456
U12345ZZ2020PTC123456
aaa-1234
X12345ZZ2099XYZ123456
```

The application processes each non-empty line independently.

| Identifier | Result | Interpretation |
|------------|--------|----------------|
| L17110MH1973PLC019786 | Valid format | Listed public company, Maharashtra, 1973 |
| AAA-1234 | Valid format | Limited Liability Partnership |
| U12345DL2020PTC123456 | Valid format | Unlisted private company, Delhi, 2020 |
| U12345ZZ2020PTC123456 | Invalid | Unrecognised state code |
| aaa-1234 | Valid format | Duplicate of line 2 |
| X12345ZZ2099XYZ123456 | Invalid | Multiple field-level errors |

The sample includes synthetic identifiers for demonstrating validation
behaviour.

A valid format does not establish that an entity is registered or active.

## Technology

| Technology | Purpose |
|------------|---------|
| HTML5 | Page structure and semantic elements |
| CSS3 | Responsive layout and styling |
| JavaScript ES Modules | Application logic and modular architecture |
| Node.js | Automated testing |
| GitHub Pages | Static hosting |

The application has no external runtime dependencies.

## Running locally

### Prerequisites

- Git
- A modern web browser
- Python 3 or another local HTTP server
- Node.js with built-in test runner support for automated testing

### 1. Clone the repository

```bash
git clone https://github.com/chinmaybhardwaj711/filesure-cin-checker.git
```

### 2. Navigate to the project directory

```bash
cd filesure-cin-checker
```

### 3. Start a local HTTP server

```bash
python -m http.server 5500
```

### 4. Open the application

[http://localhost:5500](http://localhost:5500)

Alternatively, use the Live Server extension in Visual Studio Code.

A local HTTP server is recommended because the application uses
JavaScript ES modules.

## Running tests

Run the complete automated test suite:

```bash
npm test
```

Individual test suites can also be executed independently.

```bash
node --test tests/validator.test.js
node --test tests/batch.test.js
node --test tests/decoding.test.js
node --test tests/export.test.js
```

### Verified test results

| Test suite | Tests |
|------------|------:|
| Validator tests | 17 |
| Batch processing and classification tests | 34 |
| Parameterized decoding tests | 118 |
| CSV export tests | 9 |
| **Total** | **178** |

The latest verified regression run passed all 178 tests with zero
failures.

## Project structure

| File | Responsibility |
|------|----------------|
| `index.html` | Page structure and user controls |
| `style.css` | Styling, responsive layouts and interaction states |
| `js/app.js` | User interactions, filtering and result rendering |
| `js/batch.js` | Normalisation, classification and duplicate detection |
| `js/validator.js` | CIN and LLPIN parsing and field-level validation |
| `js/constants.js` | Listing, state and company type dictionaries |
| `js/export.js` | CSV generation, escaping and browser download |
| `tests/validator.test.js` | Parsing and validation tests |
| `tests/batch.test.js` | Batch processing and classification tests |
| `tests/decoding.test.js` | Parameterized decoding regression tests |
| `tests/export.test.js` | CSV integrity and escaping tests |
| `REQUIREMENTS.md` | Functional requirements and validation assumptions |
| `ai-chats/` | Directory for original AI conversation exports |

## Architecture

```mermaid
flowchart TD
    A[User input] --> B[Input normalisation]
    B --> C[Structural classification]
    C --> D[CIN validation]
    C --> E[LLPIN validation]
    C --> F[Unknown format]
    D --> G[Structured results]
    E --> G
    F --> G
    G --> H[Duplicate detection]
    H --> I[Results and filters]
    H --> J[CSV export]
```

The application separates validation, batch processing, presentation
and export responsibilities into independent modules.

Validation and batch-processing logic are independent of the DOM.
This allows the same processing logic to be tested using Node.js
without requiring a browser.

### Processing flow

1. Read the multiline input.
2. Normalise line endings and surrounding whitespace.
3. Convert lowercase English letters to uppercase.
4. Identify the likely identifier format.
5. Validate the individual components.
6. Generate structured results and error positions.
7. Detect duplicates while preserving original line numbers.
8. Render results and summary filters.
9. Generate a CSV export when requested.

## Understanding CINs and LLPINs

### CIN structure

A Corporate Identity Number contains 21 characters divided into
six components.

Example:

```text
L17110MH1973PLC019786
```

| Position | Component | Example | Interpretation |
|----------|-----------|---------|----------------|
| 1 | Listing status | L | Listed |
| 2–6 | Industry code | 17110 | Industry classification code |
| 7–8 | State code | MH | Maharashtra |
| 9–12 | Incorporation year | 1973 | 1973 |
| 13–15 | Company type | PLC | Public Limited Company |
| 16–21 | Registration number | 019786 | Registration identifier |

### LLPIN structure

Example:

```text
AAA-1234
```

| Position | Component | Requirement |
|----------|-----------|-------------|
| 1–3 | Prefix | Three English letters |
| 4 | Separator | Hyphen |
| 5–8 | Registration number | Four digits |

State, incorporation year and company listing information cannot
be reliably derived from an LLPIN alone.

The application avoids inferring information that the identifier
does not encode.

## Supported classifications

### Listing status

| Code | Meaning |
|------|---------|
| L | Listed |
| U | Unlisted |

### Company types

| Code | Display interpretation |
|------|------------------------|
| PLC | Public Limited Company |
| PTC | Private Limited Company |
| OPC | One Person Company |
| GOI | Union Government Company |
| SGC | State Government Company |
| NPL | Non-Profit Company |
| FLC | Public Limited Foreign Company Incorporated in India |
| FTC | Private Limited Foreign Company Incorporated in India |
| ULL | Public Unlimited Liability Company |
| ULT | Private Unlimited Liability Company |
| GAP | Public Guarantee and Association Company |
| GAT | Private Guarantee and Association Company |

Company type descriptions follow the selected research references.
Terminology may vary across historical government publications.

### Historical and regional location codes

The application supports 42 state and regional code entries.

Multiple codes can represent the same state because of historical
changes and regional registration jurisdictions.

| State | Supported codes |
|-------|-----------------|
| Tamil Nadu | TN, TZ |
| Maharashtra | MH, PN |
| Telangana | TG, TS |
| Odisha | OR, OD |
| Uttarakhand | UR, UT |

For example, a published CIN containing `TZ` is decoded to Tamil Nadu.

The application displays the corresponding state because a regional
registration jurisdiction does not necessarily establish the company's
actual registered office city.

The complete supported dictionary is available in
[`js/constants.js`](js/constants.js).

## Engineering decisions

### 1. Client-side processing

The application performs validation entirely within the browser.

The assignment requires structural validation and identifier decoding,
which can be implemented using deterministic rules and local dictionaries.

This approach provides:

- Immediate validation without API requests
- Local processing of pasted identifiers
- Simple static deployment
- No database or backend infrastructure
- Independent testing of application logic

A live registration verification feature would require a separate
authoritative data source.

### 2. Separating classification from validation

Malformed identifiers often retain enough structure to identify
the user's intended format.

For example:

```text
X12345ZZ2099XYZ123456
```

A strict format match could reject the entire identifier immediately.

The application first recognises its CIN-like structure and then
reports individual validation errors:

- Invalid listing status
- Unrecognised state code
- Future incorporation year
- Unrecognised company type

This provides more actionable feedback.

### 3. Heuristic classification

Exact-length identifiers are evaluated using structural scoring.

| Identifier | Structural checks | Minimum matches |
|------------|------------------:|----------------:|
| CIN | 6 | 4 |
| LLPIN | 3 | 2 |

CIN classification evaluates listing status, industry digits, state
letters, year digits, company type letters and registration digits.

LLPIN classification evaluates the alphabetic prefix, separator
position and numeric suffix.

Bounded fallback patterns additionally recognise selected malformed
identifiers, including:

- CIN registration numbers with one missing or additional digit
- LLPIN registration numbers with one missing or additional digit
- LLPINs with a missing hyphen

Strict validation subsequently determines whether the format is valid.

The scoring thresholds and fallback tolerances are application design
decisions rather than official registration rules.

### 4. Structured validation errors

Validation errors contain the affected field, a human-readable
description and character positions.

Example:

```javascript
{
    field: "state",
    message: "Unrecognised state code: ZZ",
    start: 6,
    end: 8
}
```

The same structured error information supports:

- User-facing validation messages
- Error navigation
- CSV export
- Automated regression tests

### 5. Error navigation

The application calculates the starting character offset of each
input line during batch processing.

When the user selects **Locate error**, the application combines
the line offset with the error's character positions to locate
the affected portion of the original input.

For a missing LLPIN hyphen, the cursor is placed at the expected
insertion position.

The user remains responsible for correcting the identifier.

### 6. Duplicate detection

A JavaScript Map stores the first occurrence of each normalised
identifier.

For example:

```text
AAA-1234
BBB-5678
aaa-1234
AAA-1234
```

| Line | Normalised identifier | Duplicate of |
|-----:|-----------------------|--------------|
| 1 | AAA-1234 | — |
| 2 | BBB-5678 | — |
| 3 | AAA-1234 | Line 1 |
| 4 | AAA-1234 | Line 1 |

Duplicate records remain visible in the results and exported CSV
so that users can reconcile them with their original input.

Duplicate counts overlap with valid and invalid counts.

### 7. Large input handling

The complete batch is validated before rendering.

Results are initially displayed in groups of 25 to reduce the number
of DOM elements created during the first render.

Users can progressively load additional results using the
**Show more results** button.

The CSV export includes the complete batch regardless of the
currently selected filter or number of visible result cards.

## Testing and quality assurance

The automated regression suite covers:

- Valid and malformed CINs and LLPINs
- Historical and regional location codes
- All supported company type and listing codes
- Multiple simultaneous validation errors
- Structural classification boundaries
- Incorrect-length identifiers
- Missing and incorrect LLPIN separators
- Blank lines and Windows line endings
- Case normalisation and surrounding whitespace
- Duplicate detection and original line references
- Large batches and extremely long input
- Error positions
- CSV escaping and spreadsheet formula mitigation

### Regression testing approach

Identified defects were reproduced before applying corrections.

The development workflow followed these steps:

1. Research the expected behaviour.
2. Reproduce the issue in the existing implementation.
3. Write a failing regression test.
4. Implement a targeted correction.
5. Run the complete test suite.
6. Review the results and commit the change.

### Examples of issues discovered during development

| Issue | Original behaviour | Correction |
|-------|-------------------|------------|
| Missing regional codes | Rejected published CINs | Added verified TZ, TS, OD and UT mappings |
| Unrestricted LLPIN fallback | Classified unrelated trailing text as LLP-like | Bounded the numeric suffix |
| CIN prefix fallback | Classified arbitrary trailing text as CIN-like | Required complete structural evidence for fallback matching |
| Missing LLPIN hyphen | Returned a generic length error | Added a specific separator diagnostic |
| Regional state labels | Combined state and ROC city information | Standardised state display values |

Parameterized tests use independently defined expected values to
verify supported mappings and their effect on batch processing
and CSV output.

## Performance

### Browser benchmark

A local Chrome benchmark was performed using 10,000 distinct synthetic
CINs in a 390 × 844 responsive viewport without CPU throttling.

| Metric | Observed result |
|--------|-----------------|
| Input identifiers | 10,000 |
| Valid formats | 10,000 |
| Invalid formats | 0 |
| Duplicates | 0 |
| Initially rendered cards | 25 |
| Approximate processing and initial rendering | 214 ms |

The measurement used the browser Performance API and animation
frame callbacks.

This represents one local browser observation. Performance varies
with hardware, browser configuration and input characteristics.

The responsive viewport was simulated using Chrome DevTools.

## CSV export

The exported CSV contains 13 columns.

| Column | Description |
|--------|-------------|
| Line | Original input line number |
| Original Input | User-provided input with protective CSV handling |
| Identifier | Normalised identifier |
| Format Status | Validation result |
| Entity | Company, LLP or unknown |
| Listing | Listed or unlisted |
| State | Decoded state or union territory |
| Year | Incorporation year |
| Company Type | Decoded company classification |
| Industry Code | Industry classification digits |
| Registration Number | Registration digits |
| Duplicate Of | First occurrence line number |
| Errors | Validation messages |

### CSV integrity

- Fields are enclosed in double quotation marks.
- Embedded quotation marks are escaped.
- Blank input lines retain their corresponding line positions.
- Multiple validation errors are combined into one field.
- Potential spreadsheet formula prefixes receive protective handling.
- UTF-8 encoding with a byte-order mark is used for browser downloads.

### Spreadsheet compatibility

Leading zeroes are preserved in the generated CSV.

For example, registration values such as `019786` and `0007`
remain intact in the raw exported file.

Spreadsheet applications may automatically interpret these values
as numbers when opening a CSV.

When using Microsoft Excel, import registration numbers and industry
codes as Text to preserve their original formatting.

## Privacy and security

- Identifiers are processed locally in the browser.
- The application does not require authentication.
- Validation does not require external API requests.
- User-provided identifiers are rendered using plain text.
- Potential spreadsheet formula prefixes receive protective handling.
- The application does not store identifier history in a database.

## Limitations

- The application checks identifier formats without performing live
  MCA registration verification.
- A valid format does not establish that a company or LLP exists
  or is currently active.
- Industry codes are checked for structural correctness only.
- Registration numbers are checked for their expected digit structure.
- Dictionary coverage is limited to the supported mappings.
- Newly introduced or uncommon historical codes may require future
  dictionary updates.
- Heuristic classification can produce ambiguous results for heavily
  malformed identifiers.
- LLPINs do not encode all the attributes available within a CIN.
- Batch validation runs synchronously, so extremely large inputs may
  temporarily affect browser responsiveness.

Further functional requirements and validation assumptions are
documented in [REQUIREMENTS.md](REQUIREMENTS.md).

## Deployment

The application is deployed using GitHub Pages from the `main`
branch and repository root.

No build command or dependency installation is required.

- [Live application](https://chinmaybhardwaj711.github.io/filesure-cin-checker/)
- [Source code](https://github.com/chinmaybhardwaj711/filesure-cin-checker)

## Research references

### Official format and classification references

- [MCA Corporate Data Metadata](https://www.mcacdm.nic.in/docs/metadata.pdf)
- [MCA Registrar of Companies](https://www.mca.gov.in/content/mca/global/en/contact-us/roc.html)
- [MCA Corporate Data Management Portal](https://www.mcacdm.nic.in/company-master-details)
- [Annual Survey of Industries Instruction Manual](https://mospi.gov.in/sites/default/files/asi_results/Instruction-Manual-2023-24.pdf)
- [Government ASI Ownership Code Reference](https://des.delhi.gov.in/sites/default/files/DES/generic_multiple_files/asi_instruction_manual_1.pdf)
- [FIU India Reporting Manual](https://fiuindia.gov.in/pdfs/quicklinks/User_Manual_Reports_FINGate_Portal.pdf)

### Published CIN examples

| Code | CIN example | Reference |
|------|-------------|-----------|
| TZ | L29269TZ1962PLC000463 | [SEBI filing](https://www.sebi.gov.in/sebi_data/attachdocs/jan-2019/1546840348488.pdf) |
| PN | L65993PN2007PLC130076 | [Bajaj Auto Annual Return](https://www.bajajauto.com/-/media/images/bajajauto/media-kit/press-release/new-annual-reports/fy2023-24/bal-mgt-7.pdf) |
| LH | U74999LH2021GOI011282 | [SIDCO Ladakh](https://www.sidcoladakh.org/) |
| TS | U62020TS2023PTC175114 | [NSE annual report](https://nsearchives.nseindia.com/annual_reports/AR_28411_TERASOFT_2024_2025_A_3602434_04092025152236.pdf#page=127) |
| OD | U42900OD2024PTC044766 | [NSE prospectus](https://nsearchives.nseindia.com/emerge/corporates/content/sshetye_11102024122545_1DRHPSPCLFINAL.pdf#page=228) |
| UT | U11011UT2024PLC018229 | [NSE filing](https://nsearchives.nseindia.com/corporate/INDIAGLYCO_20022026143341_Intimation_Notice_Shareholders_Meeting.pdf#page=195) |

These references were used to investigate identifier structure,
ownership classifications and regional code compatibility.

## AI-assisted development

AI tools were used throughout the project for requirements analysis,
technical research, implementation guidance, debugging, test design,
code review and documentation.

Development included:

- Investigating historical and regional CIN codes against published records.
- Evaluating alternatives to strict regular-expression classification.
- Challenging overly permissive fallback patterns.
- Reproducing incorrect classifications before changing the implementation.
- Introducing parameterized regression tests with independent expectations.
- Investigating spreadsheet handling of leading zeroes.
- Reviewing responsive layouts and measuring browser performance.

Original AI conversation exports are to be included in the
`ai-chats/` directory alongside the corresponding share links.

## Author

**Chinmay Bhardwaj**

[GitHub Profile](https://github.com/chinmaybhardwaj711)