from pathlib import Path
from PIL import Image
import json
ref=Path(__file__).resolve().parents[1]/'art/v010-complete/reference'
pages=json.loads((ref/'block-pages.json').read_text(encoding='utf-8'));blocks=json.loads((ref/'blocks.json').read_text(encoding='utf-8'))['records'];pages=[p for p in pages if not p['name'].startswith('structures-')]
covered={r['id']for p in pages for r in p['records']};remaining=[r for r in blocks if r['id'] not in covered];print('remaining',len(remaining),[hex(r['id'])for r in remaining])
for page in range((len(remaining)+15)//16):
    rows=remaining[page*16:page*16+16];im=Image.new('RGB',(1024,1024));records=[]
    for cell,r in enumerate(rows):
        r=dict(r,cell=cell);records.append(r);tile=Image.frombytes('RGBA',(32,32),(ref/r['file']).read_bytes()).convert('RGB').resize((240,240),Image.Resampling.NEAREST);im.paste(tile,((cell%4)*256+8,(cell//4)*256+8))
    name=f'structures-{page}';im.save(ref/(name+'-original.png'));pages.append(dict(name=name,columns=4,rows=4,padding=.03125,records=records))
(ref/'block-pages.json').write_text(json.dumps(pages,indent=2),encoding='utf-8')
