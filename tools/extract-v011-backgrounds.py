"""Build exact original JP background/actor-part atlases for production repaint.
Raw source decoding only; no HD image processing or gameplay modifications.
"""
from pathlib import Path
from PIL import Image,ImageDraw
import json,hashlib,re
root=Path(__file__).resolve().parents[1];ref=root/'art/v011-campaign/reference'
rom=(root.parent/'contra80s/local-roms/Contra-Japan-source.nes').read_bytes();meta=json.loads((ref/'sprites-original.json').read_text(encoding='utf-8'));chrbase=16+rom[4]*16384;configs=meta['configs'];palettebase=rom.index(bytes([0x37,0x12,15,0x36,0x16,15,0x19,0x29,8]));altbase=rom.index(bytes([0,255,255,0x16,0x17,0x18,0x17,0x11,0x12,0x13,0x16,0,1,0x22,0x21]))-15
bossbase=rom.index(bytes([0x33,7,0,0,0x34,7,0,9,0x35,7,0x36,0,0,7,0x37,0]))-16
def pattern(banks,tile):
    bank=banks[tile//64];o=chrbase+bank*1024+(tile%64)*16
    return [(rom[o+y]>>(7-x)&1)|((rom[o+y+8]>>(7-x)&1)<<1)for y in range(8)for x in range(8)]
def palette(indices,colors):
    return [colors[15]if i%4==0 else colors[rom[palettebase+indices[i//4]*3+i%4-1]]for i in range(16)]
records=[];unique={};groups={};existing=json.loads((root/'art/v010-complete/reference/blocks.json').read_text(encoding='utf-8'))
for config in [0,1,2,3,4,5,6,7,8,9,13,14,15,16,17]:
    stage=config+1 if config<8 else {8:2,9:4,13:1,14:3,15:5,16:6,17:8}[config];s=json.loads((ref/f'stage-{stage}-source.json').read_text(encoding='utf-8'))
    if config in [8,9]:base=bossbase;count=128;palbase=base+count*16
    else:
        ptr=s['pointers'];base=49168+(ptr[4]+ptr[5]*256)-32768;palbase=49168+(ptr[6]+ptr[7]*256)-32768;count=(palbase-base)//16
    colors=s['imgPalette']
    if config>=8:
        indexes=list(rom[altbase+(stage-1)*15+7:altbase+(stage-1)*15+11]);colors=palette(indexes,s['nesPalette'])
    banks=configs[config];patterns=[pattern(banks,256+t)for t in range(256)]
    group=f'bg-stage-{stage}'+('-boss'if config>=8 else '')
    for id in range(count):
        tiles=list(rom[base+id*16:base+(id+1)*16]);attrs=rom[palbase+id];im=Image.new('RGB',(32,32))
        for y in range(32):
            for x in range(32):
                col=x//8;row=y//8;pal=(attrs>>(((2 if row>=2 else 0)+(1 if col>=2 else 0))*2)&3)*4;v=patterns[tiles[row*4+col]][(y%8)*8+x%8];c=colors[pal+v];im.putpixel((x,y),(c&255,c>>8&255,c>>16&255))
        signature=hashlib.sha256(im.tobytes()).hexdigest();r=dict(stage=stage,config=config,id=id,tiles=tiles,palette=attrs,colors=colors,patterns=[patterns[t]for t in tiles],banks=banks,rgbaHash=signature)
        if config==0:r['reuse']='v010';records.append(r);continue
        if signature in unique:r['reuse']=unique[signature]['key'];records.append(r);continue
        key=f'c{config:02d}-{id:02x}';r['key']=key;r['file']='bg-'+key+'.png';im.save(ref/r['file']);unique[signature]=r;groups.setdefault(group,[]).append(r);records.append(r)
pages=[]
for group,rows in groups.items():
    for page in range((len(rows)+63)//64):
        cells=rows[page*64:page*64+64];sheet=Image.new('RGB',(1536,1536))
        for cell,r in enumerate(cells):
            r['cell']=cell;tile=Image.open(ref/r['file']).resize((180,180),Image.Resampling.NEAREST);sheet.paste(tile,((cell%8)*192+6,(cell//8)*192+6))
        name=f'{group}-{page}';sheet.save(ref/(name+'-original.png'));pages.append(dict(name=name,group=group,columns=8,rows=8,padding=1/32,records=cells))
(ref/'background-pages.json').write_text(json.dumps(pages,indent=2),encoding='utf-8');(ref/'background-records.json').write_text(json.dumps(records,indent=2),encoding='utf-8')
print('JP background records',len(records),'new exact color blocks',len(unique),'pages',len(pages),'boss table offset',bossbase);print([(p['name'],len(p['records']))for p in pages])
