"""Compare both v123 replay paths and their independent real-time traces."""
import json
from hashlib import sha256
from pathlib import Path
from statistics import median
v=Path('verification-current')
out=v/'v123-r1-review'
out.mkdir(exist_ok=True)
def report(d):
    r=json.loads((v/d/'report.json').read_text(encoding='utf8'))
    assert not r.get('error'),r.get('error')
    return r
def img(d,k):
    f=d+'/'+k+'.jpg'
    assert (v/f).is_file(),f
    return f'<a href="../{f}"><img loading="lazy" src="../{f}"></a>'
dev,pkg,old='v117-v123b-dev','v123b-pkg','v122f-pkg'
summary={}
html="""<!doctype html><meta charset=utf-8><title>v123 · 场景复查</title><style>body{background:#0c1621;color:#f8efdc;font:16px system-ui;max-width:1650px;margin:auto;padding:18px}section{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}img{width:100%}a{color:#8dd8ca}h2{margin-top:34px}</style><h1>v123 R1 · 机械臂与机库</h1><a href="audit.json">实测数据</a>"""
ref=report(old)
for d in [dev,pkg]:
    r=report(d)
    keys=[k for k in ref if k[0].isdigit()]
    assert r['control']['checkpoints']==ref['control']['checkpoints']
    assert all(r[k]['frame']==ref[k]['frame'] and r[k]['stats']['gl']==0 and r[k]['stats']['tiles']==ref[k]['stats']['tiles'] for k in keys)
    for key,state in [('7-04920',False),('7-05400',True)]:
        door=r[key]['stats']['door']
        assert door['material']=='full123' and door['open']==state
    cards={a['thanks']['card'] for a in r['ending'] if a.get('thanks') and a['thanks']['photos']==[256,960]}
    assert {'1-00900','3-03540','5-00840','7-04920'}<=cards
    summary[d]=dict(samples=len(keys),checkpoints=len(r['control']['checkpoints']),cards=sorted(cards))
for k,previous,title in [('3-03540','v117-v123align-dev','触手调色'),('7-04920','v117-v123test-dev','门框与管排'),('7-05400','v117-v123test-dev','门洞与平台')]:
    html+=f'<h2>{title} · 原版 / 修改前 / 独立包</h2><section>'+''.join(img(d,k) for d in ('v117-original122-dev',previous,pkg))+'</section>'
summary['sha256']={}
for file in ['pc-app/'+f+'.js' for f in ('ending-v077','flow-v058','scene-stretch','scenery-v112','states-v072')]+['art/scene-v123/hangar.png','art/ending-v123/7-04920.jpg','art/ending-v123/3-03540.jpg']:
    digest=sha256(Path(file).read_bytes()).hexdigest()
    assert digest==sha256((Path('dist/ContraHD-PC-v123-R1-Review/resources/app/game')/file).read_bytes()).hexdigest()
    summary['sha256'][file]=digest
for name,frames in [('要塞',['1-03180','1-03420','1-03630']),('基地',['2-00900','2-02340']),('瀑布',['3-01470','3-03540']),('雪原',['5-01290','5-02910','5-06330','5-06900']),('机库',['7-01500','7-01800','7-03300','7-04920','7-05400']),('异形巢穴',['8-01200','8-01380','8-01800','8-03450','8-03540','8-03630','8-03720']),('撤离',['film46281','film46731','film46761']),('片尾',['credits480','credits1440','credits2400','credits3600'])]:
    html+=f'<h2>{name} · 左为 v122，中为开发，右为独立包</h2>'
    for k in frames:
        html+=f'<p>{k}</p><section>'+''.join(img(d,k) for d in (old,dev,pkg))+'</section>'
(out/'index.html').write_text(html,encoding='utf8')
for d in ['v117-v123b-battle-dev','v123b-pkg-battle']:
    r=report(d)
    summary[d]={}
    for k in ['0','10100','11700']:
        rows=r[k]
        times=sorted(a[1] for a in rows[1:])
        summary[d][k]=dict(stage=rows[-1][7],samples=len(times),median=round(median(times),1),p99=round(times[int(len(times)*.99)],1),worst=round(times[-1],1),over34=sum(t>34 for t in times),frame=max(rows,key=lambda a:a[1])[0])
(out/'audit.json').write_text(json.dumps(summary,indent=2))
print(summary)
