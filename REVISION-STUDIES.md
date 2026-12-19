# Submit a design. Test the alternatives.

The experimental revision runner accepts **design code, colors and text**, then
constructs 100, 1,000 or 10,000 distinct parameter combinations. It checks declared
token requirements locally and can ask Jev which proposals deserve further review.
It is available from this source checkout, not yet the stable runtime archive.

## What goes in

[The example submission](examples/revision-study.json) contains:

- `code`: relative file names mapped to source text. CSS, JavaScript, Node code,
  HTML, Python, JSX, templates and other text-based languages are accepted without
  an extension allowlist. Nothing is imported, compiled, executed or fetched.
- `baseline`: the original color, typography, spacing, arrangement, direction
  prompt and text values.
- `vary`: explicit alternatives. Fields omitted here stay locked to the original.
- `brief`: the task the design should serve, not a generic beauty prompt.
- `requirements`: minimum declared foreground/background contrast and font size.
- `seed` and `model`: reproducible combination traversal and requested Jev identity.

Mark editable source locations with `{{gdc.foreground}}`, `{{gdc.fontSizePx}}`,
`{{gdc.text}}`, or another field in [the schema](revision-schema.json). Every varied
field must appear in the source. For example:

```css
.summary { color: {{gdc.foreground}}; padding: {{gdc.gapPx}}px; }
```

```python
heading = "{{gdc.text}}"
```

These are **literal substitutions**, not AST-aware refactors or language-aware
escaping. Supply alternatives safe for their insertion context. Text containing
quotes, markup or newlines may require escaping by your own adapter. Returned
code is untrusted source for review; do not blindly execute it. Font availability,
arrangement implementation and whether tokens are actually used remain the host's
responsibility. The example is a source fixture, not a complete rendered app.

Supported parameters currently cover three colors, font family/size, line height,
gap, corner radius, arrangement, direction prompt and text. Other source code is
preserved, not automatically understood or rewritten. This is bounded exploration
of choices you supply, not a general code generator or an adaptive optimizer.

## Start offline

Node.js 22+ is required for the CLI. No key or model call is needed for a plan:

```sh
node tools/revise.mjs plan examples/revision-study.json --count 100 --out revision-runs/preview-100
```

Create the parent `revision-runs` directory first. It is ignored by Git. The final
output directory must be new; existing runs are never overwritten. Use `--count
1000` or `--count 10000` with a new output directory for larger runs.

Review `plan.json`, especially `firstRequestPreview`, before transmitting anything.
It contains submitted source and text and must be treated as private. Planning
generates combinations without replacement using a deterministic seeded traversal;
the original is excluded. Insufficient variation space is an error, never padded
with duplicate revisions. Counts are proposals, **not guaranteed winners**.

## Use your TypeSafe account

Users supply their own key. Any free credits available on that account are handled
by TypeSafe; Style Science supplies no shared allowance and cannot verify remaining
credit or guarantee that a run is free. Configure provider-side spending controls
before a large run. Consult [TypeSafe's access guide](https://docs.typesafe.ai/introduction/quickstart)
and [current model information](https://docs.typesafe.ai/models).

Inject `TYPESAFE_API_KEY` through a secret manager or an ephemeral environment
variable. Do not put it in the submission, source code, command arguments, `.env`
files tracked by Git, screenshots or browser bundles. On PowerShell, a hidden
credential prompt avoids typing the key into shell history:

```powershell
$env:TYPESAFE_API_KEY = (Get-Credential -UserName 'typesafe' -Message 'Enter your API key as the password').GetNetworkCredential().Password
```

Then explicitly authorize transmission and possible billing:

```sh
node tools/revise.mjs run examples/revision-study.json --count 100 --out revision-runs/live-100 --max-calls 100 --send-to-jev --acknowledge-billing
```

Remove the parent-shell value afterward (`Remove-Item Env:TYPESAFE_API_KEY` in
PowerShell). The runner keeps the key only in process memory and sends it only to
the fixed TypeSafe HTTPS endpoint. It rejects redirects, never logs credentials
or raw provider errors, and does not spawn submitted code. Environment variables
are not an encrypted vault; other processes with sufficient OS privileges may
inspect memory. Output files inherit OS access controls, including Windows ACLs.

Only explicitly submitted source, text, token values and the brief are sent. Do
not include secrets or third-party material you cannot authorize for transmission.
Provider data policies apply; this tool does not promise zero retention.

## Limits and results

Each eligible revision makes **one request with three Choice questions**, varying
option order and labels. Thus 10,000 revisions require at most 10,000 requests and
30,000 judgments. Failed token checks make no request. `--max-calls` is an absolute
request ceiling, not a dollar cap; it can stop a run early. Serial requests have
a short pacing delay, 30-second request timeout and bounded payload/response sizes.
No rate-limit, timeout or other error triggers an automatic retry or a second
provider. An unresolved request may already have been charged.

Ctrl+C stops further calls. Completed records are flushed as they arrive. A crash
may leave an `attempt-started` record without a result: that is unresolved, not a
failure or free call. There is no automatic resume/replay, which avoids silently
duplicating paid requests. Start a new run only after inspecting the journal.

- `winners.jsonl`: retained token configurations and revised source maps. Nothing
  is applied to the original project. These are model-preferred proposals only.
- `journal.jsonl`: input/implementation hashes, requested/resolved identities,
  normalized model observations, token rejections, unresolved attempts, usage,
  selection reasons and complete/partial counts. Rejected source versions are not
  retained. Keep the original submission securely to reproduce its hash.
- `plan.json`: offline mode only, including all generated parameter combinations
  and a preview of the first eligible provider request.

The policy retains only revision preferences that agree across all three variants,
have confidence >=0.8, total variation <=0.1, and a version-pinned resolved model.
An explicitly requested version must match. These thresholds are transparent
engineering defaults, not calibrated human-quality cutoffs. Moving aliases may
be requested, but unresolved aliases never qualify for retention. Every result
remains `releaseEligible: false`, including a model-preferred winner.

## The science includes testing

Declare a hypothesis, fix the original, specify allowable changes and rejection
criteria, run comparisons, and retain the evidence needed to challenge the result.
Record failures and denominators even when only winning source versions are kept.
Otherwise selection bias can make a weak experiment look conclusive.

Repeating model questions tests model sensitivity, not independent corroboration.
Exploring 10,000 candidates also increases the chance of finding a model's blind
spots. Jev reviews source descriptions through its [text-only interface](https://docs.typesafe.ai/models);
it does not see a rendered design. Deterministic token checks, native code tests,
rendered inspection and human task outcomes answer different questions. This
runner performs only the first two comparison stages: token checks and model
advice. Native syntax, runtime behavior, visual quality, accessibility and human
benefit remain unverified until the host supplies appropriate evidence.

## Integrate and verify

**Recommended: integrate with [Dazzler](https://github.com/jongos/Dazzler)** to
render and review retained revisions before adoption. The runner does not install
or modify Dazzler automatically.

JavaScript: `prepareRevisions` and `revisionCode` in `revision-study.mjs`; async
orchestration in `revision-runner.mjs`. Python: `prepare_revisions` and
`revision_code` in `revision_study.py`. The offline generators share the schema
and produce matching combinations. Network orchestration is currently Node-only;
Python consumers can read its JSONL records and use the existing decision verifier.
The transport follows the [official API contract](https://docs.typesafe.ai/api).

```sh
node --test revision-study.test.mjs
npm run test:research
npm test
```

Tests use synthetic responses and never use an account key. A 10,000-case mock
run tests loop correctness, not live service throughput or design improvement.

Local validation on 2026-10-11: 47 core tests including packaging, 46 research
tests including full-size mock runs and JS/Python parity, and two downstream
provenance/routing checks passed. An offline 10,000-revision example plan produced
5,001 token-eligible proposals and made zero provider calls. Browser checks were
not run; no renderer changed. Live authentication, billing and provider throughput
remain untested. No source was published or installed downstream.
