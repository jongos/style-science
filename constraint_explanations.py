"""Original bounded explanations over resolved tokens and finite-domain repairs."""
import math
import re
from tokens import import_tokens
from constraint_repair import review_constraints, _canonical


def _number(x):
    return type(x) in (int, float) and abs(x) <= 1e6 and math.isfinite(x)


def explain_token_constraints(document, rules):
    imported = import_tokens(document)
    if imported['status'] != 'supported':
        return dict(status='unknown', reason='unsupported-token-document', results=[], releaseEligible=False)
    if not isinstance(rules, list) or not 1 <= len(rules) <= 128 or any(not isinstance(r, dict) or not isinstance(r.get('id'), str) or not re.fullmatch(r'[A-Za-z][A-Za-z0-9_-]{0,127}', r['id']) for r in rules) or len({r['id'] for r in rules}) != len(rules):
        raise ValueError('Invalid constraint rules')
    tokens = {'.'.join(t['path']): t for t in imported['tokens']}
    results = []
    for rule in rules:
        names = rule.get('tokens')
        base = dict(constraint=rule['id'], kind=rule.get('kind'), status='unknown', tokens=[], edges=[])
        if not isinstance(names, list) or not 2 <= len(names) <= 32 or any(not isinstance(n, str) or n not in tokens for n in names):
            results.append(dict(base, reason='missing-token'))
            continue
        selected = [tokens[n] for n in names]
        status, measured = 'unknown', None
        values = [t['value'] if t['type'] == 'number' else t['value']['value'] if t['type'] == 'dimension' else None for t in selected]
        units = ['number' if t['type'] == 'number' else t['value']['unit'] if t['type'] == 'dimension' else None for t in selected]
        if rule.get('kind') == 'contrast' and set(rule) == {'id', 'kind', 'minimum', 'tokens'} and len(names) == 2 and _number(rule['minimum']) and 1 <= rule['minimum'] <= 21 and all(t['type'] == 'color' and t['value'].get('alpha', 1) == 1 for t in selected):
            def luminance(t):
                return sum((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) * weight for v, weight in zip(t['value']['components'], [.2126, .7152, .0722]))
            a, b = map(luminance, selected)
            measured = (max(a, b) + .05) / (min(a, b) + .05)
            status = 'pass' if measured >= rule['minimum'] else 'fail'
        if all(_number(v) for v in values) and len(set(units)) == 1:
            if rule.get('kind') == 'monotonic' and set(rule) == {'id', 'kind', 'tokens'}:
                broken = next((i for i in range(1, len(values)) if values[i] < values[i-1]), None)
                status = 'pass' if broken is None else 'fail'
                if broken is not None:
                    selected = selected[broken-1:broken+1]
                measured = [t['value'] if t['type'] == 'number' else t['value']['value'] for t in selected]
            if rule.get('kind') == 'cross-axis' and set(rule) == {'id', 'kind', 'tokens', 'coefficients', 'relation', 'rhs'} and isinstance(rule['coefficients'], list) and len(rule['coefficients']) == len(names) and all(_number(v) for v in rule['coefficients']) and _number(rule['rhs']) and rule['relation'] in ('le', 'ge', 'eq'):
                # Python 3.12 sum compensates for rounding. Match the JS left fold.
                measured = 0.0
                for value, coefficient in zip(values, rule['coefficients']):
                    measured += value * coefficient
                valid = measured <= rule['rhs'] if rule['relation'] == 'le' else measured >= rule['rhs'] if rule['relation'] == 'ge' else measured == rule['rhs']
                status = 'pass' if valid else 'fail'
        results.append(dict(base, status=status, reason='unsupported-rule-or-units' if status == 'unknown' else None, measured=measured, rule=rule,
                            tokens=[dict(id='.'.join(t['path']), type=t['type'], value=t['value'], dependencies=['.'.join(p) for p in t['dependencies']]) for t in selected],
                            edges=[dict(**{'from': '.'.join(t['path'])}, to=rule['id'], relation='input-to-constraint') for t in selected]))
    return dict(status='fail' if any(r['status'] == 'fail' for r in results) else 'pass' if all(r['status'] == 'pass' for r in results) else 'unknown', results=results, releaseEligible=False)


def explain_constraint_repair(problem):
    result = review_constraints(problem)
    if result['status'] == 'unknown':
        return dict(result, explanations=[], repairLinks=[])
    problem = _canonical(problem)
    explanations = [dict(constraint=r['id'], tokens=[dict(id=n, value=problem['variables'][n]['value'], coefficient=r['terms'][n]) for n in sorted(r['terms'])], relation=r['relation'], rhs=r['rhs']) for r in problem['requirements'] if r['id'] in result['failed']]
    links = [dict(constraint=e['constraint'], changedVariables=[c['variable'] for c in result['repair']['changes'] if any(t['id'] == c['variable'] and t['coefficient'] != 0 for t in e['tokens'])], status='satisfied-by-proposed-assignment', requiresRenderedVerification=True) for e in explanations] if result['repair'] else []
    return dict(result, explanations=explanations, repairLinks=links)
