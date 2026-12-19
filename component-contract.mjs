// Declarations available before generation; never substitutes for rendered state evidence.
const names=x=>Array.isArray(x)&&x.length<=256&&Array.from(x).every(v=>typeof v==='string'&&v.trim()===v&&/^[A-Za-z][A-Za-z0-9_.-]{0,127}$/.test(v))&&new Set(x).size===x.length;
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
export function validateComponentContract(contract) {
  if(!exact(contract,['schemaVersion','component','allowedTokens','requiredStates']) || contract.schemaVersion!==1 || !names([contract.component]) ||
      !names(contract.allowedTokens)||!contract.allowedTokens.length||!names(contract.requiredStates)||!contract.requiredStates.length) throw Error('Invalid component contract');
  return structuredClone(contract);
}
export function verifyComponent(contract, declaration) {
  contract=validateComponentContract(contract);
  if(!exact(declaration,['component','tokens','states'])||declaration.component!==contract.component||!names(declaration.tokens)||!names(declaration.states))
    return {status:'unknown',reason:'missing-or-invalid-declaration',renderedStates:'unknown',releaseEligible:false};
  const disallowedTokens=declaration.tokens.filter(t=>!contract.allowedTokens.includes(t)).sort();
  const missingStates=contract.requiredStates.filter(s=>!declaration.states.includes(s)).sort();
  return {status:disallowedTokens.length||missingStates.length?'fail':'pass',disallowedTokens,missingStates,
    evidenceClass:'declared-component-usage',renderedStates:'unknown',releaseEligible:false};
}
