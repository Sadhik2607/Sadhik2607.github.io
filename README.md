# Sadhik Ahamed

[Portfolio](https://sadhik.dev/) · [Civic tools](https://sadhik.dev/#housing) · [GitHub](https://github.com/Sadhik2607)

I’m a cloud and security engineer in Victoria, BC. I build tools that help people check the evidence behind a decision, whether that’s a housing statistic or the cost of running a model.

## Start with one wrong number

[**Review four claims in Permit Clock →**](https://sadhik.dev/permit-clock/desk/)

Calgary reported both 12 and 18 days for infill homes in the same quarter. One figure measures permission to start construction, the other permit issuance. I built a review tool that catches a mix-up between those figures and explains why some comparisons should be left out of a brief.

[![Permit Clock architectural illustration](permit-clock/social.png)](https://sadhik.dev/permit-clock/desk/)

[Read the implementation](permit-clock/desk/) · [Inspect the rules](permit-clock/desk/check.js) · [Run the tests](permit-clock/desk/test.cjs) · [See the municipal sources](https://sadhik.dev/permit-clock/#method)

[Run the evidence checks](https://sadhik.dev/permit-clock/desk/#checks) · [TypeScript extraction and evaluation](permit-clock/desk/evaluate.mts) · [Evaluation protocol](permit-clock/desk/#model-evaluation)

## Other questions I’ve worked on

| Question | Try it | Code |
| --- | --- | --- |
| What does Victoria’s plan say about a specific parcel? | [Ask Victoria 2050](https://sadhik.dev/ask-victoria/) | [Rules and evaluation](https://github.com/Sadhik2607/Ask-Victoria-2050) |
| Could a housing proposal put a nearby school over capacity? | [Catchment Change Watch](https://sadhik.dev/catchment/) | [Scenario calculator](https://github.com/Sadhik2607/Catchment-Change-Watch) |
| When does a faster GPU inference path cost more? | [FLUX.2 benchmark report](https://github.com/Sadhik2607/flux-infra-alpha/blob/main/results/compiler-study.md) | [Experiment](https://github.com/Sadhik2607/flux-infra-alpha) |

## Run locally

Serve the repository root with `python3 -m http.server 8000`. Open [the demo](http://localhost:8000/permit-clock/desk/) and [the browser checks](http://localhost:8000/permit-clock/desk/test.html). Run the deterministic tests with Node 20+.

```sh
node permit-clock/test.cjs
node permit-clock/desk/test.cjs
```

The civic demos are independent projects using dated snapshots. Read the linked sources and assumptions before relying on a figure. The portfolio hosts static copies of the two Victoria-area tools from their linked repositories.
