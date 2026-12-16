"""Register original r6 images directly into the existing four-row atlas.

Never use the 240px review composite as the terrain texture. Keep the proven
fortress state triplet until the r9 material sample has matching damage states.
"""
from pathlib import Path
import json
import numpy as np
from PIL import Image

R = Path(__file__).resolve().parents[1]
P = R / 'art/stage1-layered-redraw/segments-r6'
O = R / 'art/stage1-layered-redraw/runtime-r6'
O.mkdir(exist_ok=True)
S = 4
plan = json.loads((P/'plan.json').read_text(encoding='utf8'))['segments']
layers = json.loads((P/'layers.json').read_text(encoding='utf8'))
sources = ['segment01-generated.png', 'segment02-generated.png', 'segment03-baseplate.png',
           'segment04-shore-corrected.png', 'segment05-corrected.png',
           'segment06-corrected.png', '../boss-grass-r9/candidate.png']
world = np.zeros((240*S, 3328*S, 3), dtype=np.uint8)
for n, part in enumerate(plan):
    left, _, right, _ = part['world']
    reg = json.loads((P/f'segment{n+1:02}-registration.json').read_text(encoding='utf8'))
    im = Image.open(P/sources[n]).convert('RGB')
    sx, sy = im.width/(right-left), im.height/240
    xs, ys, srcx, srcy = reg['targetX'], reg['targetNativeY'], reg['sourceXByRow'], reg['sourceNativeY']
    mesh = []
    for row in range(len(ys)-1):
        for col in range(len(xs)-1):
            mesh.append(((xs[col]*S, ys[row]*S, xs[col+1]*S, ys[row+1]*S),
                         (srcx[row][col]*sx, srcy[row]*sy, srcx[row+1][col]*sx, srcy[row+1]*sy,
                          srcx[row+1][col+1]*sx, srcy[row+1]*sy, srcx[row][col+1]*sx, srcy[row]*sy)))
    a = np.asarray(im.transform(((right-left)*S, 240*S), Image.Transform.MESH, mesh, Image.Resampling.BICUBIC))
    if n:
        cut = layers['seams'][n-1]['worldX']
        xx = np.arange(left*S, right*S)[None, :, None]
        half = np.where(np.arange(240*S)[:, None, None] < 64*S, min(48, cut-left)*S, 8*S)
        w = np.clip((xx-cut*S+half)/(2*half), 0, 1)
        w[:, plan[n-1]['world'][2]*S-left*S:] = 1
        a = np.rint(world[:,left*S:right*S]*(1-w)+a*w).astype('uint8')
    world[:,left*S:right*S] = a
full = Image.fromarray(world).convert('RGBA')
for crown in layers['crowns']:
    im = Image.open(P/crown['file']).convert('RGBA')
    full.alpha_composite(im.resize(tuple(v*S for v in crown['nativeSize']), Image.Resampling.LANCZOS), tuple(v*S for v in crown['position']))
arr = np.asarray(full.convert('RGB'))
packed = Image.new('RGB', (960*S, 960*S))
for row in range(4):
    xx = np.clip(np.arange(960*S)+(row*832-64)*S, 0, 3328*S-1)
    packed.paste(Image.fromarray(arr[:,xx]), (0,row*240*S))
# Preserve intact/clean/destroyed fortress together, including its native join.
old = Image.open(R/'art/v038-unified/stage-1-clean.png').convert('RGB').resize(packed.size, Image.Resampling.LANCZOS)
start = (3200-3*832+64)*S
packed.paste(old.crop((start,720*S,960*S,960*S)), (start,720*S))
master_old = Image.open(R/'art/v038-unified/stage-1-master.png').convert('RGB').resize(packed.size, Image.Resampling.LANCZOS)
# Generated panels are scenery only: replace the complete native mechanism
# neighbourhood with its proven clean backing, leaving live actors to the core.
campaign = json.loads((R/'art/v018-worlds/campaign.json').read_text())['stages'][0]
policies = json.loads((R/'art/v033-campaign/layers.json').read_text())['configs']
mask = np.zeros((960*S,960*S),dtype=np.float32)
for page in campaign['screens']:
    ids = policies.get(str(page['config']),{}).get('ids',[])
    for index, tile in enumerate(page['supertiles']):
        if tile not in ids: continue
        wx=page['index']*256+(index%8)*32; wy=16+(index//8)*32
        for row in range(4):
            px=wx-row*832+64; py=row*240+wy
            l,t,r,b=max(0,(px-12)*S),max(row*240*S,(py-12)*S),min(960*S,(px+44)*S),min((row+1)*240*S,(py+44)*S)
            if r<=l or b<=t: continue
            yy,xx=np.mgrid[t:b,l:r]
            weight=np.clip(np.minimum.reduce([(xx-(px-12)*S)/(8*S),((px+44)*S-xx)/(8*S),(yy-(py-12)*S)/(8*S),((py+44)*S-yy)/(8*S)]),0,1)
            mask[t:b,l:r]=np.maximum(mask[t:b,l:r],weight)
mask[720*S:,start:]=1
w=mask[:,:,None]
base=np.asarray(packed).astype(float)
master=Image.fromarray(np.rint(base*(1-w)+np.asarray(master_old)*w).astype('uint8'))
packed=Image.fromarray(np.rint(base*(1-w)+np.asarray(old)*w).astype('uint8'))
master.save(O/'master.webp',quality=98)
chunks=[]
for y in range(0, packed.height, 2048):
    for x in range(0, packed.width, 2048):
        box=[x,y,min(x+2048,packed.width),min(y+2048,packed.height)]
        name=f'{x}-{y}.webp';packed.crop(box).save(O/name,quality=98)
        chunks.append(dict(file=name,box=box))
(O/'manifest.json').write_text(json.dumps(dict(stage=1,width=packed.width,height=packed.height,chunks=chunks,
    source=sources,originalFile='master.webp',fortressPreservedFromWorldX=3200,notes='4x runtime sampling grid; source detail density varies, not certified 4.5x'),ensure_ascii=False,indent=2),encoding='utf8')
packed.resize((960,960),Image.Resampling.LANCZOS).save(O/'atlas-review.png')
print('Prepared stage 1:', packed.size, len(chunks), 'chunks')
