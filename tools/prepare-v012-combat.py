"""Decode existing source records into reference-only combat contact sheets."""
from pathlib import Path
from PIL import Image
import json
ROOT=Path(__file__).resolve().parents[1]
REF=ROOT/'art/v012-combat/reference'
REF.mkdir(parents=True,exist_ok=True)
old=ROOT/'art/v011-campaign/reference'
source=json.loads((old/'sprites-original.json').read_text(encoding='utf-8'))
lookup={(r['config'],r['code']):r for r in source['records']}
selected=[(0,c) for c in list(range(0x1e,0x26))+list(range(0x35,0x3b))+[0x47]]
selected += [(1,c) for c in [0x82,0x83,0x84,0x92,0x9d,0x9e,0x9f]]
selected += [(2,c) for c in [0x79,0x7a,0x7b]]+[(8,0x64)]+[(9,c) for c in range(0x6d,0x73)]
records=[];seen={}
for config,code in selected:
    r=dict(lookup[config,code]);key=r['rgbaHash']
    if key in seen:
        seen[key]['aliases'].append({'config':config,'code':code,'stage':r['stage']});continue
    r['aliases']=[];seen[key]=r;records.append(r)
pages=[]
for n in range((len(records)+15)//16):
    rows=records[n*16:n*16+16];sheet=Image.new('RGBA',(1024,1024))
    for cell,r in enumerate(rows):
        r['cell']=cell;im=Image.open(old/r['file']);scale=min(12,196/im.width,196/im.height)
        im=im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.NEAREST)
        sheet.alpha_composite(im,(cell%4*256+(256-im.width)//2,cell//4*256+(256-im.height)//2))
    name=f'combat-{n}';sheet.save(REF/(name+'-original.png'))
    pages.append(dict(name=name,columns=4,rows=4,records=rows))
(REF/'combat-pages.json').write_text(json.dumps(pages,indent=2),encoding='utf-8')
print([(p['name'],[(r['config'],hex(r['code'])) for r in p['records']]) for p in pages])
