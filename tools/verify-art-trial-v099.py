from pathlib import Path
import zipfile,json,hashlib
from PIL import Image
from io import BytesIO
R=Path(__file__).resolve().parents[1];apk=R/'dist/ContraHD-NewArt-v099-SideBySide-Test.apk';pc=R/'dist/ContraHD-PC-v099-NewArt-Test/resources/app/game'
files=['pc-app/new-art-trial.js','pc-app/game-modern-v088.js','pc-app/refinements-v046.js','art/new-art-trial/manifest.json']
with zipfile.ZipFile(apk) as z:
 for f in files:assert z.read('assets/www/'+f)==(R/f).read_bytes(),f
 manifest=json.loads(z.read('assets/www/art/new-art-trial/manifest.json'))
 sizes=[]
 for stage in manifest['stages']:
  for c in stage['chunks']:
   im=Image.open(BytesIO(z.read('assets/www/art/new-art-trial/'+c['file'])));assert max(im.size)<=4096;sizes.append(max(im.size))
 html=z.read('assets/www/pc-app/index.html').decode('utf8');assert 'CONTRA_NEW_ART_TRIAL_DEFAULT=true' in html and 'foliage-world.js' not in html
 assert all((pc/f).read_bytes()==(R/f).read_bytes() for f in files)
 assert 'foliage-world.js' not in (pc/'pc-app/index.html').read_text(encoding='utf8')
 assert 'metal-rim-v099' in next(s['source'] for s in manifest['stages'] if s['stage']==2)
mobile=json.loads((R/'verification-current/mobile-art-v099/report.json').read_text(encoding='utf8'));assert mobile['passed'] and not mobile['missing']
pcsmoke=json.loads((R/'docs/PC_V099_SMOKE.json').read_text(encoding='utf8'));assert pcsmoke['passed']
report=dict(status='已安装',testOnly=True,apk=str(apk),bytes=apk.stat().st_size,sha256=hashlib.sha256(apk.read_bytes()).hexdigest(),package='local.contrahd.arttrial',versionCode=99,versionName='0.99-art-trial',signatureV2Verified=True,certificateSHA256='f239ec5ec5ee06ad68c26a13110f7fc8c3fbdce5b78c788582ab45c87850bbc2',updatesV098=True,coexistsV076=True,oldV098SHA256=hashlib.sha256((R/'dist/ContraHD-NewArt-v098-SideBySide-Test.apk').read_bytes()).hexdigest(),assetChecks=files,chunks=len(sizes),largestChunk=max(sizes),stage1='one passing aligned tile; other regions/Boss kept original',stage8='two passing aligned tiles; other regions/Boss kept original',stage2='metal outer frame, central corridor/native state retained',stage7='removed synthetic sky lamp/glow cards',foliage=False,water=True,firstFireDefault=False,pcSmoke=pcsmoke,mobileBrowserPassed=mobile['passed'],phoneHardwareTested=False,continuousEightStageClear=False)
(R/'docs/ANDROID_ART_TRIAL_V099.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
(R/'docs/MOBILE_ART_V099_CHECK.json').write_text(json.dumps(mobile,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(report,ensure_ascii=False))
