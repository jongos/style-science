# Experimental token interchange

`tokens.mjs` and `tokens.py` implement an original, dependency-free subset of
[DTCG Format 2025.10](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/).
The specification informs the interchange semantics; no upstream implementation
code is imported. This is the first implementation from the related-work review.

```js
import {importTokens, exportTokens} from './tokens.mjs';
const source = {
  spacing: {$type: 'dimension', small: {$value: {value: 8, unit: 'px'}}},
  gap: {$value: '{spacing.small}'}
};
const report = importTokens(source);
if (report.status === 'supported') {
  // report.tokens contains resolved values and alias dependencies.
  const roundTrip = JSON.parse(exportTokens(report.sourceDocument));
}
```

```python
from tokens import import_tokens, export_tokens
source = {'size': {'$type': 'number', '$value': 1.25}}
report = import_tokens(source)
if report['status'] == 'supported':
    serialized = export_tokens(report['sourceDocument'])
```

Supported: numbers, dimensions in `px`/`rem`, font-family strings/fallback lists,
sRGB colors with numeric components and optional alpha/hex fallback,
group type inheritance, explicit types, curly-brace whole-token aliases and
chains. Alias target type takes precedence over parent-group type when the alias
has no explicit type. An explicit mismatch fails. Output distinguishes literal
from alias values and records the dependency chain.

Descriptions, deprecation and opaque extensions stay in the source document.
They are not executed, inferred as constraints or represented as measurements.
`evidenceClass` is `declared-tokens`, and `qualityClaim` is always false. This API
does not change verification eligibility, infer contrast or certify font loading.

Failures return `invalid` or `unsupported`, diagnostic JSON Pointer paths/codes,
an empty `tokens` list and null `sourceDocument`. Export revalidates and raises on
either failure status. Nothing is flattened or partially exported. Unsupported
does not mean invalid under the full DTCG standard; it means this adapter cannot
interpret the document safely within its declared subset.

Not supported: other color spaces, `none` components, composites, other token types, JSON Pointer resolution,
group extensions, `$root` or arbitrary fields. No color/unit conversion occurs.
The interface accepts already-parsed JSON; callers must reject duplicate keys
before import. Whitespace, object-key order, numeric spelling and negative-zero
spelling are not preserved. Parsed numbers use the host's numeric precision.
The subset bounds numeric magnitude at 2^53 - 1, document depth at 32, JSON value
nodes at 4096 and alias chains at 128 hops. Nonfinite values and lone surrogates
are rejected. See the [protocol](evaluation/TOKEN-INTERCHANGE.md) for fixtures.

The module is available by direct file import in this research checkout. It is
not added to the committed release manifest or stable package exports. No full
DTCG conformance is claimed. DTCG is a Community Group report, not a W3C Standard.

## Portable design export

`exportDesignTokens(design)` / `export_design_tokens(design)` maps the revision
runner's foreground/background/accent hex colors, font family, pixel dimensions
and line-height percentage to DTCG tokens. Line height remains a number with an
explicit percentage description; consumers must apply that unit themselves.
Arrangement, prompt, text and unknown fields are returned in `unmapped`, with
their original values. They are not silently discarded or treated as tokens.
The token round trip preserves parsed values, aliases and metadata, not bytes.

The optional `evaluation/interoperability` harness pins Terrazzo CLI/CSS 2.10.0
and its dependency lockfile. Run `npm ci --ignore-scripts` there, then `npm test`.
It checks and builds eight exported tokens into CSS. CamelCase naming warnings
are expected: field names deliberately match the portable representation.
Terrazzo is a development-only consumer, not a verification-core dependency.
See its [CSS integration](https://terrazzo.app/docs/integrations/css/).
