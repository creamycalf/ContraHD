from pathlib import Path
from PIL import Image,ImageDraw
import json
root=Path(__file__).resolve().parents[1]
out=root/'art/v009-faithful/reference'
manifest=json.loads((out/'manifest.json').read_text())
for r in manifest['records']:
    p=out/r['file'];Image.frombytes('RGBA',(64,64),p.read_bytes()).save(p.with_suffix('.png'))
Image.frombytes('RGBA',(256,240),(out/'stage1-opening.rgba').read_bytes()).resize((1024,960),Image.Resampling.NEAREST).save(out/'stage1-opening-original.png')
count=len(manifest['records']);sheet=Image.new('RGBA',(6*256,((count+5)//6)*256),(0,0,0,0))
for i,r in enumerate(manifest['records']):
    im=Image.open(out/Path(r['file']).with_suffix('.png')).resize((256,256),Image.Resampling.NEAREST)
    sheet.alpha_composite(im,((i%6)*256,(i//6)*256))
sheet.save(out/'player-original-poses.png')
unique={}
for r in manifest['records']:
    key=str(sorted((p['tile'],p['attr'],p['x']-r['bounds'][0],p['y']-r['bounds'][1]) for p in r['parts']))
    unique.setdefault(key,r)
pose_sheet=Image.new('RGBA',(1024,1024),(0,0,0,0))
pose_records=[]
for i,r in enumerate(unique.values()):
    im=Image.open(out/Path(r['file']).with_suffix('.png'))
    box=im.getbbox();crop=im.crop(box);x=(256-crop.width*4)//2;y=(256-crop.height*4)//2
    pose_sheet.alpha_composite(crop.resize((crop.width*4,crop.height*4),Image.Resampling.NEAREST),((i%4)*256+x,(i//4)*256+y))
    pose_records.append(dict(r,index=i,sourceCellBounds=[x,y,crop.width*4,crop.height*4]))
pose_sheet.save(out/'player-unique-poses.png')
(out/'player-pose-map.json').write_text(json.dumps(pose_records,indent=2))
print(json.dumps({'poses':count,'sheet':sheet.size}))
