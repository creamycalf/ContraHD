"""Replay and performance comparison. No test-dependent runtime changes."""
import json,statistics,hashlib
from pathlib import Path
v=Path("verification-current")
out=v/"v126-r1-review"
out.mkdir(exist_ok=True)
def report(d):
    r=json.loads((v/d/"report.json").read_text(encoding="utf8"))
    assert not r.get("error"),r.get("error")
    return r
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
ref=report("v125b-pkg")
keys=[k for k in ref if k[0].isdigit()]
audit={}
html="""<meta charset=utf-8><title>v126 八关帧耗</title><style>body{font:16px system-ui;color:#e6eef2;background:#101b24;margin:4%}a{color:#efc791}table{border-collapse:collapse}td,th{padding:8px 16px;border-bottom:1px solid #394956;text-align:right}img{width:33%}</style><h1>八关连续回放</h1><a href="audit.json">实测数据</a><p>按游戏状态 4 统计实际推进的刷新。长帧指间隔超过 34 毫秒，单位为毫秒。转场另计。</p>"""
dev,pkg="v117-v126c-dev","v126a-pkg"
for d in [dev,pkg]:
    r=report(d)
    assert r["control"]["checkpoints"]==ref["control"]["checkpoints"]
    assert all(r[k]["frame"]==ref[k]["frame"] and r[k]["stats"]["tiles"]==ref[k]["stats"]["tiles"] and not r[k]["stats"]["gl"] for k in keys)
    audit[d]=dict(samples=len(keys),identicalJpeg=sum(sha(v/d/(k+".jpg"))==sha(v/"v125b-pkg"/(k+".jpg")) for k in keys))
for name in ["campaign-whole-v020.js","states-v072.js","flow-v058.js"]:
    assert sha(Path("pc-app")/name)==sha(Path("dist/ContraHD-PC-v126-R1-Review/resources/app/game/pc-app")/name)
for d in ["continuous125b-pkg","continuous126old-pkg","v117-continuous126base-dev","v117-continuous126c-dev","continuous126a-pkg","continuous126b-pkg","continuous126c-pkg"]:
    r=report(d)
    a=r["0"]
    assert a[-1][0]>=45750 and a[-1][7]==8
    trace=r.get("trace",{})
    assert not trace.get("err")
    info=audit[d]={"nonControlOver34":sum(x[1]>34 and x[11]!=4 for x in a),"uploads":trace.get("uploads"),"large":[x[:5] for x in trace.get("large",[]) if x[2]>10]}
    html+=f"<h2>{d}</h2><table><tr><th>关卡<th>样本<th>长帧<th>最慢<th>P99<th>绘制中位数<th>纹理上传峰值</tr>"
    for stage in range(1,9):
        rows=[x for x in a if x[7]==stage and x[11]==4]
        gaps=sorted(x[1] for x in rows)
        long=[x[0] for x in rows if x[1]>34]
        values=[stage,len(rows),len(long),max(gaps),gaps[int(len(rows)*.99)],statistics.median(x[3] for x in rows),max(x[6] for x in rows)]
        info[stage]=dict(zip(["stage","samples","over34","max","p99","medianDraw","peakUpload"],values))
        info[stage]["frames"]=long
        html+="<tr>"+"".join(f"<td>{round(x,1)}</td>" for x in values)+"</tr>"
    info["total"]=sum(info[i]["over34"] for i in range(1,9))
    print(d,info["total"],[info[i]["over34"] for i in range(1,9)],round(max(info[i]["max"] for i in range(1,9)),1))
    html+=f"</table><p>关内合计 {info['total']} 次，其他状态 {info['nonControlOver34']} 次。</p>"
html+="<h2>相邻两次独立包实测</h2><p>同一归档路线，每格依次显示长帧次数、最慢间隔和纹理上传峰值。此前两轮负载波动较大，保留全部结果供核对。</p><table><tr><th>关卡<th>v125 R2 复测<th>v126 R1 第三轮</tr>"
for i in range(1,9):
    html+=f"<tr><td>{i}</td>"
    for d in ["continuous126old-pkg","continuous126c-pkg"]:
        z=audit[d][i]
        html+=f"<td>{z['over34']} / {z['max']:.1f} / {z['peakUpload']:.1f}</td>"
    html+="</tr>"
html+="</table>"
html+="<h2>左为 v125，中为开发，右为 v126 独立包</h2>"
for k in ["1-00900","2-02340","3-03540","4-00900","5-01290","5-06330","6-00900","7-01800","8-03540"]:
    html+=f"<p>{k}</p>"+''.join(f'<a href="../{d}/{k}.jpg"><img src="../{d}/{k}.jpg"></a>' for d in ["v125b-pkg",dev,pkg])
(out/"index.html").write_text(html,encoding="utf8")
(out/"audit.json").write_text(json.dumps(audit,indent=2))
