"""Crop four material variants and blend periodic edges without resampling."""
from pathlib import Path
import argparse,json
import numpy as np
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('directory');p.add_argument('--prefix',default='rock');s=p.parse_args();a=Path(s.directory)
im=Image.open(a/'candidates.png').convert('RGB');w,h=im.width//2,im.height//2;assets=[]
for i in range(4):
 data=np.array(im.crop((i%2*w,i//2*h,(i%2+1)*w,(i//2+1)*h))).astype(float)
 for axis in (0,1):
  data=np.swapaxes(data,0,axis)
  for n in range(24):
   avg=(data[n]+data[-1-n])/2;t=n/23;data[n]=avg*(1-t)+data[n]*t;data[-1-n]=avg*(1-t)+data[-1-n]*t
  data=np.swapaxes(data,0,axis)
 path=a/f'{s.prefix}-{i}.png';Image.fromarray(data.astype('uint8')).save(path)
 assets.append(dict(id=f'{s.prefix}-{i}',image=str(path.resolve()),nativeSize=[64,64],tileable=True))
(a/'gate-spec.json').write_text(json.dumps(dict(assets=assets),indent=2))
