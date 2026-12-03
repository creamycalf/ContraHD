from pathlib import Path
import json,zipfile,hashlib
root=Path(__file__).resolve().parents[1];dist=root/'dist';game=dist/'ContraHD-PC-v010/resources/app/game'
checks=[]
for folder in ['pc-app','playtest']:
    for p in (game/folder).rglob('*'):
        if p.is_file():checks.append(dict(file=str(p.relative_to(game)),matches=p.read_bytes()==(root/p.relative_to(game)).read_bytes()))
for p in (game/'art/v010-complete').rglob('*'):
    if p.is_file():checks.append(dict(file=str(p.relative_to(game)),matches=p.read_bytes()==(root/p.relative_to(game)).read_bytes()))
build=json.loads((dist/'build-v010.json').read_text(encoding='utf-8'));archive=Path(build['zip']);assert hashlib.sha256(archive.read_bytes()).hexdigest()==build['sha256']
with zipfile.ZipFile(archive)as z:assert z.testzip()is None
retained=[]
for version in ['v007','v008','v009']:
    record=json.loads((dist/f'build-{version}.json').read_text(encoding='utf-8'));p=dist/f'ContraHD-PC-{version}.zip';actual=hashlib.sha256(p.read_bytes()).hexdigest();retained.append(dict(version=version,unchanged=actual==record['sha256'],sha256=actual))
report=dict(passed=all(c['matches']for c in checks)and all(r['unchanged']for r in retained),sourceMatches=checks,retained=retained,zipCRC=True,zipSHA256=build['sha256'])
(root/'verification-v010-review/package-audit.json').write_text(json.dumps(report,indent=2),encoding='utf-8');assert report['passed'];print('package contents, ZIP CRC/SHA256 and all three retained packages passed')
