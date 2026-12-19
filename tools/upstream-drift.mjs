import {readFile, realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const safePath=name=>typeof name==='string' && name.split('/').every(part=>/^[\w-][\w.-]*$/.test(part));
const validPin=pin=>safePath(pin?.path) && typeof pin.sha256==='string' && /^[a-f0-9]{64}$/.test(pin.sha256);

// Validate the entire inventory before reading artifacts or issuing a request.
function validate(manifest) {
  if(manifest?.schemaVersion!==1 || !Array.isArray(manifest.entries)) throw Error('Invalid upstream manifest');
  const ids=new Set();
  let count=0;
  for(const entry of manifest.entries) {
    const {id,localArtifacts=[],remotePins=[]}=entry??{};
    if(typeof id!=='string' || !id.trim() || ids.has(id) || !entry.license ||
        !Array.isArray(localArtifacts) || !Array.isArray(remotePins)) throw Error('Invalid upstream entry or duplicate id');
    ids.add(id);
    if(entry.vendored===false) {
      if(!['historical-reference','inspiration-only'].includes(entry.kind) || localArtifacts.length || remotePins.length ||
         entry.licenseFile || entry.provenanceFile) throw Error('Invalid reference '+id);
      continue;
    }
    if(!localArtifacts.length) throw Error('Missing local pins for '+id);
    count+=localArtifacts.length;
    const paths=new Set();
    for(const pin of localArtifacts) {
      if(!validPin(pin) || !pin.path.startsWith('knowledge/') || paths.has(pin.path)) throw Error('Invalid local pin for '+id);
      paths.add(pin.path);
    }
    for(const field of ['licenseFile','provenanceFile']) {
      if(field in entry && !paths.has(entry[field])) throw Error('Unpinned '+field+' for '+id);
    }
    if(entry.kind==='adapted-guidance' && (!entry.provenanceFile || !remotePins.length)) throw Error('Incomplete provenance for '+id);
    for(const pin of remotePins) {
      const repo=/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)$/.exec(entry.repository)?.[1];
      if(!safePath(repo) || !/^[a-f0-9]{40}$/.test(entry.commit) || !validPin(pin) ||
          pin.url!==['https://raw.githubusercontent.com',repo,entry.commit,pin.path].join('/')) {
        throw Error('Invalid remote pin for '+id);
      }
    }
  }
  if(!count) throw Error('Empty upstream inventory');
}

export async function verifyUpstreamManifest(manifest, {remote=false, fetch=globalThis.fetch}={}) {
  validate(manifest);
  const results=[];
  const knowledge=await realpath(path.join(root,'knowledge'));
  for(const entry of manifest.entries) {
    for(const pin of entry.localArtifacts??[]) {
      const result={entry:entry.id,kind:'local',path:pin.path,expectedSha256:pin.sha256};
      try {
        const file=await realpath(path.join(root,pin.path));
        const relative=path.relative(knowledge,file);
        if(relative.startsWith('..') || path.isAbsolute(relative)) throw Error('Artifact outside knowledge');
        result.actualSha256=hash(await readFile(file));
        result.status=result.actualSha256===pin.sha256?'match':'drift';
      } catch(error) {
        if(error.code!=='ENOENT') throw error;
        result.status='missing';
      }
      results.push(result);
    }
    const pins=entry.remotePins??[];
    if(!remote && pins.length) {
      results.push({entry:entry.id,kind:'remote',status:'not-checked',count:pins.length});
      continue;
    }
    for(const pin of pins) {
      const result={entry:entry.id,kind:'remote',path:pin.path,url:pin.url,expectedSha256:pin.sha256};
      try {
        const res=await fetch(pin.url,{redirect:'error',signal:AbortSignal.timeout(15000)});
        if(!res.ok) throw Error('HTTP '+res.status);
        result.actualSha256=hash(Buffer.from(await res.arrayBuffer()));
        result.status=result.actualSha256===pin.sha256?'match':'drift';
      } catch(error) {
        result.status='unavailable';
        result.detail=error.message;
      }
      results.push(result);
    }
  }
  return {
    schemaVersion:1,mode:remote?'local-and-remote':'local-only',
    drift:results.some(r=>['drift','missing'].includes(r.status)),
    unavailable:results.some(r=>r.status==='unavailable'),
    qualityClaim:false,results,
  };
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const remote=process.argv.includes('--remote');
  const manifestPath=process.argv.slice(2).find(a=>!a.startsWith('-'))??'knowledge/upstream-manifest.json';
  const manifest=JSON.parse(await readFile(path.join(root,manifestPath),'utf8'));
  const report=await verifyUpstreamManifest(manifest,{remote});
  console.log(JSON.stringify(report,null,2));
  process.exitCode=report.drift || report.unavailable?1:0;
}
