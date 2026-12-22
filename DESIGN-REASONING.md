# From design to mathematics and back

A station board shows **17:24 · York · Platform 6**. A traveler looking for the next departure may start with the time. A traveler who already knows the service and has just heard an announcement may need the new platform first.

What would change if we built the board for the second traveler?

## Four capabilities

**Deconstruction** starts with an existing design. Record what is present, what comes first, which elements belong together and what appears to carry emphasis. Mark the source of each statement. A bounding box can come from a renderer. A claim about importance might come from the brief. A guess about the designer’s intention belongs among the hypotheses.

**Reasoning** connects a choice to the problem it could solve. State the alternative and the evidence that would make you reconsider. The [decision record](REASONING.md) separates a mathematical constraint from a contextual judgment.

**Experimentation** holds enough constant to learn from an intervention. Keep the same service, departure, destination and platform. Change the order and priority. We can measure what changed in that representation. To find out whether it helps people, we would need a separate task study.

**Synthesis** uses a relationship to propose a new design. A rehearsal room can change just before a performance. Try leading a call sheet with the change while preserving the original schedule. A theater and a station have different audiences. Test that proposal on its own terms.

For a measured repair, [see the checkout](evaluation/checkout-repair/README.md). The calculation rules out a single row with two fixed widths. The designer still chooses what to change. A fresh render tests the choice.

## Start with competing ideas

For a new product, preserve the problem, user objectives, functions, data, permissions, accessibility requirements and business constraints. Identify inherited choices that are open to change. Keep the original as a control. For a small repair, preserve the existing direction unless the brief permits a redesign.

| Layer | What to record | Station example |
| --- | --- | --- |
| Purpose | User, decision and required outcome | Find the correct departure and platform |
| Philosophy | The idea behind the product | Plan a journey or respond to a change |
| Architecture | Primary object and relationships | A service connects a time, place and platform |
| Interaction | Entry, actions, decisions, automation and recovery | Scan by departure or start with the new platform |
| Expression | Layout, typography, color, terminology and motion | Which field leads and carries emphasis? |
| Experience | Observed consequences and remaining uncertainty | Time to find the correct platform and wrong-platform errors remain unmeasured |

Develop each thesis independently from the shared brief. Ask what the user should understand first, what they control and what the system may do on their behalf. Borrow a working principle from another discipline and credit the source. Describe the route through a typical task and a recovery task before choosing visual treatments. Preserve familiar conventions wherever they help people.

A host can use Spiral to explore workflows, Dazzler to develop visual directions, Mojo to refine language and Longshot to challenge working paths. Style Science records and compares the evidence across those steps. A human chooses the direction before implementation.

## An experiment you can replay

The [station register](examples/station-directions.json) contains three synthetic entries in chronological order. The first and second express the same idea with different styling. The third changes the declared order and emphasis. This is an opt-in source experiment. Neither the portable v0.3.0 preview nor the installed Dazzler copy includes it.

From the repository root, run either example.

```js
import {readFileSync} from 'node:fs';
import {compareDirections} from './divergence.mjs';
const study = JSON.parse(readFileSync('examples/station-directions.json', 'utf8'));
const result = compareDirections(study);
console.table(result.pairs.map(({from, to, distance}) => ({from, to, distance})));
console.log(result.memory);
```

```python
import json
from divergence import compare_directions

with open("examples/station-directions.json", encoding="utf-8") as source:
    result = compare_directions(json.load(source))
for pair in result["pairs"]:
    print(pair["from"], pair["to"], pair["distance"])
print(result["memory"])
```

The code uses the existing [design language](language.mjs). Each entry needs a thesis, a unique design ID, a revision, a shared context and unambiguous roles. The common role inventory fixes the required node kinds. A component can change its local ID while retaining its role. Use consistent role names across entries. Candidate-specific names can create false differences.

For each design, form a set of triples such as `(precedes, departure, destination)`. A grouping is symmetric. Order, containment and emphasis are directional. Compare the two sets with Jaccard distance.

$$
d(A,B)=\frac{|A\setminus B|+|B\setminus A|}{|A\cup B|}
$$

| Pair | Shared | Removed | Added | Distance |
| --- | ---: | ---: | ---: | ---: |
| Timetable and restyle | 6 | 0 | 0 | 0 / 6 |
| Timetable and platform first | 3 | 3 | 3 | 6 / 9 |
| Restyle and platform first | 3 | 3 | 3 | 6 / 9 |

All three facts still belong to the service. Two ordering relationships and one emphasis relationship reverse. A reversal removes one triple and adds another. The experiment reports token-reference changes separately. It never awards points for wording or a claim of originality.

The numbers depend on the chosen representation. Adding redundant edges can change a result. A change in the meaning of a token can escape detection if its reference stays the same. An incomplete graph can look different even when a designer merely omitted a relationship. Check the mapping before interpreting any distance.

## Design memory

Keep a project-owned JSON register of reviewed directions. Append a new entry with a new ID for each revision under comparison. Retain its thesis, relationships, revision and links to supporting evidence in the host project. Store only the minimum data you have permission to keep. The comparison reads the entries supplied to it and writes nothing.

- **Nearest prior direction** is the smallest distance to any earlier entry. Keep all ties. The first entry has no prior comparison. Zero indicates a repeated relationship set, which can be useful.
- **Diversity within this collection** is the mean of its pairwise distances. Here it is 4/9. A return to the timetable after trying the platform first would have distance zero to two earlier entries.
- **Coverage** requires a defined universe of possibilities. This example supplies no such denominator. It makes no claim about the fraction of all designs explored.

The current instrument compares 2–32 entries. A missing or mistyped required role makes that pair incomparable. Empty relationship sets leave distance unknown. An unavailable pair withholds the collection mean and any nearest comparison that would depend on it. Ambiguous roles or different briefs are input errors. Matching role inventories alone cannot verify feature parity.

## What would disprove the idea?

A design can change the user’s work without changing a single declared relationship. Imagine the same board and an alert sent directly to a traveler. The current distance might be zero. That is a reason to investigate workflow evidence.

Strip away brand, color and type. Then compare the paths to the same outcomes using matched data, including error recovery, interrupted work and automated recommendations. Track whether alternatives converge during revision and record why. Check task success, accessibility and user preference independently. An agent can suggest a test. A human study requires an approved preregistration before collection.

Consider the proposed 75% weighted cutoff. Give maximum difference to philosophy, architecture, interaction, workflow and automation and zero to the remaining dimensions. The result is only 15 + 15 + 15 + 10 + 5 = 60%. A consequential change could fall short. Keep those weights and the cutoff as research hypotheses. The graph distance above measures a different property. Neither score determines a winner.

Run `node --test divergence.test.mjs` for the cross-runtime checks. See the [roadmap](ROADMAP.md) for the next experiments.
