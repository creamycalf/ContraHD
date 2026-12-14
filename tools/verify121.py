"""Compare actual stage-one end frames in both runtimes with the archived route."""
from pathlib import Path
from PIL import Image
import numpy as np
import json

root=Path('verification-current')
out=root/'v121-review'
out.mkdir(exist_ok=True)
dirs=['v120c-pkg','v117-v121b-dev','v121b-pkg']
frames=[3420,3180,3360,3480,3540,3600,3630,3660,3720,3780]
def image(path):
    assert (root/path).exists(),path
    return f'<a href="../{path}"><img src="../{path}"></a>'
def rgb(path):
    return np.asarray(Image.open(root/path).convert('RGB'),dtype=float)
html="""<!doctype html><meta charset=utf-8><title>第一关 · 要塞入口</title>
<style>body{background:#081820;color:#e7f4ed;font:16px system-ui;margin:3%}a{color:#91dfdb}section{display:grid;grid-template-columns:1fr 1fr;gap:12px}img{width:100%;display:block}article{position:relative}span{position:absolute;top:5%;left:5%;background:#091619df;padding:5px 12px}article:first-child img{aspect-ratio:16/9;image-rendering:pixelated}</style>
<h1>第一关 · 要塞入口</h1><p>点击画面打开原尺寸。原版背景不含角色。<a href="audit.json">验证数据</a> · <a href="../v121-user.png">用户截图</a></p>"""
audit={}
for frame in frames:
    k=f'1-{frame:05d}'
    html+=f'<h2>剧情第 {frame} 帧</h2><section>'
    for label,path in zip(['原版背景','v120 R3','开发预览','v121 R2 独立包'],[dirs[0]+'/'+k+'.png']+[d+'/'+k+'.jpg' for d in dirs]):
        html+=f'<article>{image(path)}<span>{label}</span></article>'
    html+='</section>'
    for d in dirs:
        assert (root/d/(k+'.png')).read_bytes()==(root/dirs[0]/(k+'.png')).read_bytes()
        a=rgb(d+'/'+k+'.jpg')
        edges=[]
        for x in [480,545,580,605,630,650]:
            r,g,b=a[456:490,x:x+6].mean(1).T
            hits=np.flatnonzero((g>100)&(g>1.35*b)&(g>r*.91))
            edges.append(int(hits[0]+456) if hits.size else None)
        audit.setdefault(d,{})[frame]={'grass_at_480_545_580_605_630_650':edges,'rail_luma':round(a[432:435,551:596].mean(),2)}
(out/'index.html').write_text(html,encoding='utf8')
user=rgb('v121-user.png')
errors={f:round(float(np.abs(user-rgb(f'{dirs[0]}/1-{f:05d}.jpg')).mean()),3) for f in frames}
audit['user_frame_mean_abs_error']=errors
assert min(errors,key=errors.get)==3420
for d in dirs[1:]:
    for frame in frames:
        # Only sample the last half-cell, clear of actor, muzzle flash and trees.
        grass=audit[d][frame]['grass_at_480_545_580_605_630_650'][-3:]
        assert all(abs(y-468)<=3 for y in grass),(frame,grass)
    for frame in (3420,3480,3630):
        assert audit[d][frame]['rail_luma']>100,(frame,d)
ref=json.loads((root/dirs[0]/'report.json').read_text())
for d in dirs[1:]:
    r=json.loads((root/d/'report.json').read_text())
    keys=[k for k in ref if k[0].isdigit()]
    assert not r.get('error') and r['control']['checkpoints']==ref['control']['checkpoints']
    assert all(r[k]['stats']['gl']==0 and r[k]['frame']==ref[k]['frame'] and r[k]['stats']['tiles']==ref[k]['stats']['tiles'] for k in keys)
    audit[d]['samples']=len(keys)
    audit[d]['checkpoints']=len(r['control']['checkpoints'])
for name in ['presentation-v111.js','scenery-v112.js','game-modern-v088.js']:
    p=Path('pc-app')/name
    assert p.read_bytes()==(Path('dist/ContraHD-PC-v121-R2-Review/resources/app/game')/p).read_bytes()
(out/'audit.json').write_text(json.dumps(audit,indent=2))
print([(d,audit[d][3420]) for d in dirs])
