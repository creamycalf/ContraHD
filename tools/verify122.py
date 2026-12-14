"""Compare both v122 replay paths and their independent real-time traces."""
import json
import numpy as np
from pathlib import Path
from statistics import median
v=Path('verification-current')
out=v/'v122-r4-review'
out.mkdir(exist_ok=True)
def report(d):
    r=json.loads((v/d/'report.json').read_text(encoding='utf8'))
    assert not r.get('error'),r.get('error')
    return r
def img(d,k):
    f=d+'/'+k+'.jpg'
    assert (v/f).is_file(),f
    return f'<a href="../{f}"><img loading="lazy" src="../{f}"></a>'
dev,pkg,old='v117-v122f-dev','v122f-pkg','v121b-pkg'
summary={}
html="""<!doctype html><meta charset=utf-8><title>v122 · 场景复查</title><style>body{background:#0c1621;color:#f8efdc;font:16px system-ui;max-width:1650px;margin:auto;padding:18px}section{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}img{width:100%}a{color:#8dd8ca}h2{margin-top:34px}</style><h1>v122 R4 · 场景与显示模式</h1><a href="audit.json">实测数据</a>"""
for d in ['v117-switch122v122f-dev','switch122v122f-pkg']:
    r=report(d)
    assert all(r['change']) and r['active'] and r['returned'] and r['back'] and r['restored']==r['saved']=='native'
    summary[d]=r
    html+=f'<h2>{d} · 高清 → 原版 → 高清</h2><section>'+''.join(img(d,k) for k in ['hd','native','restored-hd'])+'</section>'
ref=report(old)
for d in [dev,pkg]:
    r=report(d)
    keys=[k for k in ref if k[0].isdigit()]
    assert r['control']['checkpoints']==ref['control']['checkpoints']
    assert all(r[k]['frame']==ref[k]['frame'] and r[k]['stats']['gl']==0 and r[k]['stats']['tiles']==ref[k]['stats']['tiles'] for k in keys)
    cards={a['thanks']['card'] for a in r['ending'] if a.get('thanks') and a['thanks']['photos']==[256,960]}
    assert {'1-00900','3-03540','5-00840','7-04920'}<=cards
    summary[d]=dict(samples=len(keys),checkpoints=len(r['control']['checkpoints']),cards=sorted(cards))
for name,frames in [('要塞',['1-03180','1-03420','1-03630']),('基地',['2-00900','2-02340']),('瀑布',['3-01470','3-03540']),('雪原',['5-01290','5-02910','5-06330','5-06900']),('机库',['7-01500','7-01800','7-03300','7-04920','7-05400']),('异形巢穴',['8-01200','8-01380','8-01800','8-03450','8-03540','8-03630','8-03720']),('撤离',['film46281','film46731','film46761']),('片尾',['credits480','credits1440','credits2400','credits3600'])]:
    html+=f'<h2>{name} · 左为 v121，中为开发，右为独立包</h2>'
    for k in frames:
        html+=f'<p>{k}</p><section>'+''.join(img(d,k) for d in (old,dev,pkg))+'</section>'
(out/'index.html').write_text(html,encoding='utf8')
for d in ['v117-v122f-battle-dev','v122f-pkg-battle']:
    r=report(d)
    summary[d]={}
    for k in ['0','10100','11700']:
        rows=r[k]
        times=sorted(a[1] for a in rows[1:])
        summary[d][k]=dict(stage=rows[-1][7],samples=len(times),median=round(median(times),1),p99=round(times[int(len(times)*.99)],1),worst=round(times[-1],1),over34=sum(t>34 for t in times),frame=max(rows,key=lambda a:a[1])[0])
for d in ['v117-v122f-speed-normal-live-dev','v122f-pkg-speed-normal-live']:
    path=v/d/'live.json'
    if not path.is_file():continue
    r=json.loads(path.read_text())
    assert not r.get('error'),r.get('error')
    summary[d]={}
    for k in ['0','4','2','6']:
        if k not in r:continue
        active=[row for j,row in enumerate(r[k]) if j and row[0]!=r[k][j-1][0]]
        stamps=np.cumsum([row[1] for row in r[k]])
        idx=[j for j,row in enumerate(r[k]) if not j or row[0]!=r[k][j-1][0]]
        gaps=np.diff(stamps[idx])
        summary[d][int(k)+1]=dict(worst=round(float(max(gaps)),1),p99=round(float(np.percentile(gaps,99)),1),samples=len(active))
    if (v/d/'settings.jpg').exists():
        html+=f'<h2>{d}</h2><section>'+''.join(img(d,k) for k in ['settings','scene2','scene6'] if (v/d/(k+'.jpg')).is_file())+'</section>'
(out/'index.html').write_text(html,encoding='utf8')
d='v117-events122b-dev'
events=report(d)
poses=events['respawn']
assert len(poses)==40 and all((p[2]=='source-pose-hd')==p[3] for p in poses)
summary[d]=dict(frames=len(poses),visible=sum(p[3] for p in poses))
html+='<h2>开发补测 · 雪原复活连续 40 帧</h2><section>'+''.join(img(d,'respawn'+str(i)) for i in range(40))+'</section>'
for stage in [5,7,8]:
    html+=f'<h2>开发补测 · 第 {stage} 关每 30 帧</h2><section>'+''.join(img(d,k) for k in events if k.startswith(str(stage)+'-'))+'</section>'
(out/'index.html').write_text(html,encoding='utf8')
(out/'audit.json').write_text(json.dumps(summary,indent=2))
print(summary)
