import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
test('reserved actual-host comparison preserves all scenarios, abstentions and source pins',async()=>{
  const r=JSON.parse(await readFile(new URL('./results.json',import.meta.url),'utf8'));
  for(const [p,h] of Object.entries(r.sourceHashes)) assert.equal(createHash('sha256').update(await readFile(new URL('../../'+p,import.meta.url))).digest('hex'),h,p);
  assert.equal(r.rows.length,30);assert.equal(new Set(r.rows.map(x=>x.id)).size,30);
  assert.equal(new Set(r.rows.flatMap(x=>x.brief.contexts)).size,5);
  for(const row of r.rows) {
    for(const k of ['baseline','filter','retrieval']) assert.ok(row[k].ids.length<=3);
    assert.equal(row.retrieval.violations,0);assert.equal(row.retrieval.unverifiedSelections,0);
    if(row.scenario==='unknown-interaction') assert.equal(row.retrieval.status,'unknown');
    if(['absent-fonts','unsupported-medium'].includes(row.scenario)) assert.equal(row.retrieval.status,'no-fit');
  }
  assert.equal(r.model,null);assert.equal(r.providerCost,0);assert.equal(r.qualityClaim,false);
  assert.match(r.host.revision,/^[a-f0-9]{40}$/);
});
