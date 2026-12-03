"""Decode only original ROM sprite references for missing base player poses.
No generated art is edited. The contact sheet is a native source reference.
"""
from pathlib import Path
from PIL import Image,ImageDraw
import json
R=Path(__file__).resolve().parents[1];A=R/'art/v018-worlds';S=R/'art/v011-campaign/reference';rom=(R.parent/'contra80s/local-roms/Contra-Japan-source.nes').read_bytes();cb=16+rom[4]*16384
data=json.loads((S/'sprites-original.json').read_text());rows=[]
def pattern(banks,t):
 o=cb+banks[t//64]*1024+t%64*16
 return [(rom[o+y]>>(7-x)&1)|((rom[o+y+8]>>(7-x)&1)<<1)for y in range(8)for x in range(8)]
def hashpix(p):
 h=2166136261
 for v in p:h=((h^v)*16777619)&0xffffffff
 return h
for code in range(0x50,0x59):
 r=dict(next(r for r in data['records']if r['config']==1 and r['code']==code));r['parts']=[dict(p,hashes=[hashpix(pattern(r['banks'],(p['tile']&1)*256+(p['tile']&254)+k))for k in [0,1]])for p in r['parts']];r['cell']=len(rows);r['index']='base-player/'+str(r['cell']);rows.append(r)
sheet=Image.new('RGBA',(1536,1536));draw=ImageDraw.Draw(sheet)
for r in rows:
 im=Image.open(S/r['file']);box=(r['cell']%4*384,r['cell']//4*384);scale=min(5,300/im.width,300/im.height);im=im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.NEAREST);sheet.alpha_composite(im,(box[0]+(384-im.width)//2,box[1]+(384-im.height)//2))
sheet.save(A/'reference/base-player-source.png');(A/'reference/base-player-records.json').write_text(json.dumps(rows,indent=2),encoding='utf-8');print([(r['code'],r['bounds'])for r in rows])

(A/'reference/actor-sheets.json').write_text(json.dumps([dict(image='v018-worlds/base-player.png',name='base-player',columns=4,rows=4,records=rows)],indent=2),encoding='utf-8')
