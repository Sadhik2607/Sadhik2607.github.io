# Day Five

[Open the live rehearsal](https://sadhik.dev/day-five/) · [Start with the group invoice](https://sadhik.dev/day-five/#billing)

Five members move across. The bill still totals $950. Four people get an invoice they should never see.

Day Five turns a membership migration into a set of business outcomes a client can verify. It compares agreed rules with a proposed setup, then accepts results collected in a test workspace. It runs entirely in the browser and has no vendor credentials, billing service, analytics or external API calls.

## Try it

1. Open **Event pricing**. Maya owes dues on January 1. The plan preserves her discount for 30 days, yet the proposed setup charges $240 instead of $160 on January 8. Apply the suggested rule. Select January 30 and 31 to check both sides of the cutoff.
2. Open **Group billing**. Five $190 invoices add up to $950. Only the coordinator should get the $950 bill. Check the individual amounts in **View details**, then rerun.
3. In **Duplicate renewals**, the old processor has a payment retry pending. Hold collection in the new system while the old attempt is unresolved. This flags exposure to a second charge, never a claim that a payment was made.
4. Review **Email preferences**. Try sending a newsletter to everyone and see which opt-outs would be overridden. Undo the change to restore the rule.
5. Open **Report** and download the walkthrough, raw results, or a blank staging template.

The deterministic sample has 120 fictional people, 80 individual accounts, eight five-person groups and 928 assertions. Initially 106 fail across 51 distinct people. Three rule changes resolve those simulated failures. Passing a simulation does not prove a production or staging configuration is correct.

![Illustration used for the event pass](assets/coast.webp)

## How a client could use it

Agree on the source rules first. Prepare a de-identified roster using **Import data → Sample roster**. Confirm payment history separately from the contact export. Decide whether each group should share one invoice. The app models one coordinator per group, a newsletter and an illustrative event with $160 and $240 prices in CAD before taxes.

Use **Export report → Client walkthrough** for a short manual acceptance session. It groups checks by workflow, condition, expected result, actual result and status. Each row gives one representative ID and the number of assertions represented. The sample reduces to 31 cases. A representative example never signs off other members automatically.

For a full comparison, use **Staging template**. Enter independently observed results for the same check, ID and date. Reimport under **Import data → Staging results**. Missing values stay unknown. The example results download is generated locally for testing the import path. Its `simulated` column keeps the example visibly separate from the `actual` column used for staging observations. The tool cannot authenticate the source of a CSV. Keep the right roster and results paired when switching files.

### Roster

| Column | Meaning |
| --- | --- |
| id | Unique stable ID, 1–32 characters, letters, digits, underscores and hyphens, starting with a letter or digit |
| name | Display name or alias |
| group | Shared group identifier, blank for individual plans |
| role | individual, coordinator or seat |
| due | Renewal date in YYYY-MM-DD format |
| legacy | clear, paid, retry or unknown for this term |
| dues | CAD dollars for the entire account, repeated for its seats |
| grace | Whole days from 0 to 90, starting on the due date |
| consent | Newsletter opt-in, yes or no |

A group shares a fee, renewal date, payment state and grace period. One coordinator and at least one other seat are required. Use a normalized CSV up to 2 MB with no more than 2,000 people. A raw contact export alone is insufficient.

### Checkpoints

| Key | Value in the staging CSV |
| --- | --- |
| pricing | Price before tax in CAD for the checkpoint date |
| billing | Hypothetical renewal invoice amount for that recipient, 0 if none |
| renewal | collect or hold, one decision per account |
| email | send or skip, from a newsletter recipient preview |

Dates are calendar days. Pricing tests cover the day before renewal, the due date, day seven, the last grace day, the first day outside grace and day 90. Identical dates are checked once. A recorded payment preserves benefits throughout the test period. An unconfirmed payment cannot establish post-grace eligibility. Invoice allocation is tested independently of collection to separate routing errors from duplicate-payment risk. Any account-level discrepancy flags its covered people for review. Prices and dues use integer cents.

Each session lives in memory. Refreshing clears the roster, rules and observations. Download evidence before leaving. No money moves, no email is sent, and no membership system is modified.

## Background

The name comes from the [day-five client approval step](https://www.meaningful.ca/solutions/associations-membership-orgs) in Meaningful’s public onboarding example. The [membership examples](https://www.meaningful.ca/products/membership), [switching guidance](https://www.meaningful.ca/compare/wildapricot), [WildApricot bundle documentation](https://gethelp.wildapricot.com/en/articles/514-bundle-coordinator-guide) and [payment retry documentation](https://gethelp.wildapricot.com/en/articles/82-recurring-payments) informed the scenarios. Day Five is an independent project. The fictional failures illustrate migration risks and make no claim about any vendor’s software or customers.

## Development

Run `npm test` with Node 22 or newer from this directory. No dependency installation or build step is required. To run locally, serve the directory with a static HTTP server such as `python3 -m http.server 8080` and open http://localhost:8080.

The policy engine, normalized CSV parser, checklist generation, presentation and browser event handling live in separate JavaScript modules. Inter is bundled under the SIL Open Font License in [assets/Inter-LICENSE.txt](assets/Inter-LICENSE.txt).

Built by [Sadhik Ahamed](https://sadhik.dev/).

