from pathlib import Path
import json
from PIL import Image
R=Path(__file__).resolve().parents[1];A=R/'art/snow-mask-candidate'
im=Image.open(A/'tree-candidates.png').convert('RGBA');w,h=im.size
cuts=[0,.192,.567,.809,1];atlas=Image.new('RGBA',(4096,1024));sprites=[]
spec=json.loads((A/'gate-spec.json').read_text());spec['assets']=[a for a in spec['assets'] if not a['id'].startswith('tree-')]
for i in range(4):
 crop=im.crop((int(cuts[i]*w),0,int(cuts[i+1]*w),h));box=crop.getchannel('A').point(lambda v:255 if v>=96 else 0).getbbox();crop=crop.crop(box)
 # Preserve actual texels; transparent padding only.
 assert crop.width<=1020 and crop.height<=1020
 atlas.alpha_composite(crop,(i*1024+2,2));padded=Image.new('RGBA',(crop.width+4,crop.height+4));padded.alpha_composite(crop,(2,2));padded.save(A/f'tree-{i}.png')
 nw=min(48,crop.width/6);nh=min(88,crop.height/6)
 sprites.append(dict(uv=[(i*1024+2)/4096,2/1024,crop.width/4096,crop.height/1024],width=nw,height=nh))
 spec['assets'].append(dict(id=f'tree-{i}',image=str(A/f'tree-{i}.png'),nativeSize=[nw,nh],transparent=True,requiresAnchors=True))
atlas.save(A/'trees.png');(A/'sprites.json').write_text(json.dumps(sprites,indent=2));(A/'gate-spec.json').write_text(json.dumps(spec,indent=2))
print(json.dumps(sprites))
