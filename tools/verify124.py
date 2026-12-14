"""Compare both v124 replay paths and their independent real-time traces."""
import json
from hashlib import sha256
from pathlib import Path
from statistics import median
v=Path('verification-current')
out=v/'v124-r4-review'
out.mkdir(exist_ok=True)
def report(d):
    r=json.loads((v/d/'report.json').read_text(encoding='utf8'))
    assert not r.get('error'),r.get('error')
    return r
def img(d,k):
    f=d+'/'+k+'.jpg'
    assert (v/f).is_file(),f
    return f'<a href="../{f}"><img loading="lazy" src="../{f}"></a>'
dev,pkg,old='v117-v124f-dev','v124f-pkg','v123b-pkg'
summary={}
html="""<!doctype html><meta charset=utf-8><title>v124 · 场景复查</title><style>body{background:#0c1621;color:#f8efdc;font:16px system-ui;max-width:1650px;margin:auto;padding:18px}section{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}img{width:100%}a{color:#8dd8ca}h2{margin-top:34px}</style><h1>v124 R4 · 四项修复</h1><a href="audit.json">实测数据</a>"""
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
    counts=[]
    for data in (ref,r):
        missing=0
        for k,entry in data.items():
            if not k.startswith('8-') or entry['origin117']['x']!=2560:continue
            state=entry['stats']['states']
            for x in (160,192):
                pattern=entry['stats']['tiles'][-2][(x-64)//8:(x-64)//8+4]
                expected={(246,76,144,177):110,(245,157,148,149):111}.get(tuple(pattern))
                if not expected and pattern!=[0]*4:continue
                poses=[c['id'] for c in state['wallMouths'] if c['x']==x and c['y']==176]
                missing+=poses!=([expected] if expected else [])
        counts.append(missing)
    assert counts[-1]==0,counts
    summary[d]['mouthMismatchBeforeAfter']=counts
    summary[d]['snow']={k:v['feetAudit']['foot'] for k,v in r.items() if k.startswith('5-') and v['feetAudit']['standing']}
for k,previous,title in [('5-01290',old,'雪面'),('7-01800',old,'刺墙消失'),('8-03540',old,'底部孵化器')]:
    html+=f'<h2>{title} · 原版 / 修改前 / 独立包</h2><section>'+''.join(img(d,k) for d in ('v117-original122-dev',previous,pkg))+'</section>'
summary['sha256']={}
for file in ['pc-app/'+f+'.js' for f in ('campaign-actors-v011','game-modern-v088','visual-v075','states-v072','flow-v058')]+['art/scene-v123/hangar.png','art/ending-v123/7-04920.jpg','art/ending-v123/3-03540.jpg']:
    digest=sha256(Path(file).read_bytes()).hexdigest()
    assert digest==sha256((Path('dist/ContraHD-PC-v124-R4-Review/resources/app/game')/file).read_bytes()).hexdigest()
    summary['sha256'][file]=digest
for name,frames in [('要塞',['1-03180','1-03420','1-03630']),('基地',['2-00900','2-02340']),('瀑布',['3-01470','3-03540']),('雪原',['5-01290','5-02910','5-06330','5-06900']),('机库',['7-01500','7-01800','7-03300','7-04920','7-05400']),('异形巢穴',['8-01200','8-01380','8-01800','8-03450','8-03540','8-03630','8-03720']),('撤离',['film46281','film46731','film46761']),('片尾',['credits480','credits1440','credits2400','credits3600'])]:
    html+=f'<h2>{name} · 左为 v123，中为开发，右为独立包</h2>'
    for k in frames:
        html+=f'<p>{k}</p><section>'+''.join(img(d,k) for d in (old,dev,pkg))+'</section>'
(out/'index.html').write_text(html,encoding='utf8')
for d in ['v117-v124f-battle-dev','v124f-pkg-battle']:
    r=report(d)
    summary[d]={}
    for k in ['0','10100','11700']:
        rows=r[k]
        times=sorted(a[1] for a in rows[1:])
        summary[d][k]=dict(stage=rows[-1][7],samples=len(times),median=round(median(times),1),p99=round(times[int(len(times)*.99)],1),worst=round(times[-1],1),over34=sum(t>34 for t in times),frame=max(rows,key=lambda a:a[1])[0])
for variant in ['events124g','baseline124g']:
    d='v117-'+variant+'-dev'
    data=report(d)
    assert all(sum(k.startswith(str(stage)+'-') for k in data)==count for stage,count in [(5,180),(7,270),(8,330)])
    feet=[row['feetAudit'] for key,row in data.items() if key.startswith('5-')]
    stands=[a for a in feet if a['standing'] and 'target' in a]
    assert stands and all(a['lift']==0 for a in feet if not a['standing'])
    spikes=[row['spike'] for key,row in data.items() if key.startswith('7-')]
    assert all(a['liveCHR'] for a in spikes)
    assert not spikes[0]['removedPixels'] and max(a['removedPixels'] for a in spikes)>9000
    checked=0
    for k,a in data.items():
        if not k.startswith('8-'):continue
        for x,t in zip((160,192),a['tiles']):
            pose={(246,76,144,177,133,131,128,162):110,(245,157,148,149,93,173,164,165):111}.get(tuple(t))
            if not pose and t[:4]!=[0]*4:continue
            seen=[c['id'] for c in a['mouths'] if c['y']==176 and c['x']==x]
            assert seen==([pose] if pose else []),(k,x,seen,pose)
            checked+=1
    summary[d]=dict(snow=180,spikes=270,boss=330,verifiedMouthStates=checked,standingPoses=len(stands),maxFootTargetError=max(abs(a["foot"]-a["target"]) for a in stands),maxErasure=max(a["removedPixels"] for a in spikes))
    html+=f'<h2>{variant} · 连续帧抽图</h2><section>'+''.join(img(d,k) for k in data if '-' in k and int(k.split('-')[1])%30==0)+'</section>'
    base=report('v117-'+variant+'-battle-dev')['5266']
    times=sorted(row[1] for row in base[1:])
    summary[d]['base2']=dict(samples=len(times),worst=max(times),p99=times[int(.99*len(times))],over34=sum(t>34 for t in times))
    rows=report('v117-'+variant+'-battle-dev')['8800']
    active=[row for row in rows if row[7]==3 and 10000<=row[0]<11180]
    assert len(active)>900
    times=sorted(row[1] for row in active)
    summary[d]['continuous3']=dict(samples=len(times),worst=max(times),p99=times[int(.99*len(times))],over34=sum(t>34 for t in times))
(out/'index.html').write_text(html,encoding='utf8')
(out/'audit.json').write_text(json.dumps(summary,indent=2))
print(summary)
