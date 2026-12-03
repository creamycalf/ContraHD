from pathlib import Path
from PIL import Image
import json
root=Path(__file__).resolve().parents[1];ref=root/'art/v011-campaign/reference'
source=json.loads((ref/'sprites-original.json').read_text(encoding='utf-8'));lookup={(r['config'],r['code']):r for r in source['records']}
records=[];seen=set()
for config,code in [(8,0x91),(0,0x73),(1,0x82),(1,0x83),(1,0x84),(1,0x92)]:
    r=dict(lookup[config,code]);key=r['rgbaHash']
    if key in seen:continue
    seen.add(key);r['cell']=len(records);r['aliases']=[];records.append(r)
im=Image.new('RGBA',(1024,1024))
for i,r in enumerate(records):
    a=Image.open(ref/r['file']);scale=min(6,208/a.width,208/a.height);a=a.resize((round(a.width*scale),round(a.height*scale)),Image.Resampling.NEAREST);im.alpha_composite(a,((i%4)*256+(256-a.width)//2,(i//4)*256+(256-a.height)//2))
name='mechanism-supplement';im.save(ref/(name+'-original.png'))
pages=json.loads((ref/'production-sprite-pages.json').read_text(encoding='utf-8'));pages=[p for p in pages if p['name']!=name];pages.append(dict(name=name,group=name,columns=4,rows=4,records=records));(ref/'production-sprite-pages.json').write_text(json.dumps(pages,indent=2),encoding='utf-8');print(len(records))
