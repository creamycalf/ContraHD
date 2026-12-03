from pathlib import Path
import json
from PIL import Image,ImageDraw
R=Path(__file__).resolve().parents[1]
records=[r for r in json.loads((R/'art/v011-campaign/reference/background-records.json').read_text(encoding='utf-8')) if r['config']==13]
canvas=Image.new('RGB',(1024,((len(records)+7)//8)*144),'#242424');draw=ImageDraw.Draw(canvas)
for i,r in enumerate(records):
 im=Image.new('RGB',(32,32))
 for y in range(32):
  for x in range(32):
   pal=(r['palette']>>(((y//16)*2+x//16)*2)&3)*4;c=r['colors'][pal+r['patterns'][(y//8)*4+x//8][y%8*8+x%8]];im.putpixel((x,y),(c&255,c>>8&255,c>>16&255))
 canvas.paste(im.resize((128,128),Image.Resampling.NEAREST),(i%8*128,i//8*144));draw.text((i%8*128+4,i//8*144+128),hex(r['id']),fill='white')
canvas.save(R/'verification-v016/native-boss-contact.png')
