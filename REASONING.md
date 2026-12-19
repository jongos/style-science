# Why move the pay button?

At 360 pixels, the amount and the pay button compete for space. A designer
could keep them in one row, shrink the amount or let the button wrap. The
[example](examples/design-decision.json) chooses wrapping to preserve type size.
It also records what could make that choice wrong.

Run the synthetic example from this checkout or a bundle advertising the
`reasoning` module. The published v0.3.0 preview predates this capability.

```js
import {readFileSync} from 'node:fs';
import {reviewDesignDecision} from './reasoning.mjs';
const x = JSON.parse(readFileSync('examples/design-decision.json'));
const report = reviewDesignDecision(x.plan, x.snapshots, x.current, x.decision);
console.log(report.feasibility, report.reviews);
```

```python
import json
from reasoning import review_design_decision
with open('examples/design-decision.json', encoding='utf-8') as f:
    report = review_design_decision(**json.load(f))
print(report['feasibility'], report['reviews'])
```

The fixture reports zero horizontal document overflow and visible amount text
at both widths. It cannot tell whether the button covers the amount or whether
anyone finishes checkout faster. Set the mobile total's `visible` to false and
feasibility fails even if every reason cites only the passing width check.
Change `current.cart` and the evidence becomes unknown until recaptured.

## Record a decision

1. Give the plan a revision for the exact candidate. Use the core
   `fingerprint(plan)` for the decision and each captured snapshot. Collect
   observations for every environment. The host owns capture and attribution.
2. Record the decision, intent, 1–16 distinct alternatives, uncertainty and a
   concrete `reconsiderWhen` trigger. Include the unchanged option where possible.
   These are the author's stated reasons. The system cannot recover hidden model
   reasoning or authenticate a citation.
3. Record 1–16 reasons. Each names one requirement, a claim, its scope, and a
   source such as a formula, publication, brief revision or named experiment.
   Use separate reasons for a measurement and the judgment it informs.
4. Save the nonempty dependency revision map at capture as `observedDependencies`.
   Supply the current map independently. An added, removed or changed dependency
   or a different plan hash suppresses stale measurements. Never update an old
   snapshot's identifiers to make it match. Capture new evidence instead.

## What kind of reason is this?

| Basis | Example | Review action |
|---|---|---|
| `mathematical-constraint` | Document overflow must be zero. | Recompute overflow or contrast in each environment. The brief sets the threshold. |
| `empirical-research` | A study observed a difference at a given mark size. | Check the cited sample, task and mark geometry before applying it here. |
| `design-theory` | Proximity may group the amount with the action. | State what a different grouping should change. |
| `heuristic` | Try wrapping before shrinking text. | Look for a case where wrapping hides the action. |
| `contextual-judgment` | Preserving the amount matters more than a single row. | Confirm the tradeoff with the owner of the brief. |
| `creative-speculation` | A receipt-like layout might make fees easier to find. | Test it against the unchanged version. |

Each review carries a [review action and question](knowledge/reasoning-bases.json)
and the linked requirement's measurements. A passing measurement does not
validate the accompanying claim. Labels never supply confidence scores, override
the plan or promote imported guidance into a rule. The complete check list
determines feasibility. Missing observations remain unknown. Malformed rationales
and unsupported links are rejected. No review authorizes automatic edits, a
release or a judgment of aesthetic quality.
