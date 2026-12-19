"""Render original fixtures only using an explicitly supplied LibreOffice executable."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from evaluation.native_fixtures import native_fixture
from docx_rendered_adapter import capture_rendered_docx
from inspection import verify_inspection


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--renderer', required=True)
    args = parser.parse_args()
    executable = Path(args.renderer).resolve(strict=True)
    version = subprocess.run([str(executable), '--version'], check=True, capture_output=True, text=True, timeout=20).stdout.strip()
    if not version.startswith('LibreOffice '):
        raise ValueError('Expected an existing LibreOffice renderer')
    renderer = dict(name='libreoffice-pdf', version=version)
    output = ROOT / 'dist' / ('native-rendered-' + str(time.time_ns()))
    output.mkdir(parents=True)
    rows = []
    profile = output / 'renderer-profile'
    profile.mkdir()
    documents = []
    for variant in ['normal', 'missing-title', 'heading-jump', 'missing-font', 'wide-table', 'bad-page', 'long-content']:
        data = native_fixture(variant)
        path = output / (variant + '.docx')
        path.write_bytes(data)
        documents.append((variant, path, data))
    subprocess.run([str(executable), '-env:UserInstallation=' + profile.as_uri(),
                    '--headless', '--convert-to', 'pdf', '--outdir', str(output),
                    *(str(path) for _, path, _ in documents)],
                   check=True, capture_output=True, timeout=60 * len(documents))
    for variant, path, data in documents:
        pdf = path.with_suffix('.pdf').read_bytes()
        plan = dict(schemaVersion=1, artifactSha256=hashlib.sha256(data).hexdigest(), environment=dict(medium='docx', width=816, height=1056, theme='light', state='saved'), renderer=renderer, checks=[dict(id='page-budget', kind='native-rendered-page-count', expected='2'), dict(id='overflow', kind='native-pagination')])
        snapshot = capture_rendered_docx(data, pdf, plan, renderer)
        report = verify_inspection(plan, snapshot)
        rows.append(dict(variant=variant, plan=plan, snapshot=snapshot, report=report, docx=path.name, pdf=path.with_suffix('.pdf').name))
    assert all(row['report']['results'][0]['status'] in ('pass', 'fail') for row in rows)
    assert rows[0]['report']['results'][0]['status'] == 'pass'
    assert rows[-1]['report']['results'][0]['status'] == 'fail'
    assert all(r['report']['results'][1]['status'] == 'unknown' for r in rows)
    paths = ['docx_rendered_adapter.py', 'evaluation/native-rendered/run.py', 'evaluation/native_fixtures.py', 'inspection.py', 'inspection.mjs']
    report = dict(renderer=renderer, sourceHashes={p: hashlib.sha256((ROOT/p).read_bytes()).hexdigest() for p in paths}, evidenceDirectory=output.relative_to(ROOT).as_posix(), rows=rows, qualityClaim=False, humanVisualReview='not performed', limitations=['PDF page count only; content overflow, glyph fallback and table clipping remain unknown', 'LibreOffice pagination does not certify Microsoft Word', 'Host conversion binds the PDF to the document; standalone imported pairs require a trusted host'])
    (output/'report.json').write_text(json.dumps(report, indent=2)+'\n', encoding='utf8')
    (Path(__file__).parent/'results.json').write_text(json.dumps(report, indent=2)+'\n', encoding='utf8', newline='\n')
    print(json.dumps(dict(renderer=renderer, cases=len(rows), evidenceDirectory=report['evidenceDirectory'])))


if __name__ == '__main__':
    main()
