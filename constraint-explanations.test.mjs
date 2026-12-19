import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {explainTokenConstraints,explainConstraintRepair} from './constraint-explanations.mjs';
import {resolvePython} from './tools/python.mjs';
import {cases} from './evaluation/constraint-repair/fixtures.mjs';
const n=v=>({$type:'number',$value:v});
test('cross-axis cancellation gives the same decision in both runtimes',()=>{
  const inputs=[{a:n(.1),b:n(.2),c:n(.3)},[{id:'total',kind:'cross-axis',
    tokens:['a','b','c'],coefficients:[1,1,-1],relation:'le',rhs:4e-17}]];
  const expected=explainTokenConstraints(...inputs);
  assert.equal(expected.status,'fail');
  const run=spawnSync(resolvePython(),['-c','import json,sys; from constraint_explanations import explain_token_constraints; print(json.dumps(explain_token_constraints(*json.load(sys.stdin))))'],{input:JSON.stringify(inputs),encoding:'utf8'});
  assert.equal(run.status,0,run.stderr);
  assert.deepEqual(JSON.parse(run.stdout),expected);
});
const color=v=>({$type:'color',$value:{colorSpace:'srgb',components:[v,v,v]}});
const document={foreground:color(1),background:color(1),small:n(8),medium:n(4),large:n(24),gap:{$value:'{medium}'}};
const rules=[{id:'contrast',kind:'contrast',tokens:['foreground','background'],minimum:4.5},{id:'scale',kind:'monotonic',tokens:['small','medium','large']},{id:'spacing',kind:'cross-axis',tokens:['large','gap'],coefficients:[1,-1],relation:'le',rhs:0}];
test('three failure explanations preserve resolved values, alias dependencies and minimal scale pair',()=>{
  const r=explainTokenConstraints(document,rules);
  assert.equal(r.status,'fail');assert.ok(r.results.every(r=>r.status==='fail'));
  assert.deepEqual(r.results[1].tokens.map(t=>t.id),['small','medium']);
  assert.deepEqual(r.results[2].tokens[1].dependencies,['medium']);
  assert.ok(r.results.every(r=>r.edges.every(e=>e.to===r.constraint)));
  const missing=explainTokenConstraints(document,[{...rules[0],tokens:['missing','background']}]);
  assert.equal(missing.status,'unknown');
  const unsupported=explainTokenConstraints(document,[{...rules[0],minimum:22}]);assert.equal(unsupported.status,'unknown');
  const inputs=[[document,rules],[{...document,foreground:color(.5)},[rules[0]]],[document,[{...rules[0],minimum:22}]]];
  const run=spawnSync(resolvePython(),['-c','import json,sys; from constraint_explanations import explain_token_constraints; print(json.dumps([explain_token_constraints(*x) for x in json.load(sys.stdin)]))'],{input:JSON.stringify(inputs),encoding:'utf8'});
  assert.equal(run.status,0,run.stderr);assert.deepEqual(JSON.parse(run.stdout),inputs.map(x=>explainTokenConstraints(...x)));
});
test('finite repairs cite failed constraints and still require rendering',()=>{
  const problems=cases.map(c=>c.problem),reports=problems.map(explainConstraintRepair);
  assert.ok(reports.some(r=>r.repairLinks.length));
  for(const r of reports) for(const link of r.repairLinks) {
    assert.ok(r.explanations.some(e=>e.constraint===link.constraint));
    assert.ok(link.requiresRenderedVerification);assert.ok(link.changedVariables.length);
  }
  const run=spawnSync(resolvePython(),['-c','import json,sys; from constraint_explanations import explain_constraint_repair; print(json.dumps([explain_constraint_repair(x) for x in json.load(sys.stdin)]))'],{input:JSON.stringify(problems),encoding:'utf8'});
  assert.equal(run.status,0,run.stderr);assert.deepEqual(JSON.parse(run.stdout),reports);
});
