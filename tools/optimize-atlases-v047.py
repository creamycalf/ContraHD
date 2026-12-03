"""Lossless storage optimization; verifies every decoded RGBA byte."""
from pathlib import Path
from PIL import Image
import json,hashlib
R=Path(__file__).resolve().parents[1];D=R/'art/v047-runtime';graph=D/'atlas-state.json'
g=json.loads(graph.read_text(encoding='utf8'));root=g['nodes'][g['root']['$ref']]
skip={'atlas','continuousArt'}
g['fields']=[k for k in g['fields'] if k not in skip];root['items']=[p for p in root['items'] if p[0] not in skip]
reachable=set()
def visit(v):
 if isinstance(v,list):
  for a in v:visit(a)
 elif isinstance(v,dict):
  if '$ref' in v:
   i=v['$ref']
   if i not in reachable:reachable.add(i);visit(g['nodes'][i])
  else:
   for a in v.values():visit(a)
visit(g['root']);indices=sorted(reachable);lookup={v:i for i,v in enumerate(indices)}
def remap(v):
 if isinstance(v,list):return [remap(a) for a in v]
 if isinstance(v,dict):return {'$ref':lookup[v['$ref']]} if '$ref' in v else {k:remap(a) for k,a in v.items()}
 return v
g['nodes']=[remap(g['nodes'][i]) for i in indices];g['root']=remap(g['root'])
used={n['name'] for n in g['nodes'] if n['type']=='canvas'};g['images']=[im for im in g['images'] if im['name'] in used]
rows=[]
for record in g['images']:
 p=D/record['name'];im=Image.open(p).convert('RGBA');pixels=im.tobytes();before=p.stat().st_size
 im.save(p,format='PNG',optimize=True,compress_level=9)
 check=Image.open(p).convert('RGBA');assert check.size==im.size and check.tobytes()==pixels
 digest=hashlib.sha256(pixels).hexdigest();record['rgbaSHA256']=digest
 rows.append(dict(name=p.name,dimensions=im.size,before=before,after=p.stat().st_size,rgbaSHA256=digest))
graph.write_text(json.dumps(g,separators=(',',':')),encoding='utf8')
inputs=['materials-v010.js','campaign-materials-v011.js','stage1-materials-v013.js','stage1-surface-v016.js']
manifest=dict(format=1,source='build-time v046 canvas export; runtime PNG lossless',notAIGenerated=True,sourceHashes={n:hashlib.sha256((R/'pc-app'/n).read_bytes()).hexdigest() for n in inputs},images=rows,bytesBefore=sum(x['before'] for x in rows),bytesAfter=sum(x['after'] for x in rows),unusedExportNotLoaded='canvas-0.png and continuousArt original pictures; retained build export evidence, not runtime prerequisites',nodes=len(g['nodes']),sameDecodedRGBA=True)
(D/'manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf8')
print(json.dumps({k:manifest[k] for k in ['bytesBefore','bytesAfter','nodes','sameDecodedRGBA']},indent=2))
