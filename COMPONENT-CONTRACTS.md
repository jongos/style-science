# Component contracts before generation

Give the host a `component-contract.schema.json` document before it generates a
component. The source-checkout interface is discoverable in
`consumer-contract.json`; it is not included in the stable core archive.

```js
import {verifyComponent} from './component-contract.mjs';
const contract = {
  schemaVersion: 1, component: 'SubmitButton',
  allowedTokens: ['color.action', 'color.onAction'],
  requiredStates: ['default', 'hover', 'focus', 'disabled', 'loading', 'error']
};
const result = verifyComponent(contract, {
  component: 'SubmitButton', tokens: ['color.action'], states: ['default']
}); // fail: five missing states
```

Python exposes `validate_component_contract` and `verify_component` from
`component_contract.py`. The [complete example](examples/component-contract.json)
also permits spacing and typography tokens. Names are unique ASCII identifiers;
contracts require nonempty token and state lists. Malformed contracts raise;
missing/malformed declarations return unknown. Valid declarations report sorted
`disallowedTokens` and `missingStates`. Fixtures run in research CI.

The host supplies normalized token usage/state declarations extracted from its
output. This validator does not parse arbitrary source languages or prove those
declarations truthful. Even a passing declaration has `renderedStates: unknown`
and `releaseEligible: false`. Render and exercise states before adoption.

The per-component boundary is informed by
[agentic-spec](https://github.com/tishsingh399/agentic-spec), as proposed in #27.
This is an original bounded implementation, not imported upstream code.
