# Functional Requirements and Validation Policy

## 1. Objective

Provide a simple tool for checking and decoding Indian company
and LLP identifiers in bulk.

## 2. Intended users

- Chartered accountants
- Legal professionals
- Business owners
- Corporate compliance teams

## 3. Functional requirements

| ID | Requirement |
|----|-------------|
| FR-01 | Accept multiple identifiers, one per line. |
| FR-02 | Ignore blank lines during validation. |
| FR-03 | Normalise lowercase English letters and surrounding whitespace. |
| FR-04 | Distinguish CINs, LLPINs and unknown identifiers. |
| FR-05 | Validate individual CIN and LLPIN components. |
| FR-06 | Report specific validation errors. |
| FR-07 | Decode supported company attributes. |
| FR-08 | Preserve original input line numbers. |
| FR-09 | Identify duplicate entries and their first occurrence. |
| FR-10 | Allow users to locate erroneous input characters. |
| FR-11 | Filter results by validity and duplicate status. |
| FR-12 | Export all results as CSV. |
| FR-13 | Provide sample input and clear controls. |

## 4. CIN validation rules

| Component | Rule |
|-----------|------|
| Length | Exactly 21 characters |
| Listing status | L or U |
| Industry code | Five ASCII digits |
| State code | Recognised two-letter code |
| Incorporation year | Four digits, no leading zero and no future year |
| Company type | Recognised three-letter code |
| Registration number | Six ASCII digits |

## 5. LLPIN validation rules

| Component | Rule |
|-----------|------|
| Length | Exactly eight characters |
| Prefix | Three English letters |
| Separator | Hyphen at position four |
| Registration number | Four ASCII digits |

## 6. Classification policy

Classification identifies the likely format of an input before
strict validation.

- Exact-length CINs require at least four of six structural matches.
- Exact-length LLPINs require at least two of three structural matches.
- Selected near-length identifiers are recognised using bounded patterns.
- Missing LLPIN hyphens receive a dedicated diagnostic.
- Inputs without sufficient structural evidence are classified as unknown.

Classification does not establish validity.

## 7. Non-functional requirements

| ID | Requirement |
|----|-------------|
| NFR-01 | Process identifiers locally in the browser. |
| NFR-02 | Support desktop and mobile layouts. |
| NFR-03 | Avoid unnecessary network requests and runtime dependencies. |
| NFR-04 | Support large batches through incremental rendering. |
| NFR-05 | Keep validation logic independently testable. |
| NFR-06 | Render user-provided identifiers as plain text. |
| NFR-07 | Apply CSV escaping and spreadsheet formula mitigation. |
| NFR-08 | Provide keyboard-accessible interactive controls. |

## 8. Assumptions

- Each non-empty input line represents one intended identifier.
- Case differences and surrounding whitespace do not create distinct identifiers.
- Duplicate rows remain part of the total validation count.
- Historical and regional codes can map to the same state.
- Registration numbers are retained as strings to preserve leading zeroes.
- The user's system year is used for future-year validation.

## 9. Out of scope

- Live MCA database queries
- Company existence and active-status verification
- Director and financial information retrieval
- Industry classification database verification
- Automatic correction of identifiers
- User authentication and persistent storage