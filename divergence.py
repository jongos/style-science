"""Experimental declared structural distance, interoperable with divergence.mjs."""
import json
from language import design_fingerprint, JS_WHITESPACE


def _text(value):
    if not isinstance(value, str) or not value.strip(JS_WHITESPACE):
        return False
    try:
        return len(value.encode('utf-16-le')) <= 8000
    except UnicodeEncodeError:
        return False


def _describe(entry, roles):
    design, thesis = entry['design'], entry['thesis']
    stamp = design_fingerprint(design)
    if not _text(thesis):
        raise ValueError('Declare a product thesis')
    names = {n['id']: n['role'] for n in design['nodes']}
    if len(set(names.values())) != len(names):
        raise ValueError('Ambiguous role mapping')
    nodes = {n['role']: n for n in design['nodes']}
    missing = sorted(role for role, kind in roles.items() if nodes.get(role, {}).get('kind') != kind)
    edges = set()
    for edge in design['relations']:
        pair = [names[edge['from']], names[edge['to']]]
        if edge['kind'] == 'groups-with':
            pair.sort()
        edges.add(json.dumps([edge['kind'], *pair], ensure_ascii=False, separators=(',', ':')))
    return dict(id=design['id'], revision=design['revision'], thesis=thesis, designHash=stamp,
                missing=missing, relations=edges, tokens={k: set(n['tokenRefs']) for k, n in nodes.items()})


def _compare(a, b):
    ids = {'from': a['id'], 'to': b['id']}
    if a['missing'] or b['missing']:
        return dict(ids, status='incomparable', reason='required-role-missing-or-changed')
    left, right = a['relations'], b['relations']
    if not left or not right:
        return dict(ids, status='unknown', reason='missing-relations')
    union = len(left | right)
    changed = sorted(k for k in a['tokens'].keys() & b['tokens'].keys() if a['tokens'][k] != b['tokens'][k])
    return dict(ids, status='compared', distance=len(left ^ right) / union, union=union,
                added=[json.loads(e) for e in sorted(right - left)],
                removed=[json.loads(e) for e in sorted(left - right)], changedTokenRoles=changed)


def compare_directions(study):
    roles, entries = study.get('roles'), study.get('entries')
    kinds = ('group', 'text', 'image', 'action', 'data')
    if (not isinstance(roles, dict) or not roles or not all(_text(k) and v in kinds for k, v in roles.items())
            or not isinstance(entries, list) or not 2 <= len(entries) <= 32):
        raise ValueError('Declare required roles and 2–32 directions')
    records = [_describe(entry, roles) for entry in entries]
    if len({r['id'] for r in records}) != len(records):
        raise ValueError('Duplicate direction ID')
    if any(e['design']['context'] != entries[0]['design']['context'] for e in entries):
        raise ValueError('Different briefs')
    pairs, memory = [], []
    for index, record in enumerate(records):
        prior = [_compare(other, record) for other in records[:index]]
        pairs.extend(prior)
        nearest = None
        if prior and all(p['status'] == 'compared' for p in prior):
            nearest = min(p['distance'] for p in prior)
        item = {k: record[k] for k in ('id', 'revision', 'designHash', 'thesis', 'missing')}
        neighbors = [p['from'] for p in prior if 'distance' in p and p['distance'] == nearest]
        memory.append(dict(item, nearest=nearest, neighbors=neighbors))
    mean = None
    if all(p['status'] == 'compared' for p in pairs):
        total = 0.0
        for pair in pairs:
            total += pair['distance']
        mean = total / len(pairs)
    return dict(schemaVersion=1, scope='declared-role-relations', experimental=True, memory=memory,
                pairs=pairs, meanDistance=mean, automaticSelection=False, qualityClaim=False, releaseEligible=False)
