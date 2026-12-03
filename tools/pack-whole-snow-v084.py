"""Pack one authored whole-level painting, joining its overlapping map strips.
No small material tiles, tree stamping or native-rule edits.
"""
from pathlib import Path
from PIL import Image
import numpy as np,json,shutil,hashlib
R=Path(__file__).resolve().parents[1];A=R/'art/v084-whole-snow';A.mkdir(exist_ok=True)
src=R/'art/v082-snow-whole/whole-redraw-v2-original.png';image=Image.open(src).convert('RGB')
assert abs(image.width/image.height-1024/1440)<.002
source=np.array(image.resize((2048,2880),Image.Resampling.LANCZOS));world=np.zeros((480,10752,3),np.uint8);end=0;joins=[]
for row in range(6):
 start=(row*896-64)*2;left=max(0,start);right=min(10752,start+2048);tile=source[row*480:(row+1)*480,left-start:right-start]
 overlap=max(0,end-left)
 if overlap:
  old=world[:,left:end].copy();new=tile[:,:overlap];cost=np.abs(old.astype(np.float32)-new).mean(2)
  parents=np.zeros(cost.shape,np.int16);total=cost[0].copy()
  for y in range(1,480):
   options=np.stack([np.r_[1e9,total[:-1]]+2,total,np.r_[total[1:],1e9]+2]);choice=options.argmin(0);parents[y]=np.arange(overlap)+choice-1;total=cost[y]+options[choice,np.arange(overlap)]
  seam=np.zeros(480,np.int16);seam[-1]=total.argmin()
  for y in range(478,-1,-1):seam[y]=parents[y+1,seam[y+1]]
  take=np.arange(overlap)[None,:]>=seam[:,None];world[:,left:end]=np.where(take[:,:,None],new,old);joins.append({'worldBoundary':row*896,'cutMin':int(seam.min()),'cutMax':int(seam.max())})
 world[:,left+overlap:right]=tile[:,overlap:];end=right
atlas=Image.new('RGB',(2048,2880))
for row in range(6):
 columns=np.clip(np.arange(2048)+(row*896-64)*2,0,10751);atlas.paste(Image.fromarray(world[:,columns]),(0,row*480))
atlas.save(A/'stage-5-whole.webp',lossless=True,method=4);shutil.copy2(src,A/'mother-original.png')
for name in ['stage-5-materials.bin','stage-5-floor.bin','geometry.json']:shutil.copy2(R/'art/v068-repair'/name,A/name)
(A/'packing-report.json').write_text(json.dumps({'source':str(src),'sourceSize':image.size,'atlasSize':atlas.size,'singlePainting':True,'nativeRulesChanged':False,'joins':joins,'nativeMaskSHA256':hashlib.sha256((A/'stage-5-materials.bin').read_bytes()).hexdigest()},indent=2),encoding='utf8')
print('Packed complete 21-screen painting; native geometry files retained')
