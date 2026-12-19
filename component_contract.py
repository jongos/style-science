"""Pre-generation declarations, not verification of rendered interaction states."""
import copy
import re


def _names(value):
    return isinstance(value, list) and len(value) <= 256 and all(isinstance(v, str) and re.fullmatch(r'[A-Za-z][A-Za-z0-9_.-]{0,127}', v) for v in value) and len(set(value)) == len(value)


def validate_component_contract(contract):
    if not isinstance(contract, dict) or set(contract) != {'schemaVersion', 'component', 'allowedTokens', 'requiredStates'} or type(contract['schemaVersion']) is bool or contract['schemaVersion'] != 1 or not _names([contract['component']]) or not _names(contract['allowedTokens']) or not contract['allowedTokens'] or not _names(contract['requiredStates']) or not contract['requiredStates']:
        raise ValueError('Invalid component contract')
    return copy.deepcopy(contract)


def verify_component(contract, declaration):
    contract = validate_component_contract(contract)
    if not isinstance(declaration, dict) or set(declaration) != {'component', 'tokens', 'states'} or declaration['component'] != contract['component'] or not _names(declaration['tokens']) or not _names(declaration['states']):
        return dict(status='unknown', reason='missing-or-invalid-declaration', renderedStates='unknown', releaseEligible=False)
    disallowed = sorted(t for t in declaration['tokens'] if t not in contract['allowedTokens'])
    missing = sorted(s for s in contract['requiredStates'] if s not in declaration['states'])
    return dict(status='fail' if disallowed or missing else 'pass', disallowedTokens=disallowed, missingStates=missing,
                evidenceClass='declared-component-usage', renderedStates='unknown', releaseEligible=False)
