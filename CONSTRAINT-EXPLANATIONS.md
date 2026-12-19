# Explain a failed requirement

`explainTokenConstraints(document, rules)` in `constraint-explanations.mjs`
resolves the supported DTCG token subset, then returns tokens, resolved values,
alias dependencies and token-to-constraint edges. Python exposes the equivalent
`explain_token_constraints` in `constraint_explanations.py`.

Supported rules use a unique `id`, a `kind` and token-path `tokens`:

- `contrast`: two opaque sRGB colors and `minimum` from 1 to 21. This is numerical
  token contrast, not rendered paint contrast or an accessibility certificate.
- `monotonic`: a nondecreasing number or same-unit dimension scale. A failure
  identifies its first broken adjacent pair, not the entire scale.
- `cross-axis`: same-unit numeric inputs, `coefficients`, `relation` (`le`, `ge`,
  `eq`) and `rhs`. It explains that declared linear edge, not inferred intent.

Missing tokens, unsupported units/paint and unsupported rules abstain. Rules do
not infer a universal design preference. Equality is numeric equality, not a
perceptual tolerance. `releaseEligible` remains false.

`explainConstraintRepair(problem)` / `explain_constraint_repair(problem)` wraps
the bounded finite-domain experiment. Each repair link cites the failed
constraint ID and changed variables affecting it, and requires rendered
verification. Use matching IDs when translating a numeric token requirement to
the repair problem. There is no automatic nonlinear contrast repair or unit
conversion. The original problem and input hash remain available for audit.

Graph-shaped explanations are informed by
[design-constraint-validator](https://github.com/cseperkepapp/design-constraint-validator),
as proposed in #25; no implementation code was copied.
