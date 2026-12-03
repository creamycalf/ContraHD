from pathlib import Path
import hashlib,json,zipfile,time
R=Path(__file__).resolve().parents[1];P=R/'dist/ContraHD-PC-v048';Q=R/'verification-v048'
dest=R/'dist/ContraHD-PC-v048-99Lives-Test.zip'
assert not dest.exists(), 'Keep an existing release'
files=sorted(p for p in P.rglob('*') if p.is_file())
last=time.monotonic()
with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for i,p in enumerate(files):
  z.write(p,p.relative_to(P.parent).as_posix())
  if time.monotonic()-last>20:
   print(f'ZIP {i+1}/{len(files)} files',flush=True);last=time.monotonic()
with zipfile.ZipFile(dest) as z:
 assert z.testzip() is None
 expected={p.relative_to(P.parent).as_posix() for p in files}
 assert set(z.namelist())==expected
digest=hashlib.file_digest(dest.open('rb'),'sha256').hexdigest()
data=dict(path=str(dest),bytes=dest.stat().st_size,sha256=digest,files=len(files),crcPassed=True,fileListMatches=True)
(Q/'release.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(data,ensure_ascii=False,indent=2),flush=True)
