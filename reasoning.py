"""Experimental dependency revision checks, not overall design eligibility."""
import copy
import json
import re
from pathlib import Path
from decision import review_candidate
from gdc import verify


def verify_dependency_bindings(current, observed):
    def text(value):
        return isinstance(value, str) and bool(value.strip(_SPACE)) and not any(0xD800 <= ord(c) <= 0xDFFF for c in value)
    def revisions(value):
        return isinstance(value, dict) and all(text(k) and text(v) for k, v in value.items())
    base = dict(scope='dependency-revisions-only', qualityClaim=False)
    if not revisions(current) or not current or not revisions(observed):
        return dict(base, status='unknown', reason='missing-or-invalid-dependency-bindings', checks=[])
    checks = [dict(id=key, currentRevision=value, observedRevision=observed.get(key),
                   status='pass' if observed.get(key) == value else 'unknown') for key, value in current.items()]
    return dict(base, status='pass' if all(x['status'] == 'pass' for x in checks) else 'unknown', checks=checks)


def review_with_dependencies(plan, snapshots, contract, observations, current, observed):
    dependencies = verify_dependency_bindings(current, observed)
    review = review_candidate(plan, snapshots, contract, observations)
    result = dict(review, dependencies=dependencies, releaseEligible=False,
                  evidenceScope='exploratory', experimental=True)
    if dependencies['status'] != 'pass':
        return dict(result, status='blocked', choice=None, reason='dependency-evidence-unknown')
    return result


_BASES = json.loads((Path(__file__).parent / 'knowledge/reasoning-bases.json').read_text(encoding='utf-8'))
_SPACE = '\t\n\v\f\r \xa0\u1680\u2028\u2029\u202f\u205f\u3000\ufeff' + ''.join(map(chr, range(0x2000, 0x200b)))


def _prose(value):
    return (isinstance(value, str) and 0 < len(value) <= 4000 and bool(value.strip(_SPACE))
            and not re.search(r'[\ud800-\udfff]', value))


def review_design_decision(plan, snapshots, current, decision):
    """Return declared rationale alongside current measurements, never automatic approval."""
    fields = {'schemaVersion', 'planHash', 'decision', 'intent', 'alternatives', 'reasons',
              'uncertainty', 'reconsiderWhen', 'observedDependencies'}
    if (not isinstance(decision, dict) or set(decision) != fields
            or type(decision['schemaVersion']) is bool or decision['schemaVersion'] != 1
            or not isinstance(decision['planHash'], str) or not re.fullmatch('[0-9a-f]{64}', decision['planHash'])
            or not all(_prose(decision[k]) for k in ('decision', 'intent', 'uncertainty', 'reconsiderWhen'))
            or not all(isinstance(decision[k], list) and 1 <= len(decision[k]) <= 16 for k in ('alternatives', 'reasons'))
            or not all(map(_prose, decision['alternatives']))):
        raise ValueError('Invalid design decision')
    options = [decision['decision'], *decision['alternatives']]
    if len({s.strip(_SPACE) for s in options}) != len(options):
        raise ValueError('Invalid design decision')

    report = verify(plan, snapshots)
    dependencies = verify_dependency_bindings(current, decision['observedDependencies'])
    bound = (decision['planHash'] == report['planHash'] and dependencies['status'] == 'pass'
             and len(current) == len(decision['observedDependencies']))
    reviews = []
    for reason in decision['reasons']:
        if (not isinstance(reason, dict) or set(reason) != {'basis', 'claim', 'scope', 'source', 'requirement'}
                or not all(map(_prose, reason.values())) or reason['basis'] not in _BASES):
            raise ValueError('Invalid decision reason')
        rule = next((r for r in plan['requirements'] if r['id'] == reason['requirement']), None)
        if not rule or (reason['basis'] == 'mathematical-constraint'
                        and rule['check'] not in ('text-contrast', 'viewport-overflow')):
            raise ValueError('Invalid linked requirement')
        evidence = [r for r in report['results'] if r['requirement'] == rule['id']] if bound else []
        reviews.append({**reason, **_BASES[reason['basis']], 'evidence': evidence})
    return dict(schemaVersion=1, decision=copy.deepcopy(decision), currentPlanHash=report['planHash'],
                dependencies=dependencies, bindingsMatch=bound, reviews=reviews,
                feasibility=report['status'] if bound else 'unknown', checks=report['results'] if bound else [],
                automaticAction=False, releaseEligible=False, qualityClaim=False)
