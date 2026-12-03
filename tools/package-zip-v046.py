from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import json,hashlib
R=Path(__file__).resolve().parents[1];Q=R/'verification-v046';source=R/'dist/ContraHD-PC-v046';target=R/'dist/ContraHD-PC-v046-99Lives-Test.zip';partial=target.with_suffix('.zip.partial')
for n in ['checks','features','visual','rock','package']:
 assert json.loads((Q/(n+'-report.json')).read_text(encoding='utf8'))['passed'],n
assert json.loads((Q/'executable/pc-verification.json').read_text(encoding='utf8'))['passed']
assert not target.exists() and not partial.exists(),'Preserve existing release artifacts'
files=sorted(p for p in source.rglob('*') if p.is_file());expected={p.relative_to(source.parent).as_posix():p.stat().st_size for p in files}
print(f'Packing {len(files)} files, {sum(expected.values())/1024**2:.1f} MiB',flush=True)
with ZipFile(partial,'x',compression=ZIP_DEFLATED,compresslevel=6,allowZip64=True) as archive:
 for i,p in enumerate(files,1):
  archive.write(p,p.relative_to(source.parent).as_posix())
  if i%100==0:print(f'Packed {i}/{len(files)}',flush=True)
with ZipFile(partial) as archive:
 assert {i.filename:i.file_size for i in archive.infolist()}==expected
 assert archive.testzip() is None
 for name in ['先读我.txt','交接说明.md','修正版检查.json','resources/app/game/pc-app/refinements-v046.js','resources/app/game/art/v046-guardian/stage-3-guardian-original.png']:
  assert archive.read(source.name+'/'+name)==(source/name).read_bytes()
partial.rename(target)
with target.open('rb') as f:digest=hashlib.file_digest(f,'sha256').hexdigest()
target.with_suffix('.zip.sha256.txt').write_text(digest+'  '+target.name+'\n',encoding='utf8')
report=dict(path=str(target),bytes=target.stat().st_size,files=len(files),sha256=digest,crcVerified=True,fileListAndSizesMatch=True,build='v046 Windows PC',android=False)
(Q/'zip-package.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(report,ensure_ascii=False,indent=2),flush=True)
