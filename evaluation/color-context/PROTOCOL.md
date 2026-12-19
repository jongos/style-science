# Experiment 2: color in context

Frozen before the first comparison run, 2026-10-10. This is published-table
reconstruction plus synthetic API validation, not a new human experiment.

## Question and comparison

Does mark geometry explain distinctions that a geometry-blind color threshold
misses, and can we expose that calculation without granting unsupported contexts
an apparent perceptual pass?

Reference: Danielle Albers Szafir, *Modeling Color Difference for Visualization
Design*, IEEE TVCG 24(1), 392-401, DOI 10.1109/TVCG.2017.2744359.
[Author manuscript](https://www.danielleszafir.com/colordiff_vis2017.pdf).
Use Tables 1 and 2 (PDF pages 5 and 8): 36 rounded 50%-noticeable-difference
values, three CIELAB axes, six angular sizes, points and long lines.
Numerical facts are transcribed with attribution; no participant records, PDF,
images or third-party code are redistributed.

Compare (1) a constant per mark/axis, fitted as the mean of all six reference
values, (2) the reciprocal-slope equations 5-7 and 14-16 at p=0.5, and
(3) the direct 50% fits printed in Figures 3 and 5. These are different fits;
do not silently combine their coefficients. The constant receives all reference
data, making it a strong descriptive baseline, not a trained deployment model.

Measure mean and maximum absolute relative error across all 36 cells. Retain
the best geometry-aware candidate only if mean error <=15%, maximum <=35%,
and mean error is at least 20% lower than the constant. Ties prefer direct fits.
All published fits used the original observations: NONE of these cells are
independent held-out validation. No confidence intervals or probability estimates
can be inferred from the rounded tables.

## Bounded implementation

Expose only experimental per-axis thresholds at p=0.5, for points 0.25-2 degrees
and reference-style long lines 0.05-0.35 degrees. Inputs explicitly declare the
reference viewing profile: CIELAB D65, white background, gray distractors,
five-degree edge separation, opaque marks, and the study's screened-observer
assumption. This declaration is an assumption, not an authenticated measurement.
Bars, surfaces, unmeasured CSS pixel sizes, other backgrounds, effects,
color-vision accessibility and missing/malformed inputs return unknown.

Synthetic tests cover valid endpoints/interior sizes, malformed inputs and each
unsupported condition in JS/Python. Compare always-predict fallback against
guarded abstention on the same cases. Correctness labels follow these declared
engineering boundaries, not judgments about beauty or actual perception.

No Oklab-to-CIELAB substitution, automatic token edits, accessibility verdict,
stable export, distribution addition, model call or renderer change. Keep all
comparison rows and failure reasons. Broader appearance models and new human
observations remain separate research work.
