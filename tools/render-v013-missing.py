from pathlib import Path
from PIL import Image,ImageDraw
import json
root=Path(__file__).resolve().parents[1];ref=root/'art/v013-stage1/reference';records=json.loads((ref/'missing-source.json').read_text());out=Image.new('RGB',(1024,1280),(25,27,32));d=ImageDraw.Draw(out)
for i,r in enumerate(records):
    im=Image.frombytes('RGBA',(96,96),(ref/(r['name']+'.rgba')).read_bytes());box=im.getbbox()
    if box:
        im=im.crop(box);scale=min(5,230/im.width,220/im.height);im=im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.NEAREST);out.paste(im,(i%4*256+(256-im.width)//2,i//4*256+25+(220-im.height)//2),im)
    d.text((i%4*256+8,i//4*256+6),r['name']+' code='+hex(r['code']),fill='white')
out.save(ref/'missing-contact.png')
