from pathlib import Path
from PIL import Image
import json
ref=Path(__file__).resolve().parents[1]/'art/v010-complete/reference'
pages=json.loads((ref/'block-pages.json').read_text(encoding='utf-8'));blocks=json.loads((ref/'blocks.json').read_text(encoding='utf-8'))['records']
for name,ids in [('terrain-extra',[0x68,0x69,0x6a,0x6b,0x15,0x16,0x17,0x19,0x1f,0x39,0x34,0x38,0x2a,0x55,0x56,0x58]),('mountains',[0x20,0x21,0x2a,0x54,0x55,0x56,0x57,0x58])]:
    im=Image.new('RGB',(1024,1024));records=[]
    for cell,index in enumerate(ids):
        r=dict(blocks[index],cell=cell);records.append(r)
        tile=Image.frombytes('RGBA',(32,32),(ref/r['file']).read_bytes()).convert('RGB').resize((240,240),Image.Resampling.NEAREST)
        im.paste(tile,((cell%4)*256+8,(cell//4)*256+8))
    im.save(ref/(name+'-original.png'))
    pages=[p for p in pages if p['name']!=name];pages.append(dict(name=name,columns=4,rows=4,padding=.03125,records=records))
(ref/'block-pages.json').write_text(json.dumps(pages,indent=2),encoding='utf-8')
