from pathlib import Path
import json,hashlib,shutil
R=Path(__file__).resolve().parents[1];Q=R/'verification-v048';P=R/'dist/ContraHD-PC-v048';old=R/'dist/ContraHD-PC-v047'
required=['checks','visual','modern','comparison','ui','atlas-fallback','atlas-image-fallback','atlas-all-fallback','entry-fallback','entry-corrupt','no-parallel','music-fallback','ending-fallback','fallback','metadata-fallback','ending-timeline']
for name in required:assert json.loads((Q/(name+'-report.json')).read_text(encoding='utf8'))['passed'],name
modern=json.loads((Q/'modern-report.json').read_text(encoding='utf8'));assert all(e['pairedFrames']==120 and not e['pairedMismatch'] for e in modern['entries'])
manifest=json.loads((R/'art/v048-runtime/manifest.json').read_text())
assert manifest['sameDecodedRGBA'] and manifest['dimensionsUnchanged']
assert manifest['sourceGraphSHA256']==hashlib.sha256((R/'art/v047-runtime/atlas-state.json').read_bytes()).hexdigest()
for f,digest in json.loads((R/'art/v047-runtime/manifest.json').read_text())['sourceHashes'].items():assert hashlib.sha256((R/'pc-app'/f).read_bytes()).hexdigest()==digest,f
for name in ['v048-music','v048-entries']:
 data=json.loads((R/'art'/name/'manifest.json').read_text(encoding='utf8'))
 for row in data['tracks'] if name.endswith('music') else data['entries']:
  assert hashlib.sha256((R/'art'/name/row['file']).read_bytes()).hexdigest()==row['sha256']
assert not P.exists(),'Preserve an existing package'
shutil.copytree(old,P);pc=P/'resources/app/game/pc-app'
names=['performance-v048.js','game-modern-v048.js','ending-v048.js','music-v048.js','flow-v048.js','modern-v048.css','preview-v048.html']
for name in names:shutil.copy2(R/'pc-app'/name,pc/name)
shutil.copy2(R/'pc-app/preview-v048.html',pc/'index.html')
for name in ['v048-runtime','v048-entries','v048-ending','v048-music']:shutil.copytree(R/'art'/name,P/'resources/app/game/art'/name)
app=P/'resources/app';meta=json.loads((app/'package.json').read_text());meta['version']='0.48.0';(app/'package.json').write_text(json.dumps(meta,indent=2),encoding='utf8')
main=app/'main.cjs';source=main.read_text(encoding='utf8');assert "'.png':'image/png'" in source
source=source.replace("'.png':'image/png'","'.png':'image/png','.webp':'image/webp','.ogg':'audio/ogg','.gz':'application/gzip','.mp3':'audio/mpeg'")
main.write_text(source,encoding='utf8')
for name in ['交接说明.md','先读我.txt','修正版检查.json']:
 p=P/name
 if p.exists():p.rename(P/('上版v047'+name))
preserved=0
for f in (old/'resources/app/game').rglob('*'):
 if f.is_file() and f.relative_to(old/'resources/app/game').as_posix()!='pc-app/index.html':assert f.read_bytes()==(P/f.relative_to(old)).read_bytes(),str(f);preserved+=1
for name in ['preload.cjs','private/local-game.nes']:assert (old/'resources/app'/name).read_bytes()==(app/name).read_bytes()
data=dict(version='0.48.0',package=str(P),preservedFiles=preserved,originalCoreAndROMUnchanged=True,preloadUnchanged=True,mainChange='MIME types only: lossless WebP, Ogg, gzip entry states, MP3',fullCampaignClear=False,physicalAndroidTested=False,sourceHashes={name:hashlib.sha256((pc/name).read_bytes()).hexdigest() for name in names+['index.html']},mainSHA256=hashlib.sha256(main.read_bytes()).hexdigest())
(Q/'package.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(data,ensure_ascii=False,indent=2),flush=True)
