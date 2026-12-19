import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {runDesignSelfCheck, collectFontSizesPx, collectSpacingPx} from './self-check.mjs';
import {resolvePython} from './tools/python.mjs';

const python=resolvePython();
const runPython=input=>spawnSync(python,['self-check.py'],{input:JSON.stringify(input),encoding:'utf8'});
const candidate=(report,id)=>report.candidates.find(r=>r.id===id);
const pair={foreground:'#777777',background:'#ffffff'};
const dimension=(value,unit='px')=>({$type:'dimension',$value:{value,unit}});

function compare(input) {
  const report=runDesignSelfCheck(input);
  const py=runPython(input);
  assert.equal(py.status,0,py.stderr);
  assert.deepEqual(JSON.parse(py.stdout),report);
  assert.equal(report.qualityClaim,false);
  return report;
}

test('the example passes contrast but makes no rendered claims',async()=>{
  const input=JSON.parse(await readFile(new URL('./examples/self-check-input.json',import.meta.url),'utf8'));
  const report=compare(input);
  assert.equal(report.status,'pass');
  assert.deepEqual(report.results.map(r=>r.ratio),[17.4,5.33]);
  assert.equal(candidate(report,'css-focus').measured.selectorFound,true);
  assert.equal(candidate(report,'css-reduced-motion').measured.queryFound,true);
  assert.equal(candidate(report,'css-type-scale').status,'pass');
});

test('compare unrounded contrast and require explicit evidence',()=>{
  assert.equal(compare({}).status,'unknown');
  assert.equal(compare({contrastPairs:[{...pair,foreground:'#fff'}]}).status,'unknown');
  const report=compare({contrastPairs:[pair,{...pair,fontSizePx:24},{...pair,minRatio:4.48},{}]});
  assert.equal(report.status,'fail');
  assert.deepEqual(report.results.map(r=>r.status),['fail','pass','fail','unknown']);
  assert.equal(report.results[2].ratio,4.48);
  assert.equal(compare({contrastPairs:[{...pair,largeText:true}],css:null}).status,'unknown');
});

test('CSS alone cannot certify focus or motion or fail absent declarations',()=>{
  for(const [css,found] of [
    ['button:focus-visible{outline:none}@media(prefers-reduced-motion:reduce){}',true],
    ['/* a:focus{outline:solid} */ b{content:"@media(prefers-reduced-motion: reduce){}"}',false],
    ['body{margin:0}',false],
  ]) {
    const report=compare({css});
    assert.equal(report.status,'unknown');
    assert.equal(candidate(report,'css-focus').status,'unknown');
    assert.equal(candidate(report,'css-focus').measured.selectorFound,found);
    assert.equal(candidate(report,'css-reduced-motion').status,'unknown');
    assert.equal(candidate(report,'css-reduced-motion').measured.queryFound,found);
  }
});

test('literal declarations ignore comments, malformed units, custom names and selector IDs',()=>{
  const css='/*p{padding:1px}*/:root{--font-size:12px;--ink:#123}#aaa{color:var(--ink);font-size:1rem;padding:8px 12px;margin-top:-4px}b{font-size:18px;font-size: ;font-size:.px;gap:1.2.3px}';
  assert.deepEqual(collectFontSizesPx(css),[16,18]);
  assert.deepEqual(collectSpacingPx(css),[8,12,-4]);
  assert.equal(candidate(compare({css}),'css-token-indirection').status,'pass');
  const mixed=compare({css:css+'p{color:#111;padding:5px}'});
  assert.equal(candidate(mixed,'css-token-indirection').status,'unknown');
  assert.equal(candidate(mixed,'css-spacing-grid').status,'fail');
});

test('token import contributes to status but grid preferences remain advisory',()=>{
  const contrastPairs=[{...pair,largeText:true}];
  const report=compare({tokens:{space:dimension(5)},contrastPairs});
  assert.equal(report.status,'pass');
  assert.equal(candidate(report,'token-spacing-grid').status,'fail');
  assert.equal(candidate(compare({tokens:{space:dimension(1,'rem')}}),'token-spacing-grid').status,'unknown');
  assert.equal(compare({tokens:{broken:{$value:'{missing}'}},contrastPairs}).status,'fail');
});

test('both runtimes reject invalid grids, thresholds and pair shapes',()=>{
  for(const input of [null,{policy:[]},{policy:{spacingGridPx:0},css:'a{padding:5px}'},
      {policy:{contrastLarge:true}},{policy:{minDistinctFontSizes:1.5}},{policy:{largeTextPx:-3}},
      {contrastPairs:{}},{contrastPairs:[null]},{contrastPairs:[{...pair,minRatio:0}]},
      {contrastPairs:[{...pair,fontSizePx:true}]},{contrastPairs:[{...pair,largeText:'yes'}]}]) {
    assert.throws(()=>runDesignSelfCheck(input),/Invalid|must be an object/);
    const py=runPython(input);
    assert.equal(py.status,1);
    assert.match(py.stderr,/Invalid|must be an object/);
  }
});
