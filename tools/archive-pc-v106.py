"""Archive a verified new release without overwriting previous archives."""
from pathlib import Path
from datetime import datetime
import json,hashlib,zipfile
R=Path(__file__).resolve().parents[1];P=R/'dist/ContraHD-PC-v106-Release'
qa=json.loads((R/'verification-current/v106-exe/report.json').read_text(encoding='utf8'));assert qa['passed'] and len(qa['cases'])==16
for item in json.loads((P/'resources/app/v106-source-manifest.json').read_text(encoding='utf8')):assert hashlib.sha256((P/item['file']).read_bytes()).hexdigest()==item['sha256']
Z=R/'dist'/('ContraHD-PC-v106-Release-'+datetime.now().strftime('%Y%m%d')+'.zip');assert not Z.exists(),'Refuse archive overwrite'
files=[f for f in P.rglob('*') if f.is_file()]
with zipfile.ZipFile(Z,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for i,f in enumerate(files):
  z.write(f,f.relative_to(P.parent).as_posix())
  if i%200==0:print('archive',i,'/',len(files),flush=True)
with zipfile.ZipFile(Z) as z:assert z.testzip() is None;count=len(z.infolist())
sha=hashlib.file_digest(Z.open('rb'),'sha256').hexdigest();report={'archive':str(Z),'bytes':Z.stat().st_size,'entries':count,'crcPassed':True,'sha256':sha,'exeSmokePassed':True}
(R/'docs/PC_V106_ARCHIVE_CHECK.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(report,ensure_ascii=False),flush=True)
