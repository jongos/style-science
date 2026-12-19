# Issue 18 — matched generation plan

Pre-generation engineering screen. Freeze the task matrix before collecting outputs.
Five contexts × five subjects × four tasks produce 100 synthetic briefs. Treat
subjects as clusters, since the tasks share content. Do not tune on these briefs.

For each brief, use the same three initial candidate slots per condition. A uses
the frozen host, B changes retrieval, C adds verification, D changes comparison,
E enables all three. Keep generation instructions, assets, tools and token
allowances matched. Allow no revisions in this first comparison. Apply comparison
to each triplet after generation. Score all 1,500 attempts and separately report
the 500 selected outcomes. Keep failures in denominators. Withhold condition
labels from judges and randomize pair order. Never treat an abstention as a pass.

Before generation freeze a clean host snapshot, model revision, prompt bytes,
renderer, rubric, price schedule and spending limit. Record actual latency, usage,
cost and artifact hashes. Preserve desktop and mobile renders. Report model votes
separately from deterministic checks. Human collection needs its own registration.

Retain retrieval for further study only with zero incompatible selections and
fewer missed feasible briefs than post-filtering. Retain verification only if
injected defects are caught without false alarms and unsupported checks abstain.
Retain comparison only if selected outputs reduce hard failures against baseline
without increasing unknowns. Report ties as inconclusive. These criteria do not
establish aesthetic superiority.
