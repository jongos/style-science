import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { validatePlan, fingerprint, verify } from "./engine.mjs";
import { resolvePython } from "./tools/python.mjs";

const base = () => ({
  schemaVersion: 1,
  id: "portable",
  revision: "1",
  medium: "html",
  environments: [{ id: "one", width: 1, height: 1, colorScheme: "light" }],
  requirements: [
    { id: "text", check: "visible-text", selector: "h1", text: "A B" },
  ],
});
function python(plan, snapshots) {
  const result = spawnSync(
    resolvePython(),
    [
      "-X",
      "utf8",
      "-c",
      'import json,sys,gdc; x=json.load(sys.stdin); print(json.dumps(gdc.verify(x["plan"],x["snapshots"])))',
    ],
    {
      cwd: new URL(".", import.meta.url),
      input: JSON.stringify({ plan, snapshots }),
      encoding: "utf8",
    },
  );
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}
test("Unicode code points have the same bounded identifier contract", () => {
  const p = base();
  p.id = "🙂".repeat(4000);
  validatePlan(p);
  assert.equal(python(p, []).planHash, fingerprint(p));
  p.id += "🙂";
  assert.throws(() => validatePlan(p));
  const result = spawnSync(
    resolvePython(),
    [
      "-X",
      "utf8",
      "-c",
      "import json,sys,gdc; gdc.validate_plan(json.load(sys.stdin))",
    ],
    {
      cwd: new URL(".", import.meta.url),
      input: JSON.stringify(p),
      encoding: "utf8",
    },
  );
  assert.notEqual(result.status, 0);
});
test("whitespace and leading-space requirements agree across consumers", () => {
  for (const [wanted, actual, status] of [
    ["A B", "A\u00a0B", "pass"],
    ["A B", "A\u0085B", "fail"],
    [" A B ", "A B", "fail"],
    ["A B", "A\ufeffB", "pass"],
  ]) {
    const p = base();
    p.requirements[0].text = wanted;
    const s = [
      {
        environment: p.environments[0],
        planHash: fingerprint(p),
        measurements: { text: { visible: true, text: actual } },
      },
    ];
    assert.equal(verify(p, s).status, status);
    assert.equal(python(p, s).status, status);
  }
});
test("boolean dimensions cannot impersonate numeric environment values", () => {
  const p = base();
  const s = [
    {
      environment: { ...p.environments[0], width: true },
      planHash: fingerprint(p),
      measurements: { text: { visible: true, text: "A B" } },
    },
  ];
  assert.equal(verify(p, s).status, "unknown");
  assert.equal(python(p, s).status, "unknown");
});
test("unpaired surrogates are rejected before fingerprinting", () => {
  for (const id of ["\ud800", "\udc00"]) {
    const p = base();
    p.id = id;
    assert.throws(() => validatePlan(p));
    const result = spawnSync(
      resolvePython(),
      [
        "-X",
        "utf8",
        "-c",
        "import json,sys,gdc; gdc.validate_plan(json.load(sys.stdin))",
      ],
      {
        cwd: new URL(".", import.meta.url),
        input: JSON.stringify(p),
        encoding: "utf8",
      },
    );
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /ValueError/);
  }
});
