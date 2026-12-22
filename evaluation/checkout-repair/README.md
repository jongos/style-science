# The missing digit

Both layouts fit the phone. Both contain the full amount in the document. In the first one, the button covers the last zero.

| Original at 360 CSS pixels | Button moved to the next row |
| --- | --- |
| ![The button covers the last digit of USD 12,490.00](original.png) | ![The full amount above the pay button](wrapped.png) |

The row has 312 pixels available after margins. Its two boxes need 188 + 160 = 348 pixels. Lock both widths and a single row is short by 36 pixels even with no gap. The [bounded solver](../../constraint-repair.mjs) finds that constraint infeasible. The host can change the layout if the brief permits it.

## Replay the decision

From the repository root, run `node evaluation/checkout-repair/replay.mjs`. The [record](example.json) includes the original, preview, independently rendered final and a deliberately broken final. The replay needs no browser or API key.

| Overlap in square CSS pixels | 360 | 768 | 1440 | Decision |
| --- | ---: | ---: | ---: | --- |
| Original | 1,728 | 0 | 0 | Repair the narrow row |
| Wrapped preview and fresh final | 0 | 0 | 0 | Send to manual review |
| Broken final | 0 | 0 | 2,784 | Hold the final |

Overlap is the product of the two intersection lengths, each clamped to zero. Touching edges pass. The rectangles describe border boxes. They do not count obscured glyphs. A reviewer can inspect the crops above to see the lost digit.

## What the comparison adds

[Dazzler's studio check](https://github.com/jongos/Dazzler/blob/57a15f02b9d07fed60d948fd7db9f1880552407d/skills/dazzler-frontend/scripts/studio-check.mjs) separates creative previews from final-file verification. Style Science applies that idea to a single repair. A host declares the protected label, action, minimum sizes, renderer and required states once. It can try several options against the same original. Each option must fix a measured failure and preserve every other requirement to reach review. On a clean asymmetric layout, the verdict is `keep-original`.

The [browser experiment](../../inspection-comparison-browser.test.mjs) rendered nine synthetic variants and a fresh final at three widths. On identical captures, clipping, center hit tests and enabled-state checks alone passed the original collision, shrunken amount, changed amount and desktop regression at every width. Adding overlap, exact displayed text and minimum type size caught all four. Both methods caught the disabled button. Hidden or unsupported content remained unverified. These are authored regression cases on one Chrome version. They establish neither user preference nor general detection rates.

## Use it from a host

- Generate plans with `comparisonPlans(brief, artifactSha256)` in [JavaScript](../../inspection-comparison.mjs) or `comparison_plans` in [Python](../../inspection_comparison.py). See the record for the input shape. Use a separate brief for a different language or content requirement.
- For each plan, pass an isolated, trusted page to [captureComparison](../../inspection-comparison-html.mjs) with the actual artifact digest and state. Collect one snapshot per plan under `{artifactSha256, snapshots}`. The host owns rendering, capture identifiers and digest calculation. Bind external assets to the input revision if the page depends on them.
- Compare with `compareRepair(brief, baseline, revision)` or `compare_repair`. Inspect the changed rows, the environment and the plan fingerprints. A known violation rejects the revision. Missing evidence blocks a recommendation. Preserve the original for rollback.
- Recapture the intended output. Pass `brief, baseline, preview, final, deliveredSha256` to `reviewDelivery` or `review_delivery` in that order. Compute the last argument independently from the actual delivery bytes. A digest mismatch or reused capture ID calls for recapture. Unique IDs cannot authenticate a host. No result authorizes an edit or release.

```python
import json
from inspection_comparison import review_delivery
with open("evaluation/checkout-repair/example.json", encoding="utf-8") as source:
    x = json.load(source)
final = x["final"]
print(review_delivery(x["brief"], x["original"], x["wrapped"], final, final["artifactSha256"])["verdict"])
```

The opt-in HTML adapter covers single-box text-only elements and a button or link. It checks center hits, horizontal document overflow, viewport bounds, text containment, outer-trimmed rendered text, computed font sizes and the declared enabled state. It cannot certify actual interaction, all paint occlusion, zoom, fallback typography, or accessibility. The source checkout includes this experiment. The published preview and Dazzler's installed copy do not.

Run `node --test inspection-comparison.test.mjs` for offline parity. With Playwright and an existing Chrome executable in `PLAYWRIGHT_EXECUTABLE_PATH`, run `node --test inspection-comparison-browser.test.mjs`. Set `GDC_COMPARISON_OUTPUT` to a new directory under an existing parent to save fresh captures without overwriting earlier evidence.
