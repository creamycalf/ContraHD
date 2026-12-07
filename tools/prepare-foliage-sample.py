"""Split existing palm pixels; use the generated plate only in a local crown band."""
from pathlib import Path
import json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R=Path(__file__).resolve().parents[1]; A=R/'art/environment-sample'
src=Image.open(A/'stage-1-static.png').convert('RGBA')
plate=Image.open(A/'stage-1-clean-plate-generated.png').convert('RGBA').resize(src.size,Image.Resampling.LANCZOS)
p=np.array(src).astype(float); r,g,b=p[:,:,0],p[:,:,1],p[:,:,2]
green=(g>b*1.13)&(g>r*.76)&(g>22)&((g-b)>5)
specs=[dict(id='left-crown',polygon=[(246,145),(280,86),(350,67),(409,51),(475,77),(509,135),(470,200),(441,172),(419,127),(398,189),(370,235),(355,173),(298,214),(309,158)],pivot=[419,112],period=3.0,phase=0.0),dict(id='right-crown',polygon=[(620,146),(654,88),(709,67),(760,58),(807,73),(862,130),(839,199),(808,177),(770,124),(754,202),(725,225),(713,168),(663,203),(671,151)],pivot=[766,111],period=5.3,phase=1.7)]
# The overlapping right canopy has a visible cut boundary; keep it static.
specs=specs[:1]
specs[0].update(id='left-complete-frond',pivot=[416,127],polygon=[(400,118),(420,120),(425,136),(410,157),(390,179),(366,207),(340,228),(306,245),(298,240),(304,210),(308,179),(326,152),(350,135),(375,121)])
union=Image.new('L',src.size)
for row in specs:
    poly=Image.new('L',src.size);ImageDraw.Draw(poly).polygon(row.pop('polygon'),fill=255)
    # The old concave polygon crossed the long lower-left frond itself.
    # Include its complete tip; fade only the overlapping neighboring canopy
    # at the far right, never introduce a hard diagonal through a leaf.
    yy,xx=np.indices(green.shape)
    isolation=np.clip((yy-64)/8,0,1)
    m=Image.fromarray((green*(np.array(poly)>0)*isolation*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.6))
    # The trunk stays in the fixed layer, including the crown attachment.
    d=ImageDraw.Draw(m);px,py=row['pivot'];d.rectangle((px-6,py+10,px+6,300),fill=0)
    box=m.getbbox();assert box
    crown=src.copy();crown.putalpha(m);crown.crop(box).save(A/(row['id']+'.png'))
    row.update(image='../art/environment-sample/'+row['id']+'.png',rect=list(box),maxTipNativePixels=2.0)
    union=Image.fromarray(np.maximum(np.array(union),np.array(m)))
allowed=union.filter(ImageFilter.MaxFilter(17));d=ImageDraw.Draw(allowed)
for row in specs:
    px,py=row['pivot'];d.rectangle((px-6,py+10,px+6,300),fill=0)
d.rectangle((0,290,1024,960),fill=0)
d.rectangle((0,0,1024,63),fill=0)
# Clear only the actual extracted leaf pixels. The wider motion allowance
# must never erase neighboring, unextracted leaves into polygon-shaped sky.
back=Image.composite(plate,src,union);back.save(A/'stage-1-backing.png');allowed.save(A/'stage-1-allowed-mask.png')
manifest=dict(status='否定',installed=False,runtimeEnabled=False,reason='User identified a straight cut through overlapping leaves; both revised manual masks still reveal an internal cut. Keep original static art.',source='stage1 archived prefix1400 fixed scene; no actors',nativeScale=4,size=list(src.size),static='../art/environment-sample/stage-1-static.png',backing='../art/environment-sample/stage-1-backing.png',allowedMask='../art/environment-sample/stage-1-allowed-mask.png',crowns=specs)
(A/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(manifest,ensure_ascii=False))
