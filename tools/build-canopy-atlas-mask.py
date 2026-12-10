"""Derive code-native canopy coverage data from generated alpha; never repaint source art."""
from pathlib import Path
import json
import numpy as np
from PIL import Image,ImageFilter
R=Path(__file__).resolve().parents[1];spec=json.loads((R/'art/v106-development/canopy-atlas-v1.json').read_text(encoding='utf8'))
def path(s):return R/s.removeprefix('../')
original=Image.open(path(spec['original'])).convert('RGBA');crown=Image.open(path(spec['crowns'])).convert('RGBA').resize(original.size)
w,h=original.size;scale=w/960;allowed=np.zeros((h,w),dtype=np.uint8)
for l,t,r,b in spec['allowedRects']:allowed[round(t*scale):round(b*scale),round(l*scale):round(r*scale)]=255
alpha=crown.getchannel('A').point(lambda a:255 if a>=48 else 0).filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(1.0))
coverage=np.minimum(np.array(alpha),allowed);a=np.array(original).astype(float);trunk=((a[:,:,0]>a[:,:,1]*1.1)&(a[:,:,0]>a[:,:,2]*1.2)&(coverage>0))*255
out=np.zeros((h,w,4),dtype=np.uint8);out[:,:,0]=coverage;out[:,:,1]=trunk;out[:,:,2]=allowed;out[:,:,3]=255
p=R/'art/v106-development/canopy-atlas-mask-v1.png';Image.fromarray(out).save(p)
info={'scope':'Derived rendering coverage, not gameplay geometry or accepted animation','size':[w,h],'coveredPixels':int(np.count_nonzero(coverage)),'outsideAllowed':int(np.count_nonzero(coverage[allowed==0])),'channels':{'R':'local crown replacement coverage','G':'original warm trunk preservation','B':'allowed foliage region','A':'opaque data'},'maxTipNativePixels':2}
(R/'art/v106-development/canopy-atlas-mask-v1.json').write_text(json.dumps(info,indent=2),encoding='utf8');print(info)
