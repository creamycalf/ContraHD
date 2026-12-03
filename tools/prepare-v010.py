from pathlib import Path
from PIL import Image
import json,shutil
root=Path(__file__).resolve().parents[1]
out=root/'art/v010-complete';ref=out/'reference'
src=Path('C:/Users/Administrator/.codex/generated_images/01a1fc9e-b06d-7331-b559-518bb41b46d2')
for filename,target in [('exec-409a100d-b2db-41c5-8b51-ff353f101935.png','wall-guns.png')]:
    shutil.copy2(src/filename,out/target)
pages=json.loads((ref/'block-pages.json').read_text(encoding='utf-8'))
blocks=json.loads((ref/'blocks.json').read_text(encoding='utf-8'))['records']
forest=[0x1c,0x1d,0x1e,0x24,0x25,0x28,0x2c,0x2d,0x23,0x26,0x27,0x2f,0x22,0x2b,0x2e,0x52]
page=next(p for p in pages if p['name']=='forest')
page['records']=[]
im=Image.new('RGB',(1024,1024))
for cell,index in enumerate(forest):
    r=dict(blocks[index],cell=cell)
    page['records'].append(r)
    tile=Image.frombytes('RGBA',(32,32),(ref/r['file']).read_bytes()).convert('RGB').resize((240,240),Image.Resampling.NEAREST)
    im.paste(tile,((cell%4)*256+8,(cell//4)*256+8))
im.save(ref/'forest-original.png')
(ref/'block-pages.json').write_text(json.dumps(pages,indent=2),encoding='utf-8')
for p in out.glob('*.png'):
    im=Image.open(p)
    print(p.name,im.size,im.mode,im.getextrema()[-1] if im.mode=='RGBA' else 'opaque')
