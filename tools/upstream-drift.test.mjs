import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {verifyUpstreamManifest} from './upstream-drift.mjs';

const read=async file=>JSON.parse(await readFile(new URL('../'+file,import.meta.url),'utf8'));
const manifest=await read('knowledge/upstream-manifest.json');
const fixture=()=>structuredClone(manifest.entries.find(e=>e.id==='pbakaus-bolder'));
const verify=(entry,options)=>verifyUpstreamManifest({schemaVersion:1,entries:[entry]},options);

test('local artifacts match and remote pins agree with frozen source inventories offline', async()=>{
  let calls=0;
  const report=await verifyUpstreamManifest(manifest,{fetch:()=>calls++});
  assert.equal(calls,0);
  assert.equal(report.drift,false);
  assert.equal(report.results.filter(r=>r.status==='match').length,12);
  assert.equal(report.results.filter(r=>r.status==='not-checked').length,3);
  for(const entry of manifest.entries.filter(e=>e.provenanceFile)) {
    const sidecar=await read(entry.provenanceFile);
    assert.equal(sidecar.commit,entry.commit);
    assert.equal(sidecar.repository??sidecar.reviewedRepository??sidecar.source,entry.repository);
    for(const pin of entry.remotePins) {
      const digest=sidecar.sourceSha256Lf?.[pin.path]??sidecar.source_inventory?.find(x=>x.path===pin.path)?.sha256;
      assert.equal(pin.sha256,digest);
    }
  }
});

test('invalid or empty inventory fails before fetching',async()=>{
  let calls=0;
  for(const change of [
    e=>e.localArtifacts=[],
    e=>e.localArtifacts.pop(),
    e=>e.localArtifacts[0].path='knowledge/../package.json',
    e=>e.localArtifacts[0].sha256='bad',
    e=>e.remotePins[0].url='https://example.org/file',
    e=>e.commit='main',
    e=>e.remotePins=[],
  ]) {
    const entry=fixture();
    change(entry);
    await assert.rejects(verify(entry,{remote:true,fetch:()=>calls++}));
  }
  for(const entries of [[],[{}],[fixture(),fixture()],[manifest.entries.at(-1)]]) {
    await assert.rejects(verifyUpstreamManifest({schemaVersion:1,entries}));
  }
  assert.equal(calls,0);
});

test('missing files and changed licenses require review',async()=>{
  const entry=fixture();
  entry.localArtifacts[0].path=entry.provenanceFile='knowledge/no-such-file.json';
  entry.localArtifacts[1].sha256='0'.repeat(64);
  const report=await verify(entry);
  assert.equal(report.drift,true);
  assert.deepEqual(report.results.map(r=>r.status),['missing','drift','not-checked']);
});

test('compare raw bytes and distinguish unavailable pins from changed content',async()=>{
  const entry=fixture();
  const bytes=Buffer.from([0xff,0x0d,0x0a]);
  entry.remotePins[0].sha256=createHash('sha256').update(bytes).digest('hex');
  for(const [response,status] of [[new Response(bytes),'match'],[new Response('other'),'drift'],
      [new Response(null,{status:404}),'unavailable'],[null,'unavailable']]) {
    const report=await verify(entry,{remote:true,fetch:async(url,opts)=>{
      assert.equal(opts.redirect,'error');
      assert.ok(opts.signal);
      if(!response) throw Error('timeout');
      return response;
    }});
    assert.equal(report.results.at(-1).status,status);
    assert.equal(report.drift,status==='drift');
    assert.equal(report.unavailable,status==='unavailable');
  }
});
