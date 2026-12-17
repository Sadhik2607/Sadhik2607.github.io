# Briefing desk

[Review the sample draft](https://sadhik.dev/permit-clock/desk/) · [Source register](../data.js) · [Batch example](sample.json)

**The number was right. The milestone was wrong.** In the [City of Calgary building safety report](https://www.calgary.ca/development/safety-approval-timelines.html) for July–September 2026, infill homes averaged 12 calendar days to permission to start construction and 18 to permit issuance. A citation to the correct page can still accompany the wrong claim.

I built a small review step for people turning municipal tables into research notes. It sits between extraction and publication. A person or a model can propose a claim. The checker looks up the cited measure, compares its fields and leaves a decision for a reviewer.

## Try the four-claim draft

| Example | Result | Reviewer action |
| --- | --- | --- |
| 12 days for Calgary infill permit issuance | Another milestone matches 12. The cited row says 18. | Open evidence and use the correction if issuance was intended. |
| 19-day gap between Calgary and Edmonton | The subtraction works, but the quarters and milestones differ. | Exclude. There is no override or generated comparison. |
| 47% of Calgary apartment decisions within target | The percentage matches the city table. | Check the 120-day threshold before including. |
| 16-day gap between infill and greenfield issuance | The two averages share a reporting basis. | Include the descriptive gap with its caveat. |

Save the brief as Markdown. The JSON audit preserves proposed fields, row evidence, checks and the final decision even for exclusions. Everything runs locally in memory. Save before closing the page.

## Batch use

From this directory with Node 20 or newer, no package installation required.

```sh
node test.cjs
node check.js sample.json > review.json
echo $?  # 1 for this intentionally flawed draft
```

Exit 0 means every row matches the snapshot, 1 means review needed, 2 means malformed input. There is no publish step. Use the same checker in a browser by serving the parent directory over HTTP.

To use an external AI assistant with public material, open **Import claims → Copy AI prompt**, append your draft, then paste the returned JSON into the desk. The prompt includes the measure IDs and labels but omits the answers. Only use public material with external services. This optional workflow requires no credentials in the app.

The input is an array of 1–50 objects. Each needs a measure ID, metric (mean, within, target, reported or gap), nonnegative numeric value, period and unit. Only an absolute gap between averages takes an additional against ID. Use % for within. Other units follow the [register](../data.js). Unknown fields fail validation. Text in the brief is generated from the register rather than model prose.

## Failure boundaries

- The checker audits the supplied fields. A model can miss a claim or select the wrong measure. Review the extraction against the original draft.
- A match means agreement with a fixed transcription dated 16 December 2026. Reopen the original report to check revisions, rounding and definitions. The desk does not fetch live changes.
- No automatic policy judgments, causality, inferred sample sizes or national rankings. The audit is a downloadable working record, not a signed attestation.
- The test suite covers all 676 ordered pairs, including self-comparisons, along with invalid inputs and mutations of period, value and unit. Those cases test the rules, not real-world extraction accuracy.

## Model evaluation

[Run ten source checks in your browser](https://sadhik.dev/permit-clock/desk/#checks). Expand each case to see its draft, expected correction and municipal source. The samples deliberately include wrong numbers. No credentials or model calls are involved in these checks.

There are two independent questions. Did extraction preserve what the draft actually said? Does the cited public record support it? The model sees a register of measure IDs, places, categories and milestones. It never receives the expected answers, numeric values or per-case labels in its instructions. The checker resolves source URLs locally. It cannot verify facts outside this snapshot.

From this directory, use Node 24 or later. No package installation is needed.

```sh
node --test evaluate.test.mts
node evaluate.mts replay
```

Replay checks ten prepared structured inputs against hand-labelled outcomes. It bypasses extraction. The transport tests use simulated responses. Two additional cases in live mode require abstention for an unknown city and a missing period.

### Optional provider calls

Set OPENAI_API_KEY privately in your terminal and set MODEL to a Responses API model that supports strict structured output. Never put a key in the website, a browser request or a committed file. The following commands send text to OpenAI and can incur charges. Use public text only.

```sh
# Twelve independent requests to the selected model
node evaluate.mts live "$MODEL" > results.json

# One request for a short public draft
node evaluate.mts extract "$MODEL" draft.txt > claims.json
node check.js claims.json
```

In the desk, use **Import claims** to review a nonempty claims array. An empty array means no claims were extracted. It does not endorse the text. A reviewer must still check for omissions. Never publish a model result automatically.

Compare each model on the same cases. The JSON reports exact field matches, correct measure IDs, checker decisions, elapsed milliseconds and token counts. A correct decision with a wrong source or value fails. Source selection checks IDs, not the truth of the original report. Optionally set INPUT_USD_PER_MILLION and OUTPUT_USD_PER_MILLION to estimate cost using flat token rates. Missing pricing produces null. Discounts, caching and other fees are excluded.

Exit codes are 0 for a successful run, 1 for evaluation mismatches, 2 for setup, transport or schema errors. Live evaluation stops on a provider error. No automatic retries. The 12 examples are a small regression suite, not a production accuracy estimate.
