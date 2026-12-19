import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {inspectValue,verifyInspection} from './inspection.mjs';
import {resolvePython} from './tools/python.mjs';
test('rendered native page counts remain renderer-bound and distinct from content overflow',async()=>{
  const saved=JSON.parse(await readFile(new URL('./evaluation/native-rendered/results.json',import.meta.url),'utf8'));
  for(const [p,h] of Object.entries(saved.sourceHashes)) assert.equal(createHash('sha256').update(await readFile(new URL(p,import.meta.url))).digest('hex'),h,p);
  assert.equal(saved.rows.length,7);
  for(const row of saved.rows) {
    assert.deepEqual(verifyInspection(row.plan,row.snapshot),row.report);
    assert.equal(row.report.results[1].status,'unknown');
    assert.equal(verifyInspection(row.plan,{...row.snapshot,renderer:{name:'word-pdf',version:'other'}}).status,'unknown');
    const stale=structuredClone(row.snapshot);stale.artifactSha256='0'.repeat(64);
    assert.equal(verifyInspection(row.plan,stale).status,'unknown');
  }
  const facts={pageCount:3,renderedSha256:'a'.repeat(64)};
  assert.equal(inspectValue('native-rendered-page-count',facts,'2'),'fail');
  assert.equal(inspectValue('native-rendered-page-count',{...facts,pageCount:true},'2'),'unknown');
  assert.equal(inspectValue('native-rendered-page-count',facts,'0'),'unknown');
  const run=spawnSync(resolvePython(),['-c','import json,sys; from inspection import verify_inspection; print(json.dumps([verify_inspection(r["plan"],r["snapshot"]) for r in json.load(sys.stdin)]))'],{encoding:'utf8',input:JSON.stringify(saved.rows)});
  assert.equal(run.status,0,run.stderr);assert.deepEqual(JSON.parse(run.stdout),saved.rows.map(r=>r.report));
});

test('native collector abstains on mismatched documents and malformed render bytes',()=>{
  const code=`import hashlib,json
from docx_rendered_adapter import capture_rendered_docx
from inspection import verify_inspection
d=b'original synthetic document';r=dict(name='libreoffice-pdf',version='synthetic')
p=dict(schemaVersion=1,artifactSha256=hashlib.sha256(d).hexdigest(),environment=dict(medium='docx',width=816,height=1056,theme='light',state='saved'),renderer=r,checks=[dict(id='pages',kind='native-rendered-page-count',expected='2')])
for source in [d,b'changed']:
 s=capture_rendered_docx(source,b'not a PDF',p,r)
 assert verify_inspection(p,s)['status']=='unknown'
print('ok')`;
  const run=spawnSync(resolvePython(),['-c',code],{encoding:'utf8'});assert.equal(run.status,0,run.stderr);
});
