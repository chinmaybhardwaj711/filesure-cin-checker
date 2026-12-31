# CIN & LLPIN Checker

A browser-based tool for validating and decoding Indian Corporate Identity
Numbers (CINs) and Limited Liability Partnership Identification Numbers
(LLPINs) in bulk.

Built as part of the FileSure AI Builder Intern take-home assignment.

**Author:** Chinmay Bhardwaj

## Overview

The application allows users to paste multiple identifiers, identify
formatting errors, inspect decoded company information and export
the complete results as a CSV file.

All validation runs locally in the browser without requiring an external
API or database.

## Features

- Bulk CIN and LLPIN validation
- Field-level error messages
- Interactive error location within the original input
- Company listing status, state, incorporation year and company type decoding
- Historical and regional CIN code support
- Duplicate detection with original line references
- Interactive result filters
- Expandable CIN component breakdown
- CSV export with spreadsheet formula mitigation
- Incremental rendering for large batches
- Responsive desktop and mobile layouts

## Technology

- HTML5
- CSS3
- JavaScript ES Modules
- Node.js built-in test runner

The application has no external runtime dependencies.

## Running locally

Clone the repository and open the project directory.

Start a local HTTP server using Python:

```bash
python -m http.server 5500
```

Open http://localhost:5500 in your browser.

Alternatively, use the Live Server extension in Visual Studio Code.

## Running tests

With Node.js installed, run:

```bash
npm test
```

The automated test suite includes 178 tests covering validation,
classification, decoding, duplicate detection, error positions
and CSV generation.

## Project structure

| File | Responsibility |
|------|----------------|
| `index.html` | Page structure and user controls |
| `style.css` | Styling and responsive layouts |
| `js/app.js` | User interactions and result rendering |
| `js/batch.js` | Input processing, classification and duplicates |
| `js/validator.js` | CIN and LLPIN parsing and validation |
| `js/constants.js` | Listing, state and company type dictionaries |
| `js/export.js` | CSV generation and browser download |
| `tests/validator.test.js` | Field-level validation tests |
| `tests/batch.test.js` | Batch processing and classification tests |
| `tests/decoding.test.js` | Parameterized decoding regression tests |
| `tests/export.test.js` | CSV integrity and escaping tests |
| `REQUIREMENTS.md` | Requirements and validation assumptions |
| `ai-chats/` | Original AI conversation exports |

## Architecture

```mermaid
flowchart TD
    A[User input] --> B[Normalisation]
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

Validation and batch-processing logic are independent of the DOM.
This allows the same logic to be tested using Node.js without
requiring a browser.

## CIN structure

Example: `L17110MH1973PLC019786`

| Position | Component | Example | Interpretation |
|----------|-----------|---------|----------------|
| 1 | Listing status | L | Listed |
| 2–6 | Industry code | 17110 | Industry classification code |
| 7–8 | State code | MH | Maharashtra |
| 9–12 | Incorporation year | 1973 | 1973 |
| 13–15 | Company type | PLC | Public Limited Company |
| 16–21 | Registration number | 019786 | Registration identifier |

## LLPIN structure

Example: `AAA-1234`

An LLPIN contains three English letters, a hyphen and four digits.

State, incorporation year and company listing information cannot
be reliably derived from an LLPIN alone.

## Engineering decisions

### Classification and validation

Classification is performed before strict validation so that
recognisable malformed identifiers can receive specific error messages.

An exact-length CIN candidate is evaluated against six structural
components. An LLPIN candidate is evaluated against three.

Bounded fallback patterns recognise selected incorrect-length inputs.
Strict validation subsequently determines whether the format is valid.

These classification thresholds are application design decisions.

### Historical and regional codes

The application supports 42 state and regional code entries and
12 company type codes.

Examples of supported location aliases include:

| State | Supported codes |
|-------|-----------------|
| Tamil Nadu | TN, TZ |
| Maharashtra | MH, PN |
| Telangana | TG, TS |
| Odisha | OR, OD |
| Uttarakhand | UR, UT |

Regional identifiers are displayed using their corresponding state
names. Registration jurisdictions do not necessarily identify the
company's actual city.

### Error navigation

Validation errors include the affected field and character positions.

The application combines these positions with each input line's
starting offset to locate the incorrect characters in the textarea.

### Duplicate detection

A Map stores the first occurrence of each normalised identifier.

Duplicate rows remain available in the results and exported CSV
so that users can reconcile them with their original input.

### Large input handling

The complete batch is validated before rendering.

Results are displayed in groups of 25 to reduce the initial number
of DOM elements. Users can progressively load additional results.

The CSV export includes the complete batch regardless of the
currently visible result count.

## Testing and performance

The automated regression suite covers:

- Valid and malformed CINs and LLPINs
- Historical and regional location codes
- All supported company type and listing codes
- Multiple simultaneous validation errors
- Classification boundaries
- Blank lines and duplicate identifiers
- Large batches
- CSV escaping and spreadsheet formula mitigation

### Browser benchmark

A local Chrome benchmark was performed with 10,000 distinct
synthetic CINs using a 390 × 844 responsive viewport without
CPU throttling.

| Metric | Observed result |
|--------|-----------------|
| Identifiers | 10,000 |
| Valid formats | 10,000 |
| Duplicates | 0 |
| Initially rendered cards | 25 |
| Approximate processing and initial rendering | 214 ms |

The measurement used the browser Performance API and animation
frame callbacks. It represents one local observation.
Performance varies across devices and browsers.

## CSV export

The exported CSV includes original input, normalised identifiers,
decoded attributes, duplicate references and validation errors.

CSV fields are quoted and embedded quotation marks are escaped.
Potential spreadsheet formula prefixes receive protective handling.

Leading zeroes are preserved in the generated CSV.

When using spreadsheet software such as Excel, import registration
numbers and industry codes as Text to prevent automatic numeric
conversion.

## Privacy and limitations

- Identifiers are processed locally in the browser.
- The application does not perform live MCA registration verification.
- A valid format does not establish that a company exists or is active.
- Industry codes are checked for structural correctness.
- Dictionary coverage is limited to the supported mappings.
- Heuristic classification can produce ambiguous results for
  heavily malformed input.
- No incorporation details are inferred from LLPINs beyond
  their encoded components.

## Research references

- [MCA Corporate Data Metadata](https://www.mcacdm.nic.in/docs/metadata.pdf)
- [MCA Registrar of Companies](https://www.mca.gov.in/content/mca/global/en/contact-us/roc.html)
- [Annual Survey of Industries Instruction Manual](https://mospi.gov.in/sites/default/files/asi_results/Instruction-Manual-2023-24.pdf)
- [Government ASI Ownership Code Reference](https://des.delhi.gov.in/sites/default/files/DES/generic_multiple_files/asi_instruction_manual_1.pdf)
- [SEBI filing — TZ example](https://www.sebi.gov.in/sebi_data/attachdocs/jan-2019/1546840348488.pdf)
- [Bajaj Auto Annual Return — PN example](https://www.bajajauto.com/-/media/images/bajajauto/media-kit/press-release/new-annual-reports/fy2023-24/bal-mgt-7.pdf)
- [NSE annual report — TG and TS examples](https://nsearchives.nseindia.com/annual_reports/AR_28411_TERASOFT_2024_2025_A_3602434_04092025152236.pdf#page=127)
- [NSE prospectus — OD example](https://nsearchives.nseindia.com/emerge/corporates/content/sshetye_11102024122545_1DRHPSPCLFINAL.pdf#page=228)
- [NSE filing — UR and UT examples](https://nsearchives.nseindia.com/corporate/INDIAGLYCO_20022026143341_Intimation_Notice_Shareholders_Meeting.pdf#page=195)

## AI-assisted development

AI tools were used during requirements analysis, implementation,
research, debugging, test design and code review.

Development included reproducing validation failures, challenging
classification assumptions and verifying proposed corrections
through automated and manual testing.

Original AI conversation exports are to be included in the
`ai-chats/` directory alongside the corresponding share links.