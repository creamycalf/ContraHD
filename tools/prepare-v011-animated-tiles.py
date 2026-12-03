"""Decode original JP animated CHR tiles; source references only."""
from pathlib import Path
from PIL import Image
import json,hashlib
root=Path(__file__).resolve().parents[1];ref=root/'art/v011-campaign/reference';rom=(root.parent/'contra80s/local-roms/Contra-Japan-source.nes').read_bytes();base=16+rom[4]*16384
blocks=json.loads((ref/'background-records.json').read_text(encoding='utf-8'));configs=json.loads((ref/'animated-chr-configs.json').read_text(encoding='utf-8'));known=set()
def hashpat(p):
    h=2166136261
    for v in p:h=((h^v)*16777619)&0xffffffff
    return h
def pattern(banks,t):
    o=base+banks[(256+t)//64]*1024+(t%64)*16
    return [(rom[o+y]>>(7-x)&1)|((rom[o+y+8]>>(7-x)&1)<<1)for y in range(8)for x in range(8)]
for r in blocks:
    for i,p in enumerate(r['patterns']):
        row=i//4;col=i%4;pal=((r['palette']>>(((row>=2)*2+(col>=2))*2))&3)*4;known.add((r['stage'],hashpat(p),pal))
records=[];unique={}
for entry in configs:
    stage=entry['stage'];native=[r for r in blocks if r['config']==stage-1];uses={}
    for r in native:
        for i,t in enumerate(r['tiles']):
            row=i//4;col=i%4;pal=((r['palette']>>(((row>=2)*2+(col>=2))*2))&3)*4;uses[t,pal]=r['colors']
    for banks in entry['configs']:
        for (tile,pal),colors in uses.items():
            p=pattern(banks,tile);h=hashpat(p)
            if (stage,h,pal)in known:continue
            known.add((stage,h,pal));im=Image.new('RGB',(8,8))
            for y in range(8):
                for x in range(8):c=colors[pal+p[y*8+x]];im.putpixel((x,y),(c&255,c>>8&255,c>>16&255))
            signature=hashlib.sha256(im.tobytes()).hexdigest();r=dict(stage=stage,tile=tile,palette=pal,hash=h,pattern=p,colors=colors)
            if signature in unique:r['reuse']=unique[signature]['key']
            else:
                r['key']='anim-'+str(len(unique));r['file']=r['key']+'.png';im.save(ref/r['file']);unique[signature]=r
            records.append(r)
pages=[];rows=list(unique.values())
for i in range((len(rows)+63)//64):
    cells=rows[i*64:i*64+64];im=Image.new('RGB',(1536,1536))
    for cell,r in enumerate(cells):r['cell']=cell;im.paste(Image.open(ref/r['file']).resize((180,180),Image.Resampling.NEAREST),((cell%8)*192+6,(cell//8)*192+6))
    name=f'animated-tiles-{i}';im.save(ref/(name+'-original.png'));pages.append(dict(name=name,columns=8,rows=8,padding=1/32,records=cells))
(ref/'animated-tile-pages.json').write_text(json.dumps(pages),encoding='utf-8');(ref/'animated-tile-records.json').write_text(json.dumps(records),encoding='utf-8');print('Animated original tiles:',len(records),'distinct paintings:',len(unique),'pages',len(pages));print([(p['name'],len(p['records']))for p in pages])
