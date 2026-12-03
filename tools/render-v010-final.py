from pathlib import Path
from PIL import Image
import json,math
ref=Path(__file__).resolve().parents[1]/'art/v010-complete/reference'
data=json.loads((ref/'final-extra.json').read_text(encoding='utf-8'));rows=data['records']
pages=[]
for page in range(math.ceil(len(rows)/16)):
    records=rows[page*16:page*16+16];im=Image.new('RGBA',(1024,1024))
    for cell,r in enumerate(records):
        t=Image.frombytes('RGBA',(64,64),(ref/r['file']).read_bytes());t=t.crop(t.getbbox());t=t.resize((t.width*4,t.height*4),Image.Resampling.NEAREST)
        im.alpha_composite(t,((cell%4)*256+(256-t.width)//2,(cell//4)*256+(256-t.height)//2));r['cell']=cell
    name=f'player-final-{page}';im.save(ref/(name+'.png'));pages.append(dict(name=name,records=records))
(ref/'final-pages.json').write_text(json.dumps(pages,indent=2),encoding='utf-8');print([(p['name'],len(p['records']))for p in pages])
