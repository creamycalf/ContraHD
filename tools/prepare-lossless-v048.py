from pathlib import Path
from PIL import Image
import json,hashlib
R=Path(__file__).resolve().parents[1];S=R/'art/v047-runtime';D=R/'art/v048-runtime';D.mkdir(exist_ok=True)
g=json.loads((S/'atlas-state.json').read_text(encoding='utf8'));rows=[]
for record in g['images']:
 old=record['name'];im=Image.open(S/old).convert('RGBA');name=old.replace('.png','.webp');p=D/name
 if not p.exists():im.save(p,'WEBP',lossless=True,quality=100,method=6,exact=True)
 check=Image.open(p).convert('RGBA');assert check.size==im.size and check.tobytes()==im.tobytes(),old
 record['name']=name
 rows.append(dict(name=name,width=im.width,height=im.height,pngBytes=(S/old).stat().st_size,bytes=p.stat().st_size,rgbaSHA256=hashlib.sha256(im.tobytes()).hexdigest(),sha256=hashlib.sha256(p.read_bytes()).hexdigest()))
 print(f'{name}: {(S/old).stat().st_size} -> {p.stat().st_size}, same RGBA',flush=True)
for node in g['nodes']:
 if node['type']=='canvas':node['name']=node['name'].replace('.png','.webp')
(D/'atlas-state.json').write_text(json.dumps(g,separators=(',',':')),encoding='utf8')
manifest=dict(version=1,format='lossless WebP',notAIGenerated=True,sameDecodedRGBA=True,dimensionsUnchanged=True,pngBytes=sum(r['pngBytes'] for r in rows),webpBytes=sum(r['bytes'] for r in rows),images=rows,sourceGraphSHA256=hashlib.sha256((S/'atlas-state.json').read_bytes()).hexdigest())
(D/'manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf8');print('Lossless runtime images ready.',flush=True)
