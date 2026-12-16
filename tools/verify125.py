"""Audit recorded campaign, gameplay intervals and source poses."""
import json
from pathlib import Path
v=Path("verification-current")
out=v/"v125-r2-review"
out.mkdir(exist_ok=True)
def read(d,f="report.json"):
    return json.loads((v/d/f).read_text(encoding="utf8"))
def photo(d,k):
    p=d+"/"+k+".jpg"
    assert (v/p).is_file()
    return f'<a href="../{p}"><img loading="lazy" width="100%" src="../{p}"></a>'
dev,pkg="v117-v125b-dev","v125b-pkg"
html='<meta charset=utf-8><style>body{color:#ebede0;background:#101c22;font:16px system-ui;margin:4%}section{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}a{color:#ffcf83}</style><h1>v125 R2 · 首页与片尾</h1><a href="audit.json">实测记录</a><section>'+''.join(photo(pkg,k) for k in ["home960","credits1440","credits2400"])+'</section>'
ref=read("v124f-pkg")
audit={}
for d in [dev,pkg]:
    r=read(d)
    assert all(0<bottom<=h and top>buttons and url=="https://github.com/creamycalf/ContraHD/issues" for url,top,bottom,h,buttons in read(d,"home.json"))
    assert r["control"]["checkpoints"]==ref["control"]["checkpoints"]
    keys=[k for k in ref if k[0].isdigit()]
    assert all(r[k]["frame"]==ref[k]["frame"] and r[k]["stats"]["tiles"]==ref[k]["stats"]["tiles"] and not r[k]["stats"]["gl"] for k in keys)
    cards={e["thanks"]["card"] for e in r["ending"] if e.get("thanks") and e["thanks"]["photos"]==[256,960]}
    assert {"1-00900","3-02340","7-00840","5-00840"}<=cards
    audit[d]=dict(frames=len(keys),cards=sorted(cards))
for d in ["v117-continuous125-dev","continuous125b-pkg"]:
    data=read(d)["0"]
    assert data[-1][0]>=45750
    audit[d]={}
    for i in range(1,9):
        rows=[x for x in data if x[7]==i and x[11]==4]
        gaps=sorted(x[1] for x in rows)
        poses=[x for x in rows if x[14] and x[16]!=None]
        audit[d][i]=dict(samples=len(rows),p99=round(gaps[int(len(rows)*.99)],1),maxMs=round(max(gaps),1),longFrames=[x[0] for x in rows if x[1]>34],standingHD=sum(x[14] and x[18]=="source-pose-hd" or False for x in rows),targets=len(poses),errorsOverOne=[x[0] for x in poses if abs(x[15]-x[16])>1])
    print(d,[(i,len(a["longFrames"]),a["maxMs"],a["errorsOverOne"]) for i,a in audit[d].items()])
for i in range(1,9):
    html+=f'<h2>第 {i} 关 · 原版 / 开发 / 独立包</h2>'
    for k in keys:
        if k.startswith(str(i)+"-") and r[k]["feetAudit"]["standing"] and r[k]["player"]=="source-pose-hd":
            html+=f'<p>{k}</p><section>'+''.join(photo(d,k) for d in ["v117-original122-dev",dev,pkg])+'</section>'
(out/"index.html").write_text(html,encoding="utf8")
(out/"audit.json").write_text(json.dumps(audit,indent=2))
