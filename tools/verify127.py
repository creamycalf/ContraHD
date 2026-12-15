from pathlib import Path
import json
from PIL import Image
import numpy as np
v=Path("verification-current")
out=v/"v127-r1-review"
out.mkdir(exist_ok=True)
dirs=["v117-feet127old-dev","v117-feet127b-dev","feet127b-pkg"]
def read(d):
    r=json.loads((v/d/"report.json").read_text("utf8"))
    assert "error" not in r,r.get("error")
    return r
old,dev,pkg=map(read,dirs)
assert old.keys()==dev.keys()==pkg.keys()
all_rows=len(old)
old={k:a for k,a in old.items() if a["routine"]==dev[k]["routine"]==pkg[k]["routine"]==4 and a["level"]==int(k[0])}
for k,a in old.items():
    for f in ("frame","mem","px117","origin117","air","level"):
        assert a[f]==dev[k][f]==pkg[k][f],(k,f)
    assert dev[k]["feetAudit"]==pkg[k]["feetAudit"]
    if not a["feetAudit"]["standing"]:assert a["feetAudit"]==pkg[k]["feetAudit"]
audit={"total":all_rows,"samples":len(old),"changed":sum(old[k]["feetAudit"]!=pkg[k]["feetAudit"] for k in old),"boots":{}}
html="""<meta charset=utf-8><title>v127 站位对照</title><style>body{background:#101b22;color:#eee;font:16px system-ui;margin:3%}img{width:100%}section,header{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}header{position:sticky;top:0;background:#12232f;padding:12px}a{color:#ffda99}</style><h1>第五关雪地与第七关机库</h1><p>同一输入进度，点击查看原图。数字为 960 × 540 截图中的纵坐标，向下递增。<a href="audit.json">采样记录</a></p><header><b>修改前</b><b>开发预览</b><b>独立包</b></header>"""
for p in sorted((v/dirs[2]).glob("*-ground.jpg")):
    k=p.stem[:-7]
    x=round(pkg[k]["px117"]*3.75)
    y=round(pkg[k]["feetAudit"]["foot"]*2.25)
    boot=[]
    for d in dirs[1:]:
        def pixels(suffix):
            return np.array(Image.open(v/d/(k+suffix+".jpg")),dtype=int)
        delta=np.abs(pixels("")-pixels("-ground")).max(axis=2)
        yy,xx=np.where(delta[y-18:y+6,x-28:x+36]>45)
        boot.append(int(yy.max()+y-18))
    audit["boots"][k]=boot
    html+=f'<h3>{k}　靴底差分下沿 {boot[0]} / {boot[1]}　<a href="../{dirs[2]}/{p.name}">隐藏人物查看地面</a></h3><section>'
    for d in dirs:
        src=f"../{d}/{k}.jpg"
        html+=f'<a href="{src}"><img loading="lazy" src="{src}"></a>'
    html+="</section>"
print(audit)
ref=read("v126a-pkg")
keys=[k for k in ref if k[0].isdigit()]
for d in ["v117-v127b-dev","v127b-pkg"]:
    r=read(d)
    assert r["control"]["checkpoints"]==ref["control"]["checkpoints"]
    assert all(r[k]["frame"]==ref[k]["frame"] and r[k]["stats"]["tiles"]==ref[k]["stats"]["tiles"] and not r[k]["stats"]["gl"] for k in keys)
    audit[d]=len(keys)
print(len(keys))
(out/"index.html").write_text(html,"utf8")
(out/"audit.json").write_text(json.dumps(audit,indent=2),"utf8")
