from pathlib import Path
from PIL import Image,ImageDraw
import json,math
root=Path(__file__).resolve().parents[1];out=root/'art/v010-complete/reference'
m=json.loads((out/'coverage-normalized.json').read_text(encoding='utf-8'))
groups=[('ground',[r for r in m['records'] if r['group']=='ground']),('special',[r for r in m['records'] if r['group']!='ground'])]
pages=[]
for group,rows in groups:
    columns=4
    capacity=columns*4
    for page in range(math.ceil(len(rows)/capacity)):
        records=rows[page*capacity:page*capacity+capacity];sheet=Image.new('RGBA',(columns*256,1024))
        for index,r in enumerate(records):
            im=Image.frombytes('RGBA',(64,64),(out/r['file']).read_bytes());box=im.getbbox();im=im.crop(box);scale=4
            sheet.alpha_composite(im.resize((im.width*scale,im.height*scale),Image.Resampling.NEAREST),((index%columns)*256+(256-im.width*scale)//2,(index//columns)*256+(256-im.height*scale)//2))
            r['cell']=index;r['page']=f'player-{group}-{page}'
        name=f'player-{group}-{page}';sheet.save(out/(name+'.png'));pages.append(dict(name=name,columns=columns,rows=4,records=records))
(out/'player-pages.json').write_text(json.dumps(pages,indent=2),encoding='utf-8')
guns=m['turrets'];sheet=Image.new('RGBA',(6*192,math.ceil(len(guns)/6)*192),(0,0,0,255))
for i,g in enumerate(guns):
    im=Image.frombytes('RGBA',(48,48),(out/g['file']).read_bytes()).resize((192,192),Image.Resampling.NEAREST);sheet.alpha_composite(im,((i%6)*192,(i//6)*192))
sheet.save(out/'guns-original.png')
print(json.dumps([{'name':p['name'],'count':len(p['records']),'states':[(r['index'],r['group'],r['aim']) for r in p['records']]} for p in pages]))
