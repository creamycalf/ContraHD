"""Native source reference only; no editing of generated artwork."""
from pathlib import Path
from PIL import Image
import json
ROOT=Path(__file__).resolve().parents[1];out=ROOT/'art/v013-stage1/reference';out.mkdir(parents=True,exist_ok=True)
m=json.loads((ROOT/'verification-v013/missing-actor-1.json').read_text(encoding='utf-8'))
source=json.loads((ROOT/'art/v011-campaign/reference/sprites-original.json').read_text(encoding='utf-8'))
r=next(r for r in source['records'] if r['config']==0 and r['code']==m['code'])
parts=[];mem=m['state']['cpu']['mem'];ax=mem[0x334+m['entity']];ay=mem[0x31a+m['entity']]
for p in m['parts']:
    base=(p['tile']&1)*256+(p['tile']&254)
    parts.append(dict(x=p['x']-ax,y=p['y']-ay,tile=p['tile'],attr=p['attr'],hashes=[m['hashes'][base],m['hashes'][base+1]],recoil=False))
b=m['bounds'];r.update(parts=parts,bounds=[b[0]-ax,b[1]-ay,b[2],b[3]],palette=m['palette'],cell=0,index='stage1-native-18/0',alphaBoundsThreshold=100)
im=Image.open(ROOT/'art/v011-campaign/reference'/r['file']);sheet=Image.new('RGBA',(1024,1024));im=im.resize((im.width*12,im.height*12),Image.Resampling.NEAREST);sheet.alpha_composite(im,((256-im.width)//2,(256-im.height)//2));sheet.save(out/'native-18-original.png')
(out/'actor-sheets.json').write_text(json.dumps([dict(name='native-18',image='v013-stage1/native-18.png',records=[r])],separators=(',',':')),encoding='utf-8')
print('Supplement original source code',hex(m['code']),'bounds',r['bounds'])
