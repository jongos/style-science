import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {resolvePython} from './tools/python.mjs';
import {comparisonPlans, compareRepair, reviewDelivery} from './inspection-comparison.mjs';
import {reviewConstraints} from './constraint-repair.mjs';

const {brief, original, wrapped, final, regression} = JSON.parse(readFileSync(
  new URL('./evaluation/checkout-repair/example.json', import.meta.url),'utf8'));
function parity(name, cases, expected) {
  const run=spawnSync(resolvePython(),['-X','utf8','-c',
    'import json,sys; from inspection_comparison import '+name+'; print(json.dumps(['+name+'(*x) for x in json.load(sys.stdin)]))'],
    {input:JSON.stringify(cases),encoding:'utf8',maxBuffer:4*1024*1024});
  assert.equal(run.status,0,run.stderr);
  assert.deepEqual(JSON.parse(run.stdout),expected);
}

test('only a measured fix across the matrix reaches review',()=>{
  const reversed=structuredClone(wrapped);
  reversed.snapshots.reverse();
  const cases=[[brief,original,reversed],[brief,original,regression],[brief,wrapped,final]];
  const reports=cases.map(args=>compareRepair(...args));
  assert.deepEqual(reports.map(r=>r.verdict),['review-repair','reject','keep-original']);
  assert.deepEqual(reports[0].changes.filter(c=>c.outcome==='fixed').map(c=>c.check),['overlap']);
  assert.equal(reports[0].changes.find(c=>c.check==='overlap').before.value,1728);
  assert.equal(reports[1].changes.filter(c=>c.outcome==='regressed'&&c.check==='overlap')[0].environment.width,1440);
  assert.equal(reports[0].rollback,original.artifactSha256);
  assert.ok(reports.every(r=>!r.automaticAction&&!r.qualityClaim&&!r.releaseEligible));
  parity('compare_repair',cases,reports);
});

test('no stale numbers or favorable substitutions in incomplete comparisons',()=>{
  const cases=[];
  for(const change of [
    s=>s.artifactSha256='b'.repeat(64), s=>s.renderer.version='other', s=>s.environment.state='loading',
    s=>s.settled=false, s=>s.observations.label.source='package', s=>s.observations.label=null,
    s=>s.observations.label.facts.box.right=false, s=>s.observations.label.facts.box=null,
  ]) {
    const revision=structuredClone(wrapped);
    change(revision.snapshots[0]);
    cases.push([brief,original,revision]);
  }
  cases.push([brief,original,{...wrapped,snapshots:wrapped.snapshots.slice(1)}]);
  const reports=cases.map(args=>compareRepair(...args));
  for(const r of reports) {
    assert.equal(r.verdict,'incomplete');
    assert.equal(r.changes.find(c=>c.check==='overlap').after.value,null);
  }
  const changed=structuredClone(brief);
  changed.label.text='USD 0.00';
  assert.equal(compareRepair(changed,original,wrapped).verdict,'incomplete');
  assert.equal(compareRepair(brief,{...original,snapshots:[]},wrapped).verdict,'incomplete');
  parity('compare_repair',cases,reports);
});

test('independent final review rejects reused previews, changed bytes and regressions',()=>{
  const cases=[
    [brief,original,wrapped,final,final.artifactSha256],
    [brief,original,wrapped,wrapped,wrapped.artifactSha256],
    [brief,original,wrapped,final,'a'.repeat(64)],
    [brief,original,wrapped,regression,regression.artifactSha256],
    [brief,original,regression,final,final.artifactSha256],
  ];
  const reports=cases.map(args=>reviewDelivery(...args));
  assert.deepEqual(reports.map(r=>r.verdict),['manual-review','recapture-final','recapture-final','hold-final','hold-preview']);
  assert.equal(reports[2].final,null);
  parity('review_delivery',cases,reports);
});

test('edge contact, tiny overlaps and inconsistent same-byte results are distinct',()=>{
  const cases=[0,0.25].map(offset=>{
    const revision=structuredClone(wrapped);
    const {label,action}=revision.snapshots[0].observations;
    action.facts.box.top=label.facts.box.bottom-offset;
    return [brief,original,revision];
  });
  const conflicting=structuredClone(wrapped);
  conflicting.snapshots[0].observations.label.facts.matchesText=false;
  cases.push([brief,conflicting,wrapped]);
  const reports=cases.map(args=>compareRepair(...args));
  assert.deepEqual(reports.map(r=>r.verdict),['review-repair','reject','conflicting-evidence']);
  assert.equal(reports[1].changes.find(c=>c.check==='overlap').after.value,40);
  parity('compare_repair',cases,reports);
});

test('reject duplicate states, repeated captures and invalid locks in either runtime',()=>{
  const cases=[
    [{...brief,environments:[brief.environments[0],brief.environments[0]]},original,wrapped],
    [{...brief,label:{...brief.label,minFontPx:true}},original,wrapped],
    [brief,original,{...wrapped,snapshots:[wrapped.snapshots[0],wrapped.snapshots[0]]}],
    [brief,original,{...wrapped,artifactSha256:'main'}],
  ];
  for (const args of cases) assert.throws(()=>compareRepair(...args));
  const result=spawnSync(resolvePython(),['-X','utf8','-c',
    'import json,sys\nfrom inspection_comparison import compare_repair\nfor x in json.load(sys.stdin):\n try: compare_repair(*x)\n except ValueError: continue\n raise AssertionError()'],
    {input:JSON.stringify(cases),encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  assert.equal(comparisonPlans(brief,original.artifactSha256).length,3);
});

test('an impossible locked row requires revisiting layout, not shrinking the amount',()=>{
  const {label,action}=original.snapshots[0].observations;
  const locked=({facts:{box}})=>{
    const value=box.right-box.left;
    return {value,locked:true,domain:[value],unit:'px'};
  };
  const problem={version:1,artifactRevision:'original',observedRevision:'original',
    variables:{amount:locked(label),pay:locked(action)},
    requirements:[{id:'row',terms:{amount:1,pay:1},relation:'le',rhs:312}]};
  const result=reviewConstraints(problem);
  assert.equal(result.status,'infeasible');
  assert.deepEqual(result.conflict.locked,['amount','pay']);
  assert.equal(result.repair,null);
});
