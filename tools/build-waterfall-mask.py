"""Native water semantics plus reviewed hand polygons; no RGB classification."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import json
R=Path(__file__).resolve().parents[1]
campaign=json.loads((R/'art/v018-worlds/campaign.json').read_text())['stages'][2]
records={(r['config'],r['id']):r for r in json.loads((R/'art/v018-worlds/source-topology.json').read_text())}
m=Image.new('L',(256,2160));draw=ImageDraw.Draw(m)
for page in range(9):
 src=campaign['screens'][8-page]
 for ty in range(30):
  for tx in range(32):
   r=records[(src['config'],src['supertiles'][(ty//4)*8+tx//4])];k=(ty%4)*4+tx%4
   pal=((r['palette']>>(((2 if ty%4>=2 else 0)+(1 if tx%4>=2 else 0))*2))&3)*4
   if r['config']==2 and pal==12 and 192<=r['tiles'][k]<=252:draw.rectangle((tx*8,page*240+ty*8,tx*8+7,page*240+ty*8+7),fill=255)
patches=[{'page':3,'points':[[222,75],[256,73],[256,98],[222,98]]},{'page':5,'points':[[64,126],[173,126],[190,140],[190,146],[64,146]]}]
for patch in patches:draw.polygon([(x,y+patch['page']*240) for x,y in patch['points']],fill=255)
inside=m.filter(ImageFilter.MinFilter(5));soft=Image.new('L',m.size);bands=[inside]
for n in range(3):bands.append(bands[-1].filter(ImageFilter.MinFilter(3)))
p=soft.load();layers=[b.load() for b in bands]
for y in range(2160):
 for x in range(256):p[x,y]=sum(64 for layer in layers if layer[x,y]) if any(layer[x,y] for layer in layers) else 0
out=R/'art/environment-waterfall';out.mkdir(exist_ok=True);rgba=Image.new('RGBA',m.size,(255,255,255,0));rgba.putalpha(soft);rgba.save(out/'stage3-source-water-mask.png')
foam=[];a=inside.load()
for y in range(20,2158):
 start=None
 for x in range(257):
  edge=x<256 and a[x,y] and not a[x,y+1]
  if edge and start is None:start=x
  if not edge and start is not None:
   if x-start>=8:foam.append({'x':(start+x-1)/2,'y':y,'width':x-start})
   start=None
(out/'foam-nodes.json').write_text(json.dumps({'nodes':foam,'scope':'Native water lower boundaries, reviewed mask, clipped inside water'},indent=2),encoding='utf8')
report={'status':'候选','source':'Native config2 palette12 IDs192..252 plus two reviewed water-only polygons; no RGB classification','manualPatches':patches,'erosionNativePixels':2,'featherInsideNativePixels':3,'foamNodes':len(foam),'manualReviewPassed':False,'runtimeScans':False}
(out/'source-mask-review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print(report)
