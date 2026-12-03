from pathlib import Path
from PIL import Image
import json
root=Path(__file__).resolve().parents[1];ref=root/'art/v011-campaign/reference';source=json.loads((ref/'sprites-original.json').read_text(encoding='utf-8'));lookup={(r['config'],r['code']):r for r in source['records']}
def seq(a,b):return list(range(a,b+1))
groups=[
 ('soldiers',0,[0x26,0x27,0x28,0x29,0x2c,0x2d]+seq(0x3b,0x46)),
 ('weapons-effects',0,seq(0x1e,0x25)+seq(0x2f,0x3a)+[0x47,0x4d,0x4e]+seq(0x81,0x84)),
 ('waterfall-hazards',2,seq(0x48,0x4c)+seq(0x79,0x7b)),
 ('snow-hazards',4,seq(0x74,0x78)+seq(0x7c,0x7e)+[0xc4]),
 ('energy-hazards',5,seq(0xbd,0xc2)),
 ('hangar-hazards',6,[0x2a,0x2b]),
 ('base-hall',1,seq(0x93,0xa9)),
 ('base1-boss',8,seq(0x5d,0x64)+seq(0x85,0x90)),
 ('base2-boss',9,seq(0x68,0x72)+seq(0x85,0x90)),
 ('energy-boss',16,seq(0xb7,0xbc)+[0xc3]),
 ('alien-creatures',7,seq(0xac,0xb6)),
 ('jp-projectiles',0,seq(0xe2,0xea)+[0xef,0xf0]),
]
pages=[];seen={}
for group,config,codes in groups:
    records=[]
    for code in codes:
        r=dict(lookup[config,code]);key=r['rgbaHash']
        if key in seen:
            seen[key]['aliases'].append({'config':config,'code':code,'stage':r['stage']});continue
        r['aliases']=[];seen[key]=r;records.append(r)
    for page in range((len(records)+15)//16):
        rows=records[page*16:page*16+16];im=Image.new('RGBA',(1024,1024))
        for cell,r in enumerate(rows):
            r['cell']=cell;t=Image.open(ref/r['file']);scale=min(6,208/t.width,208/t.height);t=t.resize((max(1,round(t.width*scale)),max(1,round(t.height*scale))),Image.Resampling.NEAREST);im.alpha_composite(t,((cell%4)*256+(256-t.width)//2,(cell//4)*256+(256-t.height)//2))
        name=f'{group}-{page}';im.save(ref/(name+'-original.png'));pages.append(dict(name=name,group=group,columns=4,rows=4,records=rows))
(ref/'sprite-pages.json').write_text(json.dumps(pages,indent=2),encoding='utf-8');print([(p['name'],len(p['records']))for p in pages]);print('poses',sum(len(p['records'])for p in pages))

