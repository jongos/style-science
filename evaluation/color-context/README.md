# Color is not independent of its mark

Experiment 2 retained a small, explicit improvement: agents can ask for a
geometry-dependent reference threshold instead of treating one color distance
as equally informative at every size. They cannot use it to certify that a
palette is readable, accessible or beautiful.

## What we compared

The [protocol](PROTOCOL.md) was saved before calculations. The source is
[Szafir's visualization color study](https://www.danielleszafir.com/colordiff_vis2017.pdf),
DOI 10.1109/TVCG.2017.2744359. Its Tables 1 and 2 provide 36 rounded reference
values; Figures 3 and 5 and equations 5-7/14-16 supply two alternative fits.
We transcribed numerical facts in [reference.json](reference.json), not the
paper, participant records or another project's code.

| Approach | Mean relative error | Worst relative error | Decision |
| --- | ---: | ---: | --- |
| Constant per mark and color axis | 20.55% | 48.39% | Evaluation baseline only |
| Reciprocal-slope equations at 50% | 6.56% | 18.48% | Qualified, but not selected |
| Direct 50% fits | 3.74% | 13.29% | Retain experimentally |

The direct fit reduced mean reconstruction error by 81.8% relative to the
constant. It met the predeclared mean/worst-error limits and improvement margin.
These are errors against rounded published estimates, not errors against new
participants. All source fits already used the original observations. There is
no independent holdout, no new human validation and no aesthetic ranking here.

## What worked and what did not

- **Geometry-aware thresholds:** keep. A point's reference a-axis threshold
  changes from 15.849 at 0.25 degrees to 6.434 at 2 degrees. The framework now
  preserves this contextual distinction instead of erasing it.
- **Size-blind constants:** do not deploy. Even a separate constant for each
  mark/axis, fitted using every reference size, loses the size relationship.
- **Reciprocal-slope fit:** not a failed scientific model. It met our numerical
  eligibility criteria but reconstructed this particular 50% table less closely.
  Keeping both would add API choice without a demonstrated benefit in this task.
- **Unconditional predictions:** reject. On 49 synthetic boundary cases, an
  always-predict policy handles only the eight supported inputs correctly and
  overclaims on 41 unsupported inputs. Guarded calculation handles all 49.
  This is a contract test with policy-defined labels, not perceptual evidence.
- **Bars, surfaces and general UI palettes:** defer. This pass supplies neither
  reference comparisons nor a defensible appearance model for these contexts.
  Unsupported means unknown, not unsuitable or ugly.

## Experimental API

Import `referenceColorThresholds` from `../../color-context.mjs`, or
`reference_color_thresholds` from `color_context.py`. Both take the same JSON:

```json
{
  "mark": "points",
  "sizeDegrees": 0.5,
  "context": {
    "colorSpace": "CIELAB-D65",
    "background": "white",
    "distractors": "gray-L50",
    "separationDegrees": 5,
    "opaque": true,
    "effects": "none",
    "observerAssumption": "study-screened",
    "geometry": "study-reference"
  }
}
```

`sizeDegrees` means point diameter or long-line thickness, not CSS pixels.
`study-reference` means circular scatterplot marks or the paper's long,
non-occluding line-graph geometry; it does not cover arbitrary icons or strokes.
The context is a caller assertion. No rendering or observer measurement is
performed. Extra fields and incomplete context abstain rather than being ignored.

The result supplies L/a/b thresholds in **CIELAB units**, never Oklab units or a
probability. A 50% reference threshold is not an accessibility target. Specific
color pairs, gamut/sample-domain checks, contrast, semantic meaning, uncertainty
intervals and real-world viewing conditions are not evaluated. Every output keeps
perceptual, accessibility and aesthetic verdicts unknown and release eligibility
false. Existing Oklab descriptors and contrast checks are unchanged.

## Reproduce and inspect

```sh
node evaluation/color-context/run.mjs
node --test color-context.test.mjs
npm run test:research
npm test
```

[report.json](report.json) retains all 36 comparison rows, all 49 context cases,
source hashes, the base Git revision and working-tree provenance. Timing covers
only a local JS calculation pass, excluding startup and file operations; it is
not a user-performance or cross-machine benchmark. Failed candidates remain
evaluation code, not supported runtime alternatives.

The module is deliberately outside stable exports and distribution manifests.
Promoting it requires separate review. The next evidence step is independent
reference or participant data, not adding more synthetic cases and calling that
perceptual validation.

Local verification on 2026-10-10: 47 core tests (including synthetic packaging),
36 research tests (including JS/Python parity and saved-result reproduction),
and two read-only downstream provenance/routing checks passed. No renderer
changed, so browser checks were not run. No Jev calls, browser installations,
publication or downstream modifications were made.
