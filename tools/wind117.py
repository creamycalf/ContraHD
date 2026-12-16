"""Track the best integer vertical displacement at fixed opening-camera patches."""
from PIL import Image
from pathlib import Path
import numpy as np,sys,json
p=Path("verification-current")/sys.argv[1]
a=[np.asarray(Image.open(p/f'wind{i}.jpg').convert('L'),dtype=np.float32) for i in range(91)]
stats={}
for key,boxes in {
 'leaf':[(145,85,182,124),(258,86,298,126),(410,77,455,118),(601,107,643,161),(748,96,790,147)],
 'ground':[(190,237,230,274),(422,240,464,278),(650,240,738,274),(428,301,508,349),(715,301,800,340)]
}.items():
 stats[key]=[]
 for l,t,r,b in boxes:
  ref=a[0][t:b,l:r]
  delta=[int(np.argmin([np.abs(f[t+j:b+j,l:r]-ref).mean() for j in range(-19,20)]))-19 for f in a]
  stats[key].append(dict(box=[l,t,r,b],dy=delta,range=[min(delta),max(delta)]))
 print(key,[r['range'] for r in stats[key]])
(p/'motion117.json').write_text(json.dumps(stats))
