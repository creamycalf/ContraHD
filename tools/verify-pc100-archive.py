from pathlib import Path
import hashlib,json,zipfile
R=Path(__file__).resolve().parents[1];P=R/'dist/ContraHD-PC-v100-NewArt-Test';Z=R/'dist/ContraHD-PC-v100-NewArt-Test-20261208.zip'
with zipfile.ZipFile(Z) as z:
 bad=z.testzip();assert bad is None,bad;names=z.namelist();checks=[]
 for relative in ['ContraHD.exe','resources/app/main.cjs','resources/app/game/pc-app/new-art-trial.js','resources/app/game/pc-app/actor-density.js','resources/app/game/pc-app/scene-integration-v062.js']:
  name=P.name+'/'+relative;assert name in names,name
  expected=hashlib.sha256((P/relative).read_bytes()).hexdigest();actual=hashlib.sha256(z.read(name)).hexdigest();assert expected==actual,name;checks.append(dict(file=relative,sha256=actual))
report=dict(status='候选',archive=str(Z),bytes=Z.stat().st_size,sha256=hashlib.file_digest(Z.open('rb'),'sha256').hexdigest(),entries=len(names),crcPassed=True,criticalFiles=checks,independentUserData='ContraHD-NewArt-PC-v100',androidBuilt=False,limitations=['Public-entry old-route replay failed twice; no ordinary public-entry campaign acceptance','Continuous archived-initial-state rendering diagnostic passed eight stages; not human gameplay or wide-combat acceptance'])
(R/'docs/PC_V100_ARCHIVE_CHECK.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(report,ensure_ascii=False))
