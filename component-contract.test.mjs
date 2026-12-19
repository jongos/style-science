import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validateComponentContract,verifyComponent} from './component-contract.mjs';
import {resolvePython} from './tools/python.mjs';

const contract=JSON.parse(readFileSync(new URL('./examples/component-contract.json',import.meta.url)));
test('host-readable component contract checks declarations, not rendered behavior',()=>{
  assert.deepEqual(validateComponentContract(contract),contract);
  const good={component:contract.component,tokens:contract.allowedTokens,states:contract.requiredStates};
  assert.equal(verifyComponent(contract,{...good,tokens:new Array(1)}).status,'unknown');
  assert.throws(()=>validateComponentContract({...contract,allowedTokens:new Array(1)}));
  const cases=[good,{...good,tokens:['color.rogue'],states:['default']},null,{...good,states:['default','default']},{...good,component:'Other'},{...good,tokens:['color.action\n']}];
  const reports=cases.map(d=>verifyComponent(contract,d));
  assert.equal(reports[0].status,'pass');assert.equal(reports[0].renderedStates,'unknown');assert.equal(reports[0].releaseEligible,false);
  assert.deepEqual(reports[1].disallowedTokens,['color.rogue']);assert.equal(reports[1].missingStates.length,5);
  assert.ok(reports.slice(2).every(r=>r.status==='unknown'));
  assert.throws(()=>validateComponentContract({...contract,requiredStates:[]}));
  const run=spawnSync(resolvePython(),['-c','import json,sys; from component_contract import verify_component; c,ds=json.load(sys.stdin); print(json.dumps([verify_component(c,d) for d in ds]))'],{input:JSON.stringify([contract,cases]),encoding:'utf8'});
  assert.equal(run.status,0,run.stderr);assert.deepEqual(JSON.parse(run.stdout),reports);
});
