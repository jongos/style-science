---
name: style-science
description: Analyze a design decision, infer a rule from an existing artifact, compare alternative designs or test a proposed repair against explicit constraints. Use for mathematical design reasoning and evidence about what changes, what survives and what remains unknown.
---

# Style Science

Start with the decision the person needs to make. Use the smallest model that could change the answer. Work from the supplied brief, design code, measurements or observations. This skill works independently of any design generator, model service or installed library.

## Choose the relevant investigation

- **Deconstruct.** Identify the task, roles, relationships, attributes, constraints and relevant states. Separate declared intent from observed geometry and inferred rules. If two rules fit the evidence, name an observation that would distinguish them.
- **Explain or repair.** Keep the original as a control. Write the binding constraint in ordinary language or an equation with units. Identify which assumption a proposed repair changes. Preserve protected content, actions, states and accessibility requirements. A useful answer may be that no permitted repair fits.
- **Compare or invent.** Hold objectives, permissions, data and required capabilities fixed. Compare how a person completes the same task before comparing appearance. Separate workflow changes, restyling, novelty and task quality. A lost capability cannot earn novelty credit.
- **Test.** Predict the result of one controlled change. Seek a counterexample near a limit and recheck previously passing conditions. Compare like environments and identify any missing conditions. A calculated prediction, a fresh render and a human observation support different claims.

For example, two fixed boxes of 188 and 160 CSS pixels need at least 348 pixels with zero gap. A 312-pixel row is short by 36. If type size is protected, propose wrapping and check vertical space. Whether wrapping improves comprehension remains an empirical question.

## Return an auditable answer

Lead with the recommendation, the decisive evidence and what would change it. Include units, scope, source, alternatives and unresolved tradeoffs when they affect the decision. Distinguish requirements, deductions, measurements, hypotheses and preferences. Mark absent or incompatible evidence unknown. Avoid a single score that lets a preference cancel a hard failure.

When another skill or application consumes your reasoning, pass along the task, protected requirements, proposed change, expected effect, evidence and checks still needed. Use only capabilities the host actually exposes. The host owns editing, native verification and delivery. If only advice was requested, leave the artifact unchanged.
