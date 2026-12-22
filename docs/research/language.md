# A mathematical language for design decisions

**Style Science · Specification draft 0.1 · 22 December 2026**

Companion to [When does a design decision travel?](design-reasoning.md). This document specifies a proposed interpretation of the [foundational notation](../../FOUNDATIONS.md). Its version is independent of GDC package versions and the experimental JSON language. No new runtime fields are authorized by this draft.

## 1. What is being described?

Keep three records distinct. A **design** describes what may happen. A **decision** explains a proposed change. An **observation** records what an instrument found in a particular artifact. Mixing their identities is enough to make an old result look current.

Fix a brief $B$ with a task, audience, intent, medium, protected roles and authority for its requirements. Let $\Omega$ be a nonempty set of environments, including relevant viewport, content, font, locale, renderer and input modality. A revision $v$ identifies an immutable declaration within this investigation. A rendered artifact has its own identity $h$. One declaration may have several realizations.

$$
D_v=(E_v,R_v,A_v,C_v,S_v).
$$

| Symbol | Type and interpretation |
| --- | --- |
| $E_v$ | Finite set of elements with local identifiers, kinds and semantic roles. Repeated roles require stable occurrence keys for individual comparison. |
| $R_v$ | Family of typed relations on elements, indexed by environment and state when necessary. Each relation has a declared meaning and scope. |
| $A_v$ | Partial assignment of a typed value to an element, attribute, state and environment. Keep declared, inferred and measured values in separate layers with sources. |
| $C_v$ | Named constraints and preferences. Every constraint has an authority, domain, predicate and required evidence. The protected requirements of $B$ remain in force across proposals. |
| $S_v$ | Nonempty set of states with explicitly identified initial states. A static case may use one state. |

For behavior, attach an action alphabet $U$, initial states $I\subseteq S_v$ and a transition relation $\tau_v\subseteq S_v\times U\times S_v$. Require $I$ nonempty. Guard transitions by roles, permissions and environment where relevant. If outcomes matter, label each transition with its observable outcome. A recorded trace establishes one path. Omission from a partial trace does not establish impossibility.

**Example.** Let the initial state be review, with submit leading to pending. From pending, confirmation leads to paid and rejection leads to error. Retry returns from error to review. Removing retry preserves the successful trace but destroys the only recovery path in this complete model. If the graph came from a sample of traces, recovery would be unknown. A claim that some recovery path exists differs from a guarantee that every run recovers.

## 2. Types, identity and comparison

**Units.** Store a value with its quantity and unit. Add or compare only compatible quantities after a justified conversion into one coordinate system. Width times height yields area. A color ratio is dimensionless. A print point, a device pixel and a CSS pixel require an explicit mapping. A missing value is never zero. For bounded measurement error, retain an interval rather than rounding a near miss into a pass.

**Relations.** In the first static profile, direct containment is acyclic with at most one parent. Its transitive closure denotes ancestry. Grouping is symmetric and irreflexive. Grouping A with B and B with C need not group A with C. Treat declared precedence edges as generators of a strict partial order only when the author declares that meaning. Distinguish task order, document order and geometric order. Emphasis is a directed declaration of priority. It supplies no evidence of viewer attention.

**Identity.** To compare revisions $v$ and $u$, fix a shared context and an injective partial correspondence $\phi:E_v\rightharpoonup E_u$ preserving role and kind. Require every protected role on both sides to be covered unambiguously. If the brief requires an action and a complete inventory proves it absent, that requirement fails. If the inventory is incomplete, availability remains unknown. Neither case earns novelty credit.

**Equivalence.** Choose one fixed projection $P$ before comparing. It selects named facts and maps them to common role keys and units. On the domain where this projection is total and deterministic, define

$$
D_v\equiv_P D_u \quad\Longleftrightarrow\quad P(D_v)=P(D_u).
$$

Reflexivity, symmetry and transitivity follow from equality of projections. An undefined projection withholds the comparison. Pair-specific tolerances need care. With tolerance one, 10 is close to 11 and 11 to 12, yet 10 is not close to 12. Closeness here cannot define equivalence classes.

For a projection to nonempty finite relation sets $X,Y$, one possible difference is $|X\triangle Y|/|X\cup Y|$. State whether the sets contain direct edges or order closures. If A precedes B and B precedes C, adding A precedes C changes the literal edge set but leaves the order closure unchanged. An empty declaration supplies no comparison evidence in this profile.

In this example the literal sets contain two and three edges, with two in common. Their difference is 1/3. The two closures each contain the same three edges, so their difference is 0. Changing the projection changes the question being answered.

## 3. Evidence and decisions

Use a target claim $c$ with an explicit domain $Q_c\subseteq\Omega\times S_v$, a predicate and an evidence policy. Fix that domain before looking at candidates. For a requirement over reachable states, establish the reachability model first. A missing state cannot silently shrink the domain.

A measurement record contains the artifact and declaration identities, brief revision, environment, state, role mapping, instrument version, quantity, unit, uncertainty and source. Bind a prediction separately to its premises and derivation. A claim about people additionally needs a study population, task and method. Model votes and preferences remain separate from geometric facts.

For one target, let $V$ be the set of values consistent with admissible evidence and $G$ the acceptable set. Apply the first matching rule. The first row prevents a vacuous conclusion from an empty set.

| Evidence | Result |
| --- | --- |
| No admissible evidence, incompatible units, unresolved conflict or empty $V$ | Unknown, with reason |
| $V\subseteq G$ | Pass within this scope |
| $V\cap G=\varnothing$ | Fail within this scope |
| Otherwise | Unknown |

For example, if clearance must be at least zero, an interval from −1 to 1 px is unknown. An exact zero passes and an interval from −3 to −1 px fails. A measurement from an obsolete artifact is inadmissible for the current artifact. Record a conflict explicitly, even if the operational response is to block delivery.

For a universally quantified requirement, a valid failing witness suffices for failure. A pass requires evidence covering the full domain, directly or through a proof admitted by the policy. An empty required set, uncovered cases or missing premises leave the conclusion unknown unless a failure is already established. For a conjunction of hard requirements, failure dominates unknown, which dominates pass. An unknown blocks an unqualified success claim. Preferences only rank candidates that satisfy the required constraints.

A decision record $J=(B,v,T,H,F,L)$ names a brief, starting revision, transformation, hypotheses, alternatives and links from each conclusion to its dependencies. Each link identifies a premise, its source and a condition that would invalidate it. A proposal $T(D_v,\theta)=D_u$ is defined only where its stated preconditions hold. Authorization to propose a transformation and evidence that it preserves the brief are distinct.

**Transfer rule.** Follow dependency links from a changed fact to each affected conclusion. Carry a deduction forward only if its rule still applies and every premise has support under the target interpretation. Recompute with new values when a parameter changes. A changed dependency can leave the conclusion true while invalidating its old justification. Where dependency completeness is uncertain, mark the affected scope unknown and widen review. Circular references cannot supply their own evidence.

## 4. From samples to an interval

Use signed clearance $m(w)=x_{\mathrm{left}}(e_2,w)-x_{\mathrm{right}}(e_1,w)-g$ for two ordered boxes $e_1,e_2$ with required gap $g$. A different predicate is needed for stacked boxes. Fix all conditions except width. A nonnegative margin establishes only the named horizontal separation.

For a finite, strictly increasing list of at least two sampled widths including both ends of a closed interval, write $p_i=m(w_i)$. Assume exact observations and an independently established bound $K\geq0$ on absolute clearance change per unit width throughout the interval. The [paper](design-reasoning.md) derives the two-endpoint case.

1. If the bound is unavailable, retain point observations only. A measured negative clearance still witnesses failure.
2. A contradiction $|p_{i+1}-p_i|>K(w_{i+1}-w_i)$ invalidates this model or the measurements. Investigate it. Never certify the range using the contradictory premises.
3. For compatible observations define the lower bound on each adjacent interval.

$$
b_i=\frac{p_i+p_{i+1}-K(w_{i+1}-w_i)}{2}.
$$

4. If all $b_i\geq0$, the inequality holds on the modeled interval. If some $b_i<0$ and no failure was observed, the bound alone leaves the design unknown. For $K>0$ a next probe is the intersection of the two lower bounds in that interval.

$$
w^*=\frac{w_i+w_{i+1}}2+\frac{p_i-p_{i+1}}{2K}.
$$

The adjacent argument covers the whole interval because every point belongs to a tested segment. Concatenating the extremal functions at shared samples gives a compatible global function attaining each segment minimum. For $K=0$, observations must be equal and no division is needed. For integer-only widths, evaluating the allowable neighbors of a fractional minimum can sharpen a discrete bound. Do not report fractional probes as observed.

**Uncertain inputs.** With interval observations, substituting each lower endpoint in the lower bound is conservative if the model and measurements are jointly feasible. A negative result from this conservative check cannot establish failure. The exact extremal claim above applies to exact, compatible samples only.

## 5. Operations and examples for review

- **Deconstruction** returns the family of models consistent with the evidence and assumptions. If two models remain, propose a condition where their predictions differ. If none remain, report the conflict.
- **Comparison** returns a vector of differences with scopes, units and explicit unknowns. Adding a preference cannot reverse a hard failure.
- **Synthesis** restricts proposals to those satisfying the protected predicates. Within the verified set, a candidate dominates another if it is no worse on every declared objective and better on at least one. Unknown feasibility withholds selection. Exhausting a search budget does not prove infeasibility.
- **Sensitivity** uses a derivative within a differentiable regime, a finite difference for sampled changes and an explicit transition for a mode switch.

| Case | Inputs | Expected conclusion |
| --- | --- | --- |
| Width limit | Fixed boxes 188 and 160 px, gap 0, free placement in 312 px | Infeasible by 36 px under the single-row model |
| Two samples | Widths 400, 420. Both margins 8 px. K = 1 | Lower bound −2 px. Unknown. Probe 410 |
| Third sample | Add margin 4 px at 410 under the same bound | Lower bounds 1 and 1 px. Conditional pass |
| Failure | Instead measure −2 px at 410 | Fail by witness |
| Invalid bound | Margins 8 and 30 px over 20 px with K = 1 | Incompatible premises. No range certificate |
| Zero rate | Margins 8 and 8 px over 20 px with K = 0 | Constant 8 px under the assumption |
| Stale measurement | Same role, revised text and artifact, no new capture | Old observation stays in history. Current result unknown |
| Recovery | Same successful trace, missing retry edge in a complete graph | Successful trace preserved. Recovery requirement fails |

### A reproducible arithmetic check

As a check on the worked mathematics, we enumerated the lowest possible clearances on a finite grid by following permitted steps. This uses a different calculation from the closed formula. Take integer endpoint margins from −2 through 6 inclusive, interval lengths 1 through 5 and rates 0, 1 and 2. Scale clearance by two so every step is an integer. For positive K, each step advances width by $1/(2K)$, allowing the scaled clearance to rise or fall by at most one. A zero rate uses the constant path.

~~~
for each K, length d, and initial margin p:
    best = {2*p: 2*p}
    repeat 2*K*d times:
        next = empty map
        for each (height, lowest) in best:
            for z in [height-1, height, height+1]:
                next[z] = min(next.get(z, infinity), lowest, z)
        best = next
    for each final margin q:
        check (2*q in best) equals (abs(p-q) <= K*d)
        if 2*q in best:
            check best[2*q] equals p + q - K*d
~~~

The map keeps the smallest height ever reached by any path ending at each height. This suffices because later choices depend only on current height. Of 1,215 endpoint configurations, 627 were compatible. All 627 agreed with the formula and 283 had nonnegative minima. The chosen grid includes the extremal intersection for these inputs. This is an internal arithmetic check. The proof addresses the continuous case. Neither supplies a bound for an actual page.

## 6. Mapping to existing software

The current [JavaScript](../../language.mjs) and [Python](../../language.py) experiments use JSON language version 0.1.0. The portable package has its own [contract](../../CONSUMER.md). Read this table as a loss analysis. Do not append fields to closed schemas.

| Proposed object | Existing representation | What remains outside it |
| --- | --- | --- |
| Brief and identity | `context` records task, audience, medium and intent. A declaration has an ID, revision and fingerprint. | Complete environment domain, authority for obligations and a binding to artifact bytes require additional records. |
| Elements and attributes | Nodes carry local IDs, kinds, roles and token references. | Repeated-role correspondence, resolved values, units, sources and uncertainty need explicit mappings. |
| Relations | Contains, precedes, groups-with and emphasizes are declared edges. The [comparison](../../divergence.mjs) uses normalized role triples. | Acyclicity does not imply the comparator takes order closure. Direct edge equality, semantic order and [measured geometry](../../evaluation/RELATIONS.md) may disagree. |
| Constraints and evidence | [Plans](../../examples/plan.json), [decision records](../../examples/design-decision.json) and relation observations carry parts of the account. | A relation capture binds revision and declaration hash. The caller still checks the target environment. Full dependency coverage and interval certificates are proposals. |
| State and action | The [checkout](../../evaluation/checkout-repair/example.json) names a state per environment. | It supplies no transition system or proof of recovery. |
| Transformation | The [repair comparison](../../inspection-comparison.mjs) pairs runs under a brief. | A general transformation language, multiobjective search and proof of transfer remain open. |

**Round-trip exercise.** In the [reference entry](../../examples/language.json), map the heading and description to their roles. Preserve the four literal edges. Ask whether the heading is actually seen first. No declaration answers that question. A second reader should be able to identify the same gap without inspecting an implementation.

**Review sought.** Try encoding an alternative interpretation of “before,” a repeated role and a conditional action. Report where two careful readers could produce incompatible judgments. Include the smallest counterexample and the draft version. No convergence or independent validation is claimed.
