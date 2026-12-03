from pathlib import Path
import sys,json
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'build-cache/video-python'));sys.path.insert(0,str(R/'build-cache/music-v052/python'))
from PIL import Image,ImageDraw
import numpy as np
Q=R/'verification-v075';rows=[]
for stage,f in [(5,6500),(6,4400),(7,1800),(7,3200)]:
 old=np.array(Image.open(Q/f'baseline-s{stage}-f{f}.png').convert('RGB')).astype(float);new=np.array(Image.open(Q/f'package-s{stage}-f{f}.png').convert('RGB')).astype(float);mask=np.max(np.abs(old-new),axis=2)>3
 row={'stage':stage,'f':f,'changedPixels':int(mask.sum())}
 if mask.any():
  row['beforeLuma']=float((old[mask]@np.array([.2126,.7152,.0722])).mean());row['afterLuma']=float((new[mask]@np.array([.2126,.7152,.0722])).mean())
 rows.append(row)
 if stage==5:assert not mask.any(),'Stage 5 presentation unexpectedly changed'
 if stage==6:assert row['afterLuma']>row['beforeLuma']*1.3
canvas=Image.new('RGB',(1024,3*510),(12,12,12));draw=ImageDraw.Draw(canvas)
for i,(stage,f) in enumerate([(5,6500),(6,4400),(7,1800)]):
 for col,mode in enumerate(['baseline','package']):
  im=Image.open(Q/f'{mode}-s{stage}-f{f}.png').convert('RGB').resize((512,480));canvas.paste(im,(col*512,i*510));draw.text((col*512+8,i*510+486),f'{mode} / stage {stage} / native frame {f}',fill='white')
canvas.save(Q/'before-after.png')
(Q/'image-comparison.json').write_text(json.dumps(rows,indent=2),encoding='utf8');print(json.dumps(rows))
