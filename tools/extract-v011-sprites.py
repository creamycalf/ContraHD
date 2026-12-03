"""Decode the user's JP sprite tables and original CHR into reference artwork.
This produces original reference captures only, never edits HD generated art.
"""
from pathlib import Path
from PIL import Image,ImageDraw
import json,hashlib
root=Path(__file__).resolve().parents[1];ref=root/'art/v011-campaign/reference'
rom=(root.parent/'contra80s/local-roms/Contra-Japan-source.nes').read_bytes();prg=(ref/'sprite-prg-stage-1.bin').read_bytes();chrbase=16+rom[4]*16384
table=rom.index(bytes([1,4,6,7,68,69,70,71]));configs=[]
for i in range(18):
    banks=list(rom[table+i*8:table+(i+1)*8]);configs.append(banks)
def byte(a):
    if not 0x8000<=a<0xc000:raise ValueError(hex(a))
    return prg[a-0x8000]
def word(a):return byte(a)+byte(a+1)*256
def signed(a):return a if a<128 else a-256
def parts(code):
    addr=word(0x93d8+code*2);count=byte(addr);addr+=1;out=[]
    if count==0:return []
    if count==254:return [dict(y=-7,tile=byte(addr),attr=byte(addr+1),x=-4)]
    if count>64:raise ValueError(('count',code,count))
    for _ in range(count):
        hops=0
        while byte(addr)==128:
            addr=word(addr+1);hops+=1
            if hops>8:raise ValueError('loop')
        out.append(dict(y=signed(byte(addr))+1,tile=byte(addr+1),attr=byte(addr+2),x=signed(byte(addr+3))));addr+=4
    return out
def pattern(banks,tile):
    bank=banks[tile//64];o=chrbase+bank*1024+(tile%64)*16
    return [(rom[o+y]>>(7-x)&1)|((rom[o+y+8]>>(7-x)&1)<<1)for y in range(8)for x in range(8)]
def render(parts,patterns,palette):
    im=Image.new('RGBA',(256,256))
    for s in reversed(parts):
        for y in range(16):
            for x in range(8):
                xx=7-x if s['attr']&64 else x;yy=15-y if s['attr']&128 else y;t=(s['tile']&1)*256+(s['tile']&254)+(yy//8);v=patterns[t][(yy%8)*8+xx]
                if v:
                    c=palette[(s['attr']&3)*4+v];im.putpixel((s['x']+x+128,s['y']+y+128),(c&255,c>>8&255,c>>16&255,255))
    box=im.getbbox()
    return (im.crop(box),[box[0]-128,box[1]-128,box[2]-box[0],box[3]-box[1]])if box else (None,None)
records=[]
for config in list(range(8))+[8,9,13,14,15,16,17]:
    stage=config+1 if config<8 else {8:2,9:4,13:1,14:3,15:5,16:6,17:8}[config];source=json.loads((ref/f'stage-{stage}-source.json').read_text(encoding='utf-8'));patterns=[pattern(configs[config],t)for t in range(512)]
    for code in range(1,256):
        try:p=parts(code);im,bounds=render(p,patterns,source['sprPalette'])
        except(ValueError,IndexError)as e:raise RuntimeError((config,code,str(e)))from e
        if im is None:continue
        file=f'sprite-c{config:02d}-{code:02x}.png';im.save(ref/file)
        records.append(dict(config=config,stage=stage,code=code,file=file,parts=p,bounds=bounds,palette=source['sprPalette'],banks=configs[config],rgbaHash=hashlib.sha256(im.tobytes()).hexdigest()))
    # Contact sheet is diagnostic source inventory, not a production asset.
    sheet=Image.new('RGB',(1024,2048),(25,27,32));d=ImageDraw.Draw(sheet)
    for r in [r for r in records if r['config']==config]:
        cell=r['code']-1;x=(cell%16)*64;y=(cell//16)*128;im=Image.open(ref/r['file']);scale=min(3,56/im.width,104/im.height);im=im.resize((max(1,round(im.width*scale)),max(1,round(im.height*scale))),Image.Resampling.NEAREST);sheet.paste(im,(x+(64-im.width)//2,y+12+(104-im.height)//2),im);d.text((x+4,y+2),f'{r["code"]:02X}',fill='white')
    sheet.save(ref/f'sprite-contact-c{config:02d}.png')
(ref/'sprites-original.json').write_text(json.dumps(dict(configOffset=table,configs=configs,records=records),indent=2),encoding='utf-8')
print('source sprite combinations',len(records),'distinct RGBA',len({r['rgbaHash']for r in records}),'configs',len(configs))
