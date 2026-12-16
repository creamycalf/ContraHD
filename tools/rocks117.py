from pathlib import Path
import numpy as np,json,sys
from PIL import Image
root=Path('verification-current')
tag=sys.argv[1]
out=root/(tag+'-summary');out.mkdir(exist_ok=True)
def score(x):
 a=x.astype(float);a-=a.mean()
 b=np.fft.ifft2(np.abs(np.fft.fft2(a,s=(2*len(a),2*a.shape[1]),axes=(0,1)))**2).real
 return b/b[0,0]
data={}
for f in ['v117-before-alt',tag+'-alt-dev',tag+'-alt-pkg-alt']:
 r=json.loads((root/f/'report.json').read_text())
 assert r['2820']['x']==2149
 x=np.asarray(Image.open(root/f/'alt-2820.jpg').convert('L'))
 a=score(x[355:487,12:425]);b=score(x[493:536,12:577])
 if not data:
  i,j=np.unravel_index(a[0:48,65:160].argmax(),(48,95));j+=65
  u,v=np.unravel_index(b[0:15,65:160].argmax(),(15,95));v+=65
 data[f]=dict(wall=[int(j),int(i),round(float(a[i,j]),4)],base=[int(v),int(u),round(float(b[u,v]),4)])
print(data)
(out/'rocks.json').write_text(json.dumps(data,indent=2))
