# October issue implementation

## Phase 1: Correctness and explainability

**#23:** evidence directories are repository-relative; a research-CI regression
scans tracked evaluation JSON for absolute filesystem references. The downstream
report was regenerated with real host Chrome observations, not edited hashes.

**#24:** Python normalizes validated integral floats before repair search/output.
The regression checks both the repair result and serialized integer spelling.
All 48 original repair comparisons were rerun without changing their outcomes.

**#25:** original JS/Python token-constraint explanations cover contrast pairs,
broken scale steps and cross-axis rules. Finite repairs cite constraint IDs and
changed variables. See `CONSTRAINT-EXPLANATIONS.md` for the bounded scope.

**#27:** schema, host-discoverable source interface, example and JS/Python
validators enforce allowed-token/required-state declarations. This is not an
arbitrary-language code parser or proof that declared states work when rendered.

## Phase 2: Interchange and measurements

**#26:** partial DTCG adapter 0.2 adds sRGB and portable-design export, preserving
non-token fields in an explicit sidecar list. Eight exported tokens passed the
real Terrazzo 2.10.0 check/build. Naming warnings are expected and documented;
the test library is separate from the dependency-free core. Token round-trip and
JS/Python parity fixtures pass. No full DTCG conformance claim.

**#16:** existing instruments are retained. Added actual glyph-bearing font-family
reports via host Chrome CDP, text-line rectangles against viewport/ancestor clip
bounds, and declared expanded/error/loading/disabled/enabled states. Sixteen new
desktop/mobile cases cover positive, negative and unsupported outcomes; the
original twenty cases remain. Screenshots are local evidence under `dist`.
Shadow/complex paint, arbitrary descendants, meaningful focus order, complete
accessibility and aesthetic hierarchy are not certified. Font evidence names
used families, not correct character shaping or legibility. Settling is bounded
and running animation still yields unknown.

**#17:** added an optional host-rendered DOCX/PDF page-budget adapter. Seven
editable original DOCX fixtures were rendered with installed LibreOffice
26.2.5.2. The normal document meets the two-page budget and long content fails.
Source bytes, PDF hash and renderer/version bind every observation; portable
JS/Python consumers agree. Existing OOXML semantic checks remain separate.
Beyond the bounded DOCX milestone, actual content overflow, glyph/weight availability,
table clipping and Microsoft Word rendering remain unmeasured. A PDF page count
does not close those gaps or replace Dazzler's native delivery gates. No HTML
preview is used to certify Word. No human visual review was conducted.

## Phase 3: Keep useful features, measure the limits

**#15:** a frozen 30-case authored holdout covers five contexts, mixed intent,
brand locks, missing fonts, unsupported medium and unknown interaction capability.
It compares the actual Dazzler helper, post-filtering and constrained retrieval.
The baseline selected incompatible options on 15 briefs and unverified options
on three; post-filtering and retrieval selected none. Post-filtering missed nine
briefs with feasible corpus options; retrieval missed zero, returned ten no-fit
and five unknown results. Retain filtering and optional retrieval for research.
This tests an additional capability, not a baseline API bug. Corpus-derived font
sets and shared vocabulary limit independence; categorical diversity is not beauty.
All cases are retained, including abstentions and failures.

**#18:** the feature report joins independently recorded retrieval, verification
and bounded-comparison conditions. The original instruments detected 12/12
injected defects, with zero misses/false alarms and 12 unknown measurements.
Improved, worsened and inconclusive intervals remain distinct. Retain bounded
measurements; reject automatic overall aesthetic ranking. Source, fixture,
host-helper, renderer and rubric bindings are recorded. Verification-disabled
means no observations, not an invented host-agent trial.
This issue is **partial**: full matched Dazzler/model generation, real generation
cost/latency and human/task assessments have not been collected. Model/prompt
are explicitly absent. The existing preregistration requirements still apply;
no provider calls, private submissions or participants were used.

## Reproduce

- `npm test` and `npm run test:research` run dependency-free core/research checks.
- `npm run test:research:browser` uses host Playwright and an explicitly supplied
  `PLAYWRIGHT_EXECUTABLE_PATH`; no browser installation is performed.
- `npm --prefix evaluation/interoperability ci --ignore-scripts`, then
  `npm run test:interoperability` runs the optional pinned Terrazzo consumer.
- `node evaluation/host-heldout/run.mjs <Dazzler checkout> --allow-working-tree`
  reads the helper without changing the host.
- `python evaluation/native-rendered/run.py --renderer <soffice.com-or-soffice>`
  requires host LibreOffice and optional host `pypdf`; no automatic installation.
- `node evaluation/downstream/feature-report.mjs --allow-working-tree` validates
  the saved reports' source hashes before assembling feature comparisons.

The integration run used installed Chrome and LibreOffice. A single batch converted
seven DOCX fixtures after individual conversions timed out. The combined report
checks each document hash before joining package checks with PDF measurements.
The host helper comparison uses the recorded 30-case run and its pinned revision.

Local validation passed 47 core/packaging tests, 44 research checks, four browser
suites, four static site tests and the eight-token Terrazzo build. The site had
no overflow or axe violations at four widths. Axe could not assess contrast on
the decorative arrow. Browser screenshots and rendered documents stay local.
