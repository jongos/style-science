"""Optional host-PDF pagination measurement. Does not certify Word or content overflow."""
import hashlib
import io
from inspection import inspection_fingerprint


def capture_rendered_docx(document, pdf, plan, renderer):
    stamp = inspection_fingerprint(plan)
    artifact_hash = hashlib.sha256(document).hexdigest()
    observations = {c['id']: dict(source='rendered', facts=dict(unknown='Unsupported rendered native instrument')) for c in plan['checks']}
    snapshot = dict(planHash=stamp, artifactSha256=artifact_hash, environment=plan['environment'], renderer=renderer, settled=False, observations=observations)
    if plan['environment']['medium'] != 'docx' or renderer.get('name') not in ('libreoffice-pdf', 'word-pdf') or renderer != plan['renderer'] or artifact_hash != plan['artifactSha256']:
        return snapshot
    try:
        if not pdf.startswith(b'%PDF-') or len(pdf) > 20_000_000:
            raise ValueError('Unsupported PDF size or header')
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(pdf), strict=True)
        if reader.is_encrypted or not 1 <= len(reader.pages) <= 200:
            raise ValueError('Unsupported encrypted PDF or page count')
        facts = dict(pageCount=len(reader.pages), renderedSha256=hashlib.sha256(pdf).hexdigest())
        for c in plan['checks']:
            if c['kind'] == 'native-rendered-page-count':
                observations[c['id']] = dict(source='rendered', facts=facts)
        snapshot['settled'] = True
    except Exception as error:
        # Malformed PDFs and unavailable optional parsers abstain, never pass.
        for c in plan['checks']:
            observations[c['id']]['facts'] = dict(unknown=type(error).__name__)
    return snapshot
