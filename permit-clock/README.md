# Permit Clock

[Open the product](https://sadhik.dev/permit-clock/) · [Try the comparison](https://sadhik.dev/permit-clock/#compare/infill/green) · [Analyse local records](https://sadhik.dev/permit-clock/#audit)

![Architectural drawing of a neighbourhood with a construction crane](social.png)

How much time passes before a housing permit is issued? Counting units alone cannot answer that. This independent project was inspired by the distinction in [Build Canada's public tracker, commitment 2477](https://www.buildcanada.com/tracker/commitments/2477). No affiliation or claim about the current status of that commitment.

## Review before publishing

[Try the briefing desk](https://sadhik.dev/permit-clock/desk/) · [Run the checker from the command line](desk/README.md)

A draft cites the right report but uses permission to start as the time to issuance. The desk surfaces both rows, proposes a correction, then catches a cross-city comparison that cannot be repaired by changing a number. Work through the draft and export the resulting brief and JSON audit. The checker uses the snapshot below and makes no network requests to an AI provider.

## A minute with the product

1. Start with [two Calgary building permit groups](https://sadhik.dev/permit-clock/#compare/infill/green). In Q3 2026, the city's average was 18 calendar days for infill and 2 for greenfield. The 16-day gap is descriptive. The records do not identify its cause.
2. Switch to [two different milestones for infill](https://sadhik.dev/permit-clock/#compare/start-infill/infill). The tool withholds a gap because permission to start and permit issuance end at different events. The two means alone cannot establish time between events for individual applications.
3. Try [two cities](https://sadhik.dev/permit-clock/#compare/infill/ed-infill), open the original reports, copy a sourced brief or save an image. The comparison URL contains only the public measure IDs.
4. Run the fictional file in Analyse CSV. From 14 rows, 10 decisions give a median of 23 days and a nearest-rank P90 of 42. One is pending and three are excluded. Change the target or cutoff and export a row-level audit.

## Coverage and limits

26 measures in five municipal publications. Fixed research snapshot assembled 16 December 2026. Public pages may roll forward. No national representativeness or continuous monitoring is implied. The table presents city-reported aggregates. Individual records in the example file are fictional and separate.

- [Calgary · building](https://www.calgary.ca/development/safety-approval-timelines.html) and [development](https://www.calgary.ca/development/development-approval-timelines.html) — Q3 2026, 11 selected measures. Development figures include applicant response time.
- [Edmonton](https://www.edmonton.ca/business_economy/processing-times) — Q2 2026, eight new-home measures. Complete application through decision.
- [Winnipeg](https://www.winnipeg.ca/building-development/permits-applications/timelines-performance/building-permit-processing-times) — October 2026, four Part 9 decision-notice measures in business days. City service standard selected.
- [Vancouver](https://vancouver.ca/files/cov/fact-sheet-permitting-improvements-june%202026.pdf) — three 2025 measures with earlier baselines. Aggregation undefined in the summary, so no pairwise differences.

The comparison engine requires a shared source table, period, type, milestone, unit and known statistic. Even eligible groups differ by construction mix. No weighting, unit conversion, causal attribution or ranking. The percentage meeting a service target uses each city's own threshold.

## Development

Serve this directory with `python3 -m http.server 8000`. Plain HTML, CSS and JavaScript. Run `node test.cjs` for the pair matrix and file checks. Regenerate the neighbourhood drawing with `python3 draw.py`. No analytics, dependencies, database or keys.

- data.js contains the source register and manual transcription. The first three tuple fields identify the record, source and type. Stage, label, observation, target, share within target, prior observation, baseline year and optional unit follow.
- engine.js has the pure comparison and CSV functions. Dates are UTC calendar dates. Only complete cases enter percentiles. For an even sample, the median averages the middle two. Ties meet the target. Right-censoring may understate long waits. The raw file never enters a URL or an upload. Use anonymous records from a single category. Exported CSV text is escaped to mitigate spreadsheet formula interpretation.
- review.py is a first source adapter for the Calgary building table. Run `python3 review.py saved-city-page.html > review.csv` or omit the path to request the official page. Requires Python 3 and Node. Checks nine categories against the baseline. Missing or ambiguous matches need manual review. Check the printed period and city definitions even if values match. The adapter was tested with reconstructed table rows, not the live endpoint. It cannot publish changes.
- For a new snapshot, archive the original, review the time window and definitions, create a new source ID, update the data and tests, and recheck the shared links. Keep previous editions addressable.
