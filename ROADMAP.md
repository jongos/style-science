# Style Science roadmap

**Translate design into mathematics and mathematics back into design.** Give people and agents a way to deconstruct existing work, explain a choice, test a change and synthesize alternatives.

This is the sole active roadmap for product, research and release decisions. Start with a change someone can see, measure the difference and keep the original when the evidence is inconclusive. The milestones below are proposed work. They do not authorize studies, hosted calls, deployments or changes to downstream installations.

## What we want a user to see

> “On my phone the total was cut off. Now I can see the amount and the checkout button together. The desktop version still fits.”

The [checkout comparison](evaluation/checkout-repair/README.md) now demonstrates this scenario on a synthetic page. It includes matched measurements, a clean control and a final file that fixes mobile but breaks desktop. Next, test the same decision with larger text, fallback fonts, translated content and actual browser zoom. Require a fresh observation of each condition before claiming coverage.

[The v0.3.0 preview](https://github.com/jongos/style-science/releases/tag/v0.3.0) checks overflow, visible text, text contrast and style equality. Its [consumer contract](consumer-contract.json) also exposes model choice and bounded effects. Rendered inspection, component contracts, retrieval and repair have narrower experimental coverage. Verify support in the installed version before proposing an automated check.

## Now — Repair one visible problem

Start with a checkout summary where a long amount overlaps an action at a narrow width. Use an isolated example with a working desktop layout, a clean mobile control and a deliberately asymmetric design. The agent must be able to recommend leaving a good design alone.

1. **Preserve design intent.** Record the task, essential content, approved colors, type, layout exceptions and interaction constraints. Separate hard requirements from preferences. Ask only when an unresolved choice changes what may be edited.
2. **Repair composition.** Measure bounding boxes, clipping, overlap and deviations from declared alignment or grouping rules. Try a permitted local change such as allowing the amount and action to wrap onto separate rows. Reject fixes that hide content or move the problem elsewhere.
3. **Improve typography.** Check actual font loading, line breaks, truncation, heading separation and text fit. Compare a spacing change with a wrapping change before reducing type size. Respect the agreed minimum size. Flag subjective pairing decisions for review.
4. **Check real viewing conditions.** Render the same content at 360, 768 and 1440 CSS pixels, then check 200% browser zoom, larger text, fallback fonts and a longer translated label where supported. Record actual conditions. A resized image cannot verify zoom behavior.

**First implementation order** — define the report and baseline capture, connect existing inspection and [bounded repair](evaluation/constraint-repair/README.md) helpers, then add a host adapter to render one proposed change in isolation. Keep the original available. A host such as Dazzler owns edits. Style Science evaluates the comparison. Longshot can separately exercise checkout when authorized.

**Exit criteria** — the full amount and action remain visible together in the target viewport, overlap falls to zero, required text and controls remain present, and every previously passing hard check still passes across the agreed matrix. Preserve the clean control and intentional asymmetry. Include one impossible case where the agent explains the conflict and declines a repair. An unobserved required state blocks automatic acceptance.

## Next — Improve what people can find and compare

Build on the same baseline and report. Each capability needs a measurable decision and a counterexample that prevents overcorrection.

| Capability | Visible improvement | Measure and safeguard |
| --- | --- | --- |
| 5. Visual hierarchy | A primary action is easier to distinguish from supporting actions. | Compare relative size, weight, contrast and separation against the declared priority. Preserve equally important choices. Report prominence as a proxy. Actual attention needs human evidence. |
| 6. Color and state | Errors, links and selections remain distinct across themes. | Check contrast failures by state, conflicting semantic assignments and missing non-color cues. Preserve brand locks. Record mark size and geometry for color research. Label simulations and leave unsupported discriminability unknown. |
| 7. Information density | An executive can see exceptions while an analyst retains the details. | Count visible priority fields, clipped values and extra steps to reach required detail at fixed viewport sizes. Reject improvements that remove necessary context or bury frequent actions. |
| 8. Coherence across screens | Equivalent actions look and behave consistently. | Compare approved component roles, tokens, spacing and states. List unexplained deviations per comparable component. Preserve documented variants. Repetition alone cannot establish a rule. |

**Exit criteria** — each capability identifies an actionable discrepancy, explains a legitimate exception and abstains when inputs are missing. Show the baseline and candidate under the same conditions. Require evidence for each claimed gain and flag unresolved tradeoffs.

## Research alongside the repair work

The [station-board experiment](DESIGN-REASONING.md) starts with three declarations. It measures differences in relationships, records changed token references and compares each direction with earlier entries. It leaves experience, intent and aesthetic quality for separate evidence.

1. **Structural divergence.** Compare role relationships, workflow transitions and the proposed weighted rubric on the same controlled cases. Include a restyle, a renamed component, reordered tasks, a change in automation and lost functionality. Record disagreements. Reject any method that rewards a missing capability. Treat 75% as an uncalibrated proposal.
2. **Design memory.** Keep compact records under the host’s control. Measure nearest prior designs and average pairwise distance across revisions. Test whether the register detects repeated ideas and convergence while allowing a useful convention to survive. Define a finite set of possibilities before reporting coverage.
3. **Experimental validation.** Progressively remove branding, color, typography and layout. Compare the remaining workflows against identical tasks, from first use through interruption and recovery. Hold required data, permissions and evidence budgets fixed. Test whether another thesis adds information before spending time on another mockup. Preregister any human study separately.

**Exit criteria** — show which measurements distinguish an interaction change from a restyle, document a counterexample for each and retire redundant measures. Keep originality, task success and preference separate.

## Later — Compare alternatives and iterate safely

9. **Controlled alternatives.** Keep the unchanged design as a candidate. Compare up to three distinct revisions under identical content, viewport, renderer and evidence budgets. Vary one decision at a time where possible. Record interactions when changes must be combined. Reject any hard failure before comparing benefits. When alternatives serve different priorities, show the choice to the user.
10. **Bounded improvement loops.** Start in recommendation mode. For authorized editing, capture → propose → render → compare → keep or revert. Recheck affected decisions when evidence changes. Stop at the first satisfied goal, missing required evidence, repeated candidate, unresolved tradeoff, exhausted budget or round without a meaningful gain. Set the minimum gain and cost ceiling before starting. Default to at most two rounds and three candidates total.

**Exit criteria** — demonstrate rollback after a regression, an unchanged result on a good control, a safe stop on incompatible requirements and a reproducible improvement over a single attempt within the same budget. No unattended production writes.

## What every comparison delivers

- **Plain-language verdict** explaining what changed, why it matters and what remains uncertain.
- **Paired evidence** with matching crops, full-view references, artifact versions, inputs and viewing conditions. Label supplied screenshots, simulations, calculations and rendered observations separately.
- **Measurement table** with baseline, candidate, unit, target, evidence locator and pass, fail or unknown for each requirement. Show regressions and preserved behavior even when the main result improves.
- **Decision record** with alternatives considered, rejection reasons, cost, remaining risks, a result that would disprove the recommendation and a repeatable acceptance check. Identify the best prior revision for rollback.

**Illustrative example only**

| Check | Before | Candidate | Decision |
| --- | --- | --- | --- |
| Amount overlaps button at 360 px | 18 px | 0 px | Meets the layout target |
| Required controls visible on desktop | 3 of 3 | 3 of 3 | Preserved |
| Full amount at 200% zoom | Unknown | Unknown | Capture before accepting |

## How we decide whether to ship

Use [issue #18](https://github.com/jongos/style-science/issues/18) for the downstream comparison. Freeze tasks, baselines, cost ceilings and acceptance criteria before evaluation. Compare Dazzler alone, Dazzler with verification, and Dazzler with proposed repairs. Hold model, tools, inputs and budget constant. Split by design family and keep variants together. Retain failures, abstentions and zero-gain cases.

Measure resolved visible problems, newly introduced failures, unnecessary edits on clean controls, preserved requirements, elapsed time, generation cost and reviewer effort. Publish paired counts and disagreements. Reject a candidate with a hard regression or unsupported success claim. Advance only if it resolves more target problems than verification alone within the agreed budget.

To claim a difference people notice, separately preregister a blinded comparison with intended users. Randomize presentation order, allow “no difference,” ask what changed without hints, then test the relevant task. Report detection, preference and task success separately. Agent judgments cannot establish human outcomes.

Keep JavaScript and Python behavior aligned. Preserve provenance, privacy, native host checks and the previous working pin. Keep experimental modules opt-in until their benefits justify their costs. Verify the manifest, isolated build, imports, supported host checks and downstream hashes before promotion. Record local and CI evidence separately. See [packaging](PACKAGING.md) and [consumer safeguards](CONSUMER.md).

## Decisions on earlier work

| Disposition | Decision and reason |
| --- | --- |
| Maintain | Keep the versioned contract, reproducible packaging, source notices, parity checks, model policy and evidence metadata as release requirements. Completed foundations leave the feature backlog. |
| Integrate | Carry forward rationale, competing interpretations, contradictory evidence, affected-decision tracking and globally checked repairs. Each must support a concrete before-and-after decision. |
| Keep experimental | Retain scoped relationship measures, font filtering, targeted retrieval, color geometry and the tested token subset. Promote retrieval only if it recovers valid choices that simple filtering misses. Keep host defaults unchanged. |
| Defer | Revisit slide, print and document layout when native capture can verify outcomes. Revisit calibrated interaction predictions, clutter models, global line breaking and broader token support only when a named task exposes a gap in simpler checks. |
| Retire | Drop universal beauty scores, automatic aesthetic winners, fixed color meanings and blanket symmetry or minimalism rules. They erase context and can reward damage to the design. |
| Retire | End standalone serialization contests, open-ended recipe voting, first-failure-only repair and duplicate verifier frameworks. Reuse prior evidence and compare changes against user-visible outcomes. Preserve historical protocols and counterexamples. |

### Historical records

The [release backlog](evaluation/RELEASE-ROADMAP.md), [reasoning plan](RESEARCH-PLAN.md) and [mathematical research plan](evaluation/MATHEMATICAL-RESEARCH-PLAN.md) are archived in place for stable links. Their sequencing and proposed experiments are superseded. Existing protocols describe their own studies only.
