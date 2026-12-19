import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {win32} from 'node:path';

const absoluteReference=value=>win32.isAbsolute(value)||/^file:/i.test(value);
test('portable evidence rejects local paths across operating systems',()=>{
  for(const path of ['/opt/build','/srv/output','C:\\work','\\\\host\\share','file:///private/output'])
    assert.ok(absoluteReference(path),path);
  for(const path of ['dist/run','https://example.org/reference'])
    assert.ok(!absoluteReference(path),path);
});
test('tracked evaluation JSON contains no absolute filesystem references',()=>{
  const paths=execFileSync('git',['ls-files','-z','evaluation'],{encoding:'utf8'}).split('\0').filter(p=>p.endsWith('.json'));
  const visit=(value,path)=>{
    if(typeof value==='string') assert.ok(!absoluteReference(value),path+' contains an absolute filesystem path');
    else if(value&&typeof value==='object') for(const [k,v] of Object.entries(value)) visit(v,`${path}/${k}`);
  };
  for(const path of paths) visit(JSON.parse(readFileSync(path,'utf8')),path);
});
