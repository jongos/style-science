"""Experimental matched comparison of a text label and a neighboring action."""
import re

from inspection import inspection_fingerprint, verify_inspection

ROLES = ('label', 'action')


def _text(x):
    return isinstance(x, str) and x.strip() and not re.search(r'[\ud800-\udfff]', x)


def _digest(x):
    return isinstance(x, str) and re.fullmatch('[a-f0-9]{64}', x)


def _status(rows):
    states = {r['status'] for r in rows}
    return 'fail' if 'fail' in states else 'unknown' if 'unknown' in states else 'pass'


def _number(x):
    return type(x) in (int, float) and abs(x) <= 1.7976931348623157e308


def _integer(x):
    return _number(x) and abs(x) <= 2**53 - 1 and x % 1 == 0


def _target(x):
    return (isinstance(x, dict) and set(x) == {'selector', 'text', 'minFontPx'}
            and _text(x['selector']) and _text(x['text'])
            and _integer(x['minFontPx']) and x['minFontPx'] > 0)


def comparison_plans(brief, artifact_sha256):
    if (not isinstance(brief, dict) or set(brief) != {'label', 'action', 'renderer', 'environments'}
            or not _digest(artifact_sha256) or not all(_target(brief[k]) for k in ROLES)
            or brief['label']['selector'] == brief['action']['selector']
            or not isinstance(brief['environments'], list) or not 1 <= len(brief['environments']) <= 32):
        raise ValueError('Invalid comparison brief')
    plans, seen = [], set()
    for env in brief['environments']:
        checks = []
        for key in ROLES:
            target = brief[key]
            checks.extend([
                dict(id=key, kind='text-clip', selector=target['selector'], expected=target['text']),
                dict(id=key+'-hit', kind='center-hit-target', selector=target['selector']),
            ])
        checks.append(dict(id='enabled', kind='control-state', selector=brief['action']['selector'], expected='enabled'))
        plan = dict(schemaVersion=1, artifactSha256=artifact_sha256, renderer=brief['renderer'],
                    environment=env, checks=checks)
        stamp = inspection_fingerprint(plan)
        if env['medium'] != 'html' or stamp in seen:
            raise ValueError('Expected distinct HTML conditions')
        seen.add(stamp)
        plans.append(plan)
    return plans


def _box(rect):
    return (isinstance(rect, dict) and set(rect) == {'left', 'top', 'right', 'bottom'}
            and all(_number(x) and abs(x) <= 1e7 for x in rect.values())
            and rect['right'] > rect['left'] and rect['bottom'] > rect['top'])


def _check(condition):
    return 'unknown' if condition is None else 'pass' if condition else 'fail'


def _measure(plan, snapshot, brief):
    if snapshot and (not isinstance(snapshot.get('observations'), dict)
                     or any(not isinstance(v, dict) for v in snapshot['observations'].values())):
        snapshot = None
    report = verify_inspection(plan, snapshot)
    rows = [dict(id=r['id'], status=r['status']) for r in report['results']]
    boxes = []
    for key in ROLES:
        rule = brief[key]
        known = next(r for r in rows if r['id'] == key)['status'] != 'unknown'
        facts = snapshot['observations'][key]['facts'] if known else {}
        if key == 'label':
            overflow = facts.get('overflowPx')
            if not _integer(overflow) or overflow < 0:
                overflow = None
            rows.append(dict(id='horizontal-overflow', value=overflow, maximum=0, unit='css-px',
                             status=_check(None if overflow is None else overflow == 0)))
        matches = facts.get('matchesText')
        rows.append(dict(id=key+'-text', status=_check(matches if type(matches) is bool else None)))
        size = facts.get('fontPx')
        if not _number(size) or size <= 0:
            size = None
        rows.append(dict(id=key+'-size', value=size, minimum=rule['minFontPx'], unit='css-px',
                         status=_check(None if size is None else size >= rule['minFontPx'])))
        rect = facts.get('box')
        env = plan['environment']
        inside = None
        if _box(rect):
            inside = (rect['left'] >= 0 and rect['top'] >= 0 and rect['right'] <= env['width']
                      and rect['bottom'] <= env['height'])
            boxes.append(rect)
        rows.append(dict(id=key+'-in-view', status=_check(inside)))
    area = None
    if len(boxes) == 2:
        a, b = boxes
        width = max(0, min(a['right'], b['right']) - max(a['left'], b['left']))
        height = max(0, min(a['bottom'], b['bottom']) - max(a['top'], b['top']))
        area = width * height
    rows.append(dict(id='overlap', value=area, maximum=0, unit='css-px²',
                     status=_check(None if area is None else area == 0)))
    return dict(planHash=report['planHash'], status=_status(rows), rows=rows)


def _inspect(brief, run):
    if (not isinstance(run, dict) or set(run) != {'artifactSha256', 'snapshots'}
            or not isinstance(run['snapshots'], list)):
        raise ValueError('Invalid comparison run')
    plans = comparison_plans(brief, run['artifactSha256'])
    if len(run['snapshots']) > len(plans):
        raise ValueError('Excess captures')
    by_hash = {}
    for snapshot in run['snapshots']:
        if not isinstance(snapshot, dict) or not _digest(snapshot.get('planHash')) or snapshot['planHash'] in by_hash:
            raise ValueError('Invalid or duplicate capture')
        by_hash[snapshot['planHash']] = snapshot
    states = [_measure(p, by_hash.get(inspection_fingerprint(p)), brief) for p in plans]
    return dict(artifactSha256=run['artifactSha256'], status=_status(states), states=states)


def compare_repair(brief, baseline, revision):
    before, after = _inspect(brief, baseline), _inspect(brief, revision)
    changes = []
    for env, left, right in zip(brief['environments'], before['states'], after['states']):
        for a, b in zip(left['rows'], right['rows']):
            if 'unknown' in (a['status'], b['status']):
                outcome = 'unverified'
            elif a['status'] == b['status']:
                outcome = 'preserved' if a['status'] == 'pass' else 'unresolved'
            else:
                outcome = 'fixed' if b['status'] == 'pass' else 'regressed'
            changes.append(dict(environment=env, check=a['id'], outcome=outcome, before=a, after=b))
    if after['status'] == 'fail':
        verdict = 'reject'
    elif any(x['outcome'] == 'unverified' for x in changes):
        verdict = 'incomplete'
    elif before['status'] == 'pass':
        verdict = 'keep-original'
    elif before['artifactSha256'] == after['artifactSha256']:
        verdict = 'conflicting-evidence'
    else:
        verdict = 'review-repair'
    evidence = [dict(environment=env, beforePlan=a['planHash'], afterPlan=b['planHash'])
                for env, a, b in zip(brief['environments'], before['states'], after['states'])]
    return dict(schemaVersion=1, verdict=verdict, baseline=before['artifactSha256'], revision=after['artifactSha256'], evidence=evidence,
                rollback=before['artifactSha256'], changes=changes, automaticAction=False,
                releaseEligible=False, qualityClaim=False)


def review_delivery(brief, baseline, preview, final, delivered_sha256):
    """The host computes delivered_sha256 independently from the intended output."""
    trial = compare_repair(brief, baseline, preview)
    checked = compare_repair(brief, baseline, final)
    captures = [s.get('captureId') for run in (baseline, preview, final) for s in run['snapshots']]
    stale = (not _digest(delivered_sha256) or delivered_sha256 != final['artifactSha256']
             or not all(_text(x) for x in captures) or len(set(captures)) != len(captures))
    if stale:
        verdict = 'recapture-final'
    elif trial['verdict'] != 'review-repair':
        verdict = 'hold-preview'
    elif checked['verdict'] != 'review-repair':
        verdict = 'hold-final'
    else:
        verdict = 'manual-review'
    return dict(verdict=verdict, trial=trial, final=None if stale else checked, automaticAction=False,
                releaseEligible=False, qualityClaim=False)
