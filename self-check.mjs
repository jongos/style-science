// Declared token/CSS checks without rendered observations or vision. Apache-2.0.
import {contrast} from './engine.mjs';
import {importTokens} from './tokens.mjs';

const object=x=>x && typeof x==='object' && !Array.isArray(x);
const scalar=x=>typeof x==='string' && x.length>0 && !/[\uD800-\uDFFF]/u.test(x);
const hex6=x=>typeof x==='string' && /^#[\da-f]{6}$/i.test(x);

const defaultPolicy={
  spacingGridPx:4,
  minDistinctFontSizes:3,
  contrastBody:4.5,
  contrastLarge:3,
  largeTextPx:24,
};

const positive=v=>Number.isFinite(v) && v>0;
const validRatio=v=>Number.isFinite(v) && v>=1 && v<=21;
const offGrid=(value,grid)=>Math.abs(value%grid)>0.001 && grid-Math.abs(value%grid)>0.001;

function validate(input) {
  const policy='policy' in input?input.policy:{};
  if(!object(policy)) throw Error('Invalid policy');
  for(const [key,value] of Object.entries(policy)) {
    if(!Object.hasOwn(defaultPolicy,key) || !positive(value) ||
      (key.startsWith('contrast') && !validRatio(value)) ||
      (key==='minDistinctFontSizes' && !Number.isSafeInteger(value))) throw Error('Invalid policy '+key);
  }
  if('contrastPairs' in input && !Array.isArray(input.contrastPairs)) throw Error('Invalid contrastPairs');
  for(const pair of input.contrastPairs??[]) {
    if(!object(pair) || ('minRatio' in pair && !validRatio(pair.minRatio)) ||
      ('largeText' in pair && typeof pair.largeText!=='boolean') ||
      ('fontSizePx' in pair && !positive(pair.fontSizePx))) throw Error('Invalid contrast pair');
  }
  return {...defaultPolicy,...policy};
}

// A small source scanner. Only flat, literal declarations are measurable.
function source(css) {
  if(typeof css!=='string') return '';
  return css.replace(/\/\*[\s\S]*?(?:\*\/|$)|"(?:\\.|[^"\\])*(?:"|$)|'(?:\\.|[^'\\])*(?:'|$)/g,' ');
}

export function collectFontSizesPx(css, rootPx=16) {
  const out=new Set();
  const sizes=/(?:^|[;{])\s*font-size\s*:\s*(\d*\.?\d+)(px|rem)\s*(?:!important\s*)?(?=[;}]|$)/gi;
  for(const m of source(css).matchAll(sizes)) {
    const px=Number(m[1])*(m[2].toLowerCase()==='rem'?rootPx:1);
    if(positive(px)) out.add(px);
  }
  return [...out].sort((a,b)=>a-b);
}

export function collectSpacingPx(css) {
  const out=[];
  const props=/(?:^|[;{])\s*(?:(?:margin|padding)(?:-(?:top|bottom|left|right|inline|block))?|(?:row-|column-)?gap)\s*:\s*([^;}{]+)/gi;
  for(const m of source(css).matchAll(props)) {
    for(const part of m[1].replace(/!important\s*$/i,'').split(/\s+/)) {
      const px=/^(-?\d*\.?\d+)px$/i.exec(part);
      if(px && Number.isFinite(Number(px[1]))) out.push(Number(px[1]));
    }
  }
  return out;
}

function statusFrom(results) {
  if(results.some(r=>r.status==='fail')) return 'fail';
  if(results.some(r=>r.status==='unknown')) return 'unknown';
  if(results.length) return 'pass';
  return 'unknown';
}

export function runDesignSelfCheck(input={}) {
  if(!object(input)) throw Error('Input must be an object');
  const policy=validate(input);
  const grid=policy.spacingGridPx;
  const results=[];
  const candidates=[];

  if(input.tokens!==undefined) {
    const report=importTokens(input.tokens);
    results.push({
      id:'tokens-import',
      kind:'declared',
      status:report.status==='supported'?'pass':report.status==='invalid'?'fail':'unknown',
      detail:report.status,
      diagnostics:report.diagnostics.length,
    });
    const dimensions=report.tokens.filter(t=>t.type==='dimension');
    const pxVals=dimensions.map(t=>t.type==='dimension' && object(t.value) && t.value.unit==='px'?t.value.value:null).filter(Number.isFinite);
    const remVals=dimensions.map(t=>t.type==='dimension' && object(t.value) && t.value.unit==='rem'?t.value.value:null).filter(Number.isFinite);
    const off=pxVals.filter(v=>offGrid(v,grid));
    if(pxVals.length) {
      candidates.push({
        id:'token-spacing-grid',
        kind:'candidate',
        status:off.length?'fail':'pass',
        measured:{onGrid:pxVals.length-off.length,offGrid:off.length,gridPx:grid,examples:off.slice(0,5)},
        scope:'Declared px dimensions only; not a complete spacing audit',
      });
    } else if(remVals.length) {
      candidates.push({
        id:'token-spacing-grid',
        kind:'candidate',
        status:'unknown',
        detail:'Only rem dimensions present; no px grid test',
      });
    }
  }

  const pairs=Array.isArray(input.contrastPairs)?input.contrastPairs:[];
  if(!pairs.length) {
    results.push({id:'contrast-pairs',kind:'declared',status:'unknown',detail:'No contrastPairs supplied'});
  } else {
    for (let i=0;i<pairs.length;i++) {
      const pair=pairs[i];
      const id=scalar(pair?.id)?pair.id:`pair-${i+1}`;
      if(!hex6(pair?.foreground) || !hex6(pair?.background)) {
        results.push({id,kind:'declared',check:'contrast',status:'unknown',detail:'Opaque #rrggbb required'});
        continue;
      }
      const ratio=contrast(pair.foreground,pair.background);
      const large=pair.largeText===true || (Number.isFinite(pair.fontSizePx) && pair.fontSizePx>=policy.largeTextPx);
      const min=Number.isFinite(pair.minRatio)?pair.minRatio:large?policy.contrastLarge:policy.contrastBody;
      results.push({
        id,
        kind:'declared',
        check:'contrast',
        status:ratio>=min?'pass':'fail',
        ratio:Math.round(ratio*100)/100,
        required:min,
        foreground:pair.foreground.toLowerCase(),
        background:pair.background.toLowerCase(),
      });
    }
  }

  if(typeof input.css==='string' && input.css.trim()) {
    const css=source(input.css);
    const focus=/:focus(?:-visible)?(?![\w-])[^{}]*\{/i.test(css);
    const reduced=/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{/i.test(css);
    candidates.push(
      {id:'css-focus',kind:'candidate',status:'unknown',measured:{selectorFound:focus},scope:'Inspect keyboard focus in a renderer'},
      {id:'css-reduced-motion',kind:'candidate',status:'unknown',measured:{queryFound:reduced},scope:'Inspect motion with the preference enabled'},
    );
    const sizes=collectFontSizesPx(css);
    if(sizes.length) {
      const minSteps=policy.minDistinctFontSizes;
      candidates.push({
        id:'css-type-scale',
        kind:'candidate',
        status:sizes.length>=minSteps?'pass':'fail',
        measured:{distinctSizes:sizes.length,sizes},
        scope:'font-size declarations in supplied CSS only',
      });
    } else {
      candidates.push({id:'css-type-scale',kind:'candidate',status:'unknown',detail:'No font-size values found'});
    }
    const spacing=collectSpacingPx(css);
    const off=spacing.filter(v=>offGrid(v,grid));
    if(spacing.length) {
      candidates.push({
        id:'css-spacing-grid',
        kind:'candidate',
        status:off.length?'fail':'pass',
        measured:{values:spacing.length,offGrid:off.length,gridPx:grid,examples:off.slice(0,5)},
        scope:'margin/padding/gap px values in supplied CSS only',
      });
    }
    const varColors=/var\(\s*--[^)]+\)/i.test(css);
    const blocks=css.matchAll(/(?:^|[{}])([^{}]*)\{([^{}]*)(?=\})/g);
    const hexOutsideRoot=Array.from(blocks).some(([,selector,body])=>
      selector.trim().toLowerCase()!==':root' && /#[\da-f]{3,8}\b/i.test(body));
    candidates.push({
      id:'css-token-indirection',
      kind:'candidate',
      status:varColors && !hexOutsideRoot?'pass':'unknown',
      measured:{usesCustomProperties:varColors,hexOutsideRoot},
      scope:'Heuristic only; inline styles and preprocessors may bypass this',
    });
  } else if(input.css!==undefined) {
    results.push({id:'css-source',kind:'declared',status:'unknown',detail:'Empty or non-string css'});
  }

  const declared=results.filter(r=>r.kind==='declared');
  return {
    schemaVersion:1,
    status:statusFrom(declared),
    results,
    candidates,
    qualityClaim:false,
    scope:'Status covers token import and declared contrast only. CSS hints require review.',
  };
}