"""Stage8 brown/pink terrain silhouette against purple empty space.

Colour separation is fixed from the source palette. Fill enclosed surface
texture holes; retain all gaps connected to the image border. No alignment or
candidate blending is applied. Does not certify dynamic objects or Boss art.
"""
from pathlib import Path
from collections import deque
import json,importlib.util
import numpy as np
from PIL import Image,ImageFilter
R=Path(__file__).resolve().parents[1];A=R/'art/composition-upscale/stage-8/tiles'
spec=importlib.util.spec_from_file_location('legacy',R/'tools/check-composition-upscale.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
def outline(im):
    rgb=np.asarray(im.convert('RGB').filter(ImageFilter.GaussianBlur(.8)),float)
    fg=(rgb[:,:,0]>rgb[:,:,2]*1.15)&(rgb[:,:,0]>rgb[:,:,1]*1.05)&(rgb[:,:,0]>25)
    h,w=fg.shape;external=np.zeros_like(fg);q=deque()
    for y,x in [(0,x) for x in range(w)]+[(h-1,x) for x in range(w)]+[(y,0) for y in range(h)]+[(y,w-1) for y in range(h)]:
        if not fg[y,x] and not external[y,x]:external[y,x]=True;q.append((y,x))
    while q:
        y,x=q.popleft()
        for ny,nx in [(y-1,x),(y+1,x),(y,x-1),(y,x+1)]:
            if 0<=ny<h and 0<=nx<w and not external[ny,nx] and not fg[ny,nx]:external[ny,nx]=True;q.append((ny,nx))
    solid=Image.fromarray((~external).astype('uint8')*255).filter(ImageFilter.GaussianBlur(.8))
    mask=np.asarray(solid)>127;eroded=np.asarray(Image.fromarray(mask.astype('uint8')*255).filter(ImageFilter.MinFilter(3)))>127
    edge=mask&~eroded;edge[:4]=False;edge[-4:]=False;edge[:,:4]=False;edge[:,-4:]=False
    return edge
rows=[];density=json.loads((A/'plan.json').read_text(encoding='utf8'))['sourcePixelsPerNative']
for tile in ['r2-c0','r2-c1','r2-c2']:
    source=Image.open(A/(tile+'-source.png')).convert('RGB');se=outline(source)
    for f in sorted(A.glob(tile+'-round*-*.png'))+sorted(A.glob(tile+'-policy085-*.png')):
        dst=Image.open(f).convert('RGB').resize(source.size,Image.Resampling.LANCZOS);de=outline(dst)
        distances=np.concatenate([m.distances(se,de),m.distances(de,se)])
        maximum=float(distances.max()/density) if len(distances) and np.isfinite(distances).all() else None
        row=dict(file=str(f.relative_to(R)).replace('\\','/'),maximumMainOutlineOffsetNative=maximum,passed=maximum is not None and maximum<=1,sourceEdgePixels=int(se.sum()),candidateEdgePixels=int(de.sum()),method=__doc__)
        rows.append(row);print(json.dumps(row))
(A.parent/'organic-outline-rejudge-085.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf8')
