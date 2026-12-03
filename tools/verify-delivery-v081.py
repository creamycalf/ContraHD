from pathlib import Path
import zipfile,hashlib,json,gzip,io
from PIL import Image
R=Path(__file__).resolve().parents[1];T=R/'build-cache/mobile-v081-assets/www';A=R/'dist/ContraHD-Android-v081-Trial.apk';G=R/'dist/ContraHD-PC-v081-Trial/resources/app/game'
report={'apk':str(A),'assetMatches':0,'gzipEquivalent':[],'coreMatches':[],'icons':[]}
with zipfile.ZipFile(A) as z:
 assert z.testzip() is None
 names={(i.filename if i.flag_bits&0x800 else i.filename.encode('cp437').decode('utf8')):i for i in z.infolist()}
 for p in T.rglob('*'):
  if p.is_file():
   name='assets/www/'+p.relative_to(T).as_posix()
   if name not in names and name.endswith('.gz'):
    assert z.read(names[name[:-3]])==gzip.decompress(p.read_bytes()),name;report['gzipEquivalent'].append(name)
   else:assert z.read(names[name])==p.read_bytes(),name;report['assetMatches']+=1
 decoded=[Image.open(io.BytesIO(z.read(n))).convert('RGB') for n in z.namelist() if n.startswith('res/') and n.endswith('.png')]
 for p in (R/'mobile/android-v081/app/src/main/res').rglob('*.png'):
  with Image.open(p) as im:assert any(i.size==im.size and i.tobytes()==im.convert('RGB').tobytes() for i in decoded),str(p)
 assert '魔杰【大的魔杰座】' in z.read('assets/www/pc-app/ending-v077.js').decode()
 assert 'interface-v077.js' in z.read('assets/www/pc-app/index.html').decode()
for name in ['playtest/vendor/jsnes.js','playtest/jp-core.js']:
 assert (R/name).read_bytes()==(G/name).read_bytes();report['coreMatches'].append(name)
assert hashlib.sha1((R/'private/local-game.nes').read_bytes()).hexdigest()=='376836361f404c815d404e1d5903d5d11f4eff0e'
for p in (R/'art/v077-app-icon').glob('*'):
 if p.suffix in ['.png','.ico']:
  with Image.open(p) as im:im.load();report['icons'].append({'file':p.name,'size':im.size})
icons=R/'mobile/ios-v077/Resources/Assets.xcassets/AppIcon.appiconset';meta=json.loads((icons/'Contents.json').read_text())
for e in meta['images']:
 with Image.open(icons/e['filename']) as im:assert im.size==(round(float(e['size'].split('x')[0])*float(e['scale'][:-1])),)*2
assert json.loads((R/'verification-v081/interface-report.json').read_text())['passed']
assert json.loads((R/'verification-v081/packaged-pc/pc-verification.json').read_text())['passed']
report['passed']=True;(R/'verification-v081/delivery-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(report,ensure_ascii=False))
