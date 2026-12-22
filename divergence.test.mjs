import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {compareDirections} from './divergence.mjs';
import {resolvePython} from './tools/python.mjs';

const example = () => JSON.parse(readFileSync(new URL('./examples/station-directions.json',import.meta.url),'utf8'));
function parity(study, invalid=false) {
  const py = spawnSync(resolvePython(),['-X','utf8','-c',
    'import json,sys;from divergence import compare_directions;print(json.dumps(compare_directions(json.load(sys.stdin))))'],
    {encoding:'utf8',input:JSON.stringify(study)});
  if (invalid) {
    assert.throws(()=>compareDirections(study));
    assert.match(py.stderr,/ValueError:/);
    return;
  }
  assert.equal(py.status,0,py.stderr);
  const report=compareDirections(study);
  assert.deepEqual(report,JSON.parse(py.stdout));
  return report;
}

test('changing the palette leaves structure intact, reordering and emphasis change six of nine relations',()=>{
  const r=parity(example());
  assert.deepEqual(r.pairs.map(p=>p.distance),[0,2/3,2/3]);
  assert.equal(r.meanDistance,4/9);
  assert.equal(r.pairs[0].changedTokenRoles.length,3);
  assert.equal(r.pairs[1].union,9);
  assert.equal(r.pairs[1].added.length,3);
  assert.equal(r.pairs[1].removed.length,3);
  assert.deepEqual(r.memory.map(m=>m.nearest),[null,0,2/3]);
  assert.deepEqual(r.memory[2].neighbors,['timetable','restyle']);
  assert.ok(!r.qualityClaim && !r.releaseEligible && !r.automaticSelection);
});

test('presentation order, identifiers, thesis wording and symmetric edge direction cannot inflate distance',()=>{
  const study=example();
  study.entries[1].thesis='Find the next train.';
  for(const [i,{design}] of study.entries.entries()) {
    const [from,to]=i===1?['platform','departure']:['departure','platform'];
    design.relations.push({id:'link',kind:'groups-with',from,to});
    if(i===1) {
      for(const node of design.nodes.reverse()) node.id='other-'+node.id;
      for(const edge of design.relations.reverse()) {
        edge.id='other-'+edge.id;
        edge.from='other-'+edge.from;
        edge.to='other-'+edge.to;
      }
    }
  }
  assert.equal(parity(study).pairs[0].distance,0);
});

test('missing evidence cannot count as novelty or be dropped from the history',()=>{
  for(const missing of ['role','relations']) {
    const study=example();
    const d=study.entries[1].design;
    if(missing==='role') d.nodes.find(n=>n.role==='platform').kind='image';
    else d.relations=[];
    const r=parity(study);
    assert.equal(r.pairs[0].status,missing==='role'?'incomparable':'unknown');
    assert.equal(r.meanDistance,null);
    assert.equal(r.memory[2].nearest,null);
    assert.deepEqual(r.memory[2].neighbors,[]);
    assert.equal(r.pairs[1].distance,2/3);
  }
});

test('the prior register detects a return to an older design after refinement',()=>{
  const study=example();
  const next=structuredClone(study.entries[0]);
  next.design.id='revised';
  next.design.revision='2';
  study.entries.push(next);
  const r=parity(study);
  assert.equal(r.pairs.length,6);
  assert.equal(r.memory[3].nearest,0);
  assert.deepEqual(r.memory[3].neighbors,['timetable','restyle']);
  assert.equal(r.pairs.at(-1).distance,2/3);
  assert.deepEqual(r.pairs.at(-1).removed,r.pairs[1].added);
});

test('different briefs, duplicated identities, empty controls or missing theses are invalid',()=>{
  for(const mutate of [
    s=>s.entries[0].design.context.task='another task',
    s=>s.entries[1].design.id='timetable',
    s=>s.entries[0].design.nodes[1].role='service',
    s=>s.roles={},
    s=>s.entries[0].thesis=' ',
  ]) {
    const study=example();
    mutate(study);
    parity(study,true);
  }
});
