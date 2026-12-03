from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json,hashlib,time

R=Path(__file__).resolve().parents[1]
source=R/'dist/ContraHD-PC-v045'
target=R/'dist/ContraHD-PC-v045-99Lives-Test.zip'
if target.exists():
    target=target.with_name(target.stem+'-'+time.strftime('%Y%m%d-%H%M%S')+'.zip')
partial=target.with_suffix('.zip.partial')
assert source.is_dir() and (source/'ContraHD.exe').is_file()
assert not partial.exists() and not target.exists()
files=sorted(p for p in source.rglob('*') if p.is_file())
expected={p.relative_to(source.parent).as_posix():p.stat().st_size for p in files}
print(f'Packing {len(files)} files, {sum(expected.values())/1024**2:.1f} MiB',flush=True)
with ZipFile(partial,'x',compression=ZIP_DEFLATED,compresslevel=6,allowZip64=True) as archive:
    for index,p in enumerate(files,1):
        archive.write(p,p.relative_to(source.parent).as_posix())
        if index%100==0:print(f'Packed {index}/{len(files)}',flush=True)
with ZipFile(partial,'r') as archive:
    assert {i.filename:i.file_size for i in archive.infolist()}==expected
    assert archive.testzip() is None,'ZIP CRC verification failed'
    for name in ['先读我.txt','交接说明.md','修正版检查.json','resources/app/game/pc-app/corrections-v045.js']:
        assert archive.read(source.name+'/'+name)==(source/name).read_bytes()
partial.rename(target)
digest=hashlib.file_digest(target.open('rb'),'sha256').hexdigest()
target.with_suffix('.zip.sha256.txt').write_text(digest+'  '+target.name+'\n',encoding='utf-8')
report=dict(path=str(target),bytes=target.stat().st_size,files=len(files),sha256=digest,crcVerified=True,fileListAndSizesMatch=True,build='v045 Windows PC',android=False,gameFilesModified=False)
(R/'verification-v045/zip-package.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report,ensure_ascii=False,indent=2),flush=True)
