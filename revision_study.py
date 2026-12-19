"""Portable offline revision generator. Live orchestration is the Node CLI."""
import json
import math
import re
from pathlib import Path
from gdc import contrast

_SCHEMA = json.loads(Path(__file__).with_name('revision-schema.json').read_text(encoding='utf-8'))
_FIELDS = list(_SCHEMA)


def _exact(value, keys):
    return isinstance(value, dict) and set(value) == set(keys)


def _text(value, maximum):
    return isinstance(value, str) and bool(value.strip()) and len(value) <= maximum and not re.search('[\ud800-\udfff]', value)


def _value(key, value):
    rule = _SCHEMA[key]
    if rule['type'] == 'color' and isinstance(value, str) and re.fullmatch(r'#[0-9a-fA-F]{6}', value):
        return value.lower()
    if rule['type'] == 'text' and _text(value, rule['max']):
        return value
    if rule['type'] == 'integer' and type(value) in (int, float) and rule['min'] <= value <= rule['max'] and int(value) == value:
        return int(value)
    if rule['type'] == 'enum' and value in rule['values']:
        return value
    raise ValueError('Invalid design field: ' + key)


def prepare_revisions(spec, count=100):
    if type(count) not in (int, float) or count not in (100, 1000, 10000):
        raise ValueError('Choose 100, 1000 or 10000 revisions')
    if not _exact(spec, ['schemaVersion', 'brief', 'code', 'baseline', 'vary', 'requirements', 'seed', 'model']) or type(spec['schemaVersion']) not in (int, float) or spec['schemaVersion'] != 1:
        raise ValueError('Invalid submission schema')
    code = spec['code']
    if not isinstance(code, dict) or not 1 <= len(code) <= 32 or any(
        not re.fullmatch(r'[a-zA-Z0-9][a-zA-Z0-9_./-]{0,100}', name) or any(p in ('', '.', '..') for p in name.split('/')) or not _text(source, 12000)
        for name, source in code.items()
    ) or sum(len(source) for source in code.values()) > 24000:
        raise ValueError('Invalid source texts')
    if not _text(spec['brief'], 2000) or not _text(spec['model'], 80) or not re.fullmatch(r'jev-(?:latest|preview|[0-9]+\.[0-9]+\.[0-9]+)', spec['model']):
        raise ValueError('Invalid brief or model')
    seed = spec['seed']
    if type(seed) not in (int, float) or not 0 <= seed <= 1000000 or int(seed) != seed:
        raise ValueError('Invalid seed')
    seed = int(seed)
    if not _exact(spec['baseline'], _FIELDS) or not isinstance(spec['vary'], dict) or not spec['vary'] or set(spec['vary']) - set(_FIELDS):
        raise ValueError('Invalid design or variation fields')
    source = '\n'.join(code.values())
    if any('{{gdc.' + k + '}}' not in source for k in spec['vary']) or any(k not in _FIELDS for k in re.findall(r'\{\{gdc\.([^}]+)\}\}', source)):
        raise ValueError('Invalid code placeholders')
    r = spec['requirements']
    if not _exact(r, ['minContrast', 'minFontSizePx']) or type(r['minContrast']) not in (int, float) or not 1 <= r['minContrast'] <= 21 or type(r['minFontSizePx']) not in (int, float) or not 8 <= r['minFontSizePx'] <= 72 or int(r['minFontSizePx']) != r['minFontSizePx']:
        raise ValueError('Invalid token requirements')
    baseline = {k: _value(k, spec['baseline'][k]) for k in _FIELDS}
    domains = []
    for key in _FIELDS:
        choices = spec['vary'].get(key, [baseline[key]])
        if not isinstance(choices, list) or not 1 <= len(choices) <= 32:
            raise ValueError('Each variation field needs 1-32 choices')
        normalized = [_value(key, v) for v in choices]
        if len(set(normalized)) != len(normalized):
            raise ValueError('Duplicate variation choice')
        domains.append(normalized)
    total = math.prod(len(d) for d in domains)
    if total > 1000000000:
        raise ValueError('Variation space exceeds one billion combinations')
    contains_baseline = all(baseline[k] in d for k, d in zip(_FIELDS, domains))
    if total - int(contains_baseline) < count:
        raise ValueError('Not enough distinct revisions; expand vary or lower count')
    stride = seed * 2 + 1
    while math.gcd(stride, total) != 1:
        stride += 2
    candidates = []
    i = 0
    while len(candidates) < count:
        index = (seed + i * stride) % total
        i += 1
        design = {}
        for key, domain in zip(_FIELDS, domains):
            design[key] = domain[index % len(domain)]
            index //= len(domain)
        if design == baseline:
            continue
        checks = {'contrast': contrast(design['foreground'], design['background']), 'fontSizePx': design['fontSizePx']}
        failures = []
        if checks['contrast'] < r['minContrast']:
            failures.append('declared-token-contrast')
        if design['fontSizePx'] < r['minFontSizePx']:
            failures.append('declared-font-size')
        candidates.append(dict(id=f'revision-{len(candidates) + 1}', design=design, tokenChecks=checks, failures=failures))
    return dict(schemaVersion=1, evidenceScope='declared-tokens-and-text-only', count=count, seed=seed,
                model=spec['model'], brief=spec['brief'], code=code.copy(), baseline=baseline, requirements=r.copy(), candidates=candidates)


def revision_code(plan, design):
    return {name: re.sub(r'\{\{gdc\.([^}]+)\}\}', lambda m: str(design[m[1]]), source) for name, source in plan['code'].items()}
