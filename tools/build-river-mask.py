"""File water mask from original16px collision semantics, not RGB guessing."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import json
R=Path(__file__).resolve().parents[1];s=json.loads((R/'art/v018-worlds/campaign.json').read_text())['stages'][0];records={(r['config'],r['id']):r for r in json.loads((R/'art/v018-worlds/source-topology.json').read_text())};w=s['dimensions'][0];m=Image.new('L',(w,240));d=ImageDraw.Draw(m);limits=s['header'][9:12]
for page in s['screens']:
 if page['config']!=0:continue # Fortress reuses collision codes; it is not river scenery.
 for k,rid in enumerate(page['supertiles']):
  r=records[(page['config'],rid)]
  for qy in range(2):
   for qx in range(2):
    tile=r['tiles'][qy*8+qx*2];code=0 if not tile else 1 if tile<limits[0] else 0 if tile<limits[1] else 2 if tile<limits[2] else 3
    if code!=2:continue
    x=page['index']*256+k%8*32+qx*16;y=16+k//8*32+qy*16
    if y<240:d.rectangle((x,y,x+15,min(239,240 if y+16>=224 else y+15)),fill=255)
inside=m.filter(ImageFilter.MinFilter(5));soft=Image.new('L',m.size);layers=[inside]
for n in range(3):layers.append(layers[-1].filter(ImageFilter.MinFilter(3)))
a=soft.load();p=[x.load() for x in layers]
for y in range(240):
 for x in range(w):a[x,y]=min(255,sum(64 for z in p if z[x,y]))
rgba=Image.new('RGBA',m.size,(255,255,255,0));rgba.putalpha(soft);out=R/'art/environment-river';out.mkdir(exist_ok=True);rgba.save(out/'stage1-source-water-mask.png')
shore=[];pixels=inside.load();last=None;start=0
for x in range(w+1):
 top=next((y for y in range(32,240) if pixels[x,y]),None) if x<w else None
 if top!=last:
  if last is not None and x-start>=4:shore.append({'x':start,'right':x,'y':last})
  start=x;last=top
(out/'shore-nodes.json').write_text(json.dumps({'segments':shore,'scope':'Water-mask upper boundary, always clipped to mask'},indent=2),encoding='utf8')
report={'status':'候选','source':'Native16px water collision code2, extended below final water row; no RGB classification','size':[w,240],'erosion':2,'featherInside':3,'shoreSegments':len(shore),'manualReviewPassed':False,'runtimeScans':False}
(out/'source-mask-review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');print(report)
