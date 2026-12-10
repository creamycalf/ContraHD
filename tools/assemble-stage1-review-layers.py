"""Assemble review-only native layers; never installs game assets."""
from pathlib import Path
from PIL import Image
import numpy as np,json
R=Path(__file__).resolve().parents[1];P=R/'art/stage1-layered-redraw/segments-r2';D=P/'crowns';D.mkdir(exist_ok=True)
sheet=Image.open(P/'crowns-generated.png').convert('RGBA');W,H=sheet.size
boxes=[(0,0,480,443),(490,0,850,443),(870,0,1340,443),(1350,0,W,443),(0,443,425,H),(425,443,900,H),(925,443,1330,H),(1360,443,W,H)]
variants=[]
for b in boxes:
 c=sheet.crop(b);c=c.crop(c.getbbox());variants.append(c)
base=Image.open(P/'baseplate-stitched-candidate.png').convert('RGBA');a=np.asarray(base).astype(float);m=(a[:100,:,0]>a[:100,:,1]*.88)&(a[:100,:,1]>a[:100,:,2]*1.16)&(a[:100,:,0]>25)
cols=np.where(m.sum(axis=0)>12)[0];groups=[]
for x in cols:
 if not groups or x>groups[-1][-1]+2:groups.append([int(x)])
 else:groups[-1].append(int(x))
records=[];full=base.copy()
for n,g in enumerate(groups):
 x=round(sum(g)/len(g));ys=np.where(m[:,g].any(axis=1))[0];y=int(ys.min());w=28+(n%3)*4;c=variants[n%8];h=round(c.height*w/c.width);c=c.resize((w,h),Image.Resampling.LANCZOS);pivot=[w//2,round(h*.72)];at=[x-pivot[0],y-pivot[1]];name=f'crown-{n+1:03}.png';c.save(D/name);full.alpha_composite(c,at);records.append(dict(file='crowns/'+name,position=at,pivotLocal=pivot,pivotWorld=[x,y],status='候选，支点待逐棵核对'))
full.save(P/'complete-native-candidate.png');check=base.copy()
for r in records:check.alpha_composite(Image.open(P/r['file']),r['position'])
assert np.array_equal(np.asarray(check),np.asarray(full))
# Native ROM-rendered water color, not a blue threshold on the new painting.
n=np.asarray(Image.open(R/'art/v018-worlds/reference/stage-1-complete-native.png').convert('RGB'));water=(n[:,:,2]>150)&(n[:,:,0]<40)&(n[:,:,1]<110)&(np.indices(n.shape[:2])[0]>100);Image.fromarray((water*255).astype('uint8')).save(P/'water-mask-native-candidate.png')
(P/'layers.json').write_text(json.dumps(dict(status='候选未接入',size=[3328,240],baseplate='baseplate-stitched-candidate.png',complete='complete-native-candidate.png',waterMask='water-mask-native-candidate.png',crowns=records,recompositionPixelDifferences=0,geometryAccepted=False,knownIssues=['第二座桥重叠拼接不完整','平台顶边未逐处校准到1像素','支点自动提名待核对','遮罩依据原版，未适配未校准画稿']),ensure_ascii=False,indent=2),encoding='utf8');print('crown layers',len(records),'recomposition differences 0')
