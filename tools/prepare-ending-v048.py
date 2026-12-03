from pathlib import Path
from PIL import Image
import json,hashlib
R=Path(__file__).resolve().parents[1];D=R/'art/v048-ending';p=D/'ending-atlas-original.png'
im=Image.open(p);w,h=im.size;assert im.mode=='RGBA' and w==h and w>=1024
boxes={}
for name,cell in [('scenery',(0,0,w//2,h//2)),('helicopter',(w//2,0,w,h//2)),('island',(0,h//2,w//2,h)),('ruins',(w//2,h//2,w,h))]:
 crop=im.crop(cell);alpha=crop.getchannel('A');box=alpha.point(lambda v:255 if v>180 else 0).getbbox();assert box
 boxes[name]=[cell[0]+box[0],cell[1]+box[1],box[2]-box[0],box[3]-box[1]]
registration=json.loads((R/'verification-v048/ending-registration.json').read_text(encoding='utf8'))
assert registration['passed']
data=dict(version=1,image='ending-atlas-original.png',dimensions=[w,h],sha256=hashlib.sha256(p.read_bytes()).hexdigest(),generator='built-in imagegen',mode='generate',originalPath='C:/Users/Administrator/.codex/generated_images/01a1fc9e-b06d-7331-b559-518bb41b46d2/exec-afea547c-67b7-42f3-8990-616e600ff8a5.png',prompt='prompt.txt',regions=boxes,anchors=registration['anchors'],review='Cohesive night scenery and olive helicopter, three transparent objects. Tail nearly reaches quadrant edge; runtime uses alpha bounds. Island intact/ruins differ in height as intended. Native scanline visibility, boat position and explosion windows remain state driven.',notFullCampaignClear=True)
patch=D/'ending-local-patches-original.png'
if patch.exists():
 patch_im=Image.open(patch);data['patch']=dict(file=patch.name,dimensions=patch_im.size,sha256=hashlib.sha256(patch.read_bytes()).hexdigest(),prompt='patch-prompt.txt',mode='edit',review='Only native pilot/flag/light entity bounds sample this full-frame edit; generator changes outside those areas are not used.',originalPath='C:/Users/Administrator/.codex/generated_images/01a1fc9e-b06d-7331-b559-518bb41b46d2/exec-a6b6deaf-f73d-41e7-992c-cdb10751dc40.png')
(D/'production.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(dict(dimensions=[w,h],regions=boxes),indent=2))
print('Alpha extrema:',im.getchannel('A').getextrema())
