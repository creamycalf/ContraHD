from pathlib import Path
from zipfile import ZipFile
import json
root=Path(__file__).resolve().parents[1]
v=root/'verification-current'
out=v/'v132-review'
out.mkdir(exist_ok=True)
def folder(name):
 return v/f'v117-{name}-dev'
def read(name):
 return json.loads((folder(name)/'report.json').read_text('utf8'))
summary={}
with ZipFile(root/'dist/ContraHD-Android-v132-R1.apk') as apk:
 files=[p for p in (root/'build-cache/android132/www').rglob('*') if p.suffix in ['.js','.css','.html']]
 for p in files:
  assert apk.read('assets/'+p.relative_to(root/'build-cache/android132').as_posix())==p.read_bytes(),p
 summary['apkFiles']=len(files)
ref=read('mob132phoneD')
for name in ['mob132phoneD','pc132D','pkg132D']:
 r=read(name)
 assert len(r)==4514 and 'error' not in r and r.keys()==ref.keys()
 assert all(not row['gl'] and not row['trial']['failures'] for row in r.values())
 summary[name]={k:sum(row[k]!=ref[i][k] for i,row in r.items()) for k in ['x','y','frame','level','mem','origin117']}
 summary[name]['samples']=[sum(i.startswith(str(n)+'-') for i in r) for n in range(1,9)]
for name in ['mob132phonedirectE','pkgdirect132E']:
 r=read(name)
 assert r['speed']==[[True,60],[False,60]] and r['mix'][:2]==[[0,.8],[.7,0]]
 for n in ['5','6']:
  t=r[n]
  assert len(t)==200 and all(a[0]==int(n) and not a[3] for a in t) and t[-1][2]>800 and t[-1][1]-t[0][1]==2388
 summary[name]={k:r[k] for k in ['speed','mix']}
 summary[name]['scroll']=[r[n][-1][2] for n in ['5','6']]
(out/'results.json').write_text(json.dumps(summary,indent=2),'utf8')
html="""<!doctype html><meta charset=utf-8><title>v132 双端复测</title>
<style>body{background:#10171f;color:#eee;font:16px/1.7 system-ui;margin:4%}section{display:grid;grid-template-columns:1fr 1fr;gap:18px}img{width:100%}a{color:#87dedf}figure{margin:0}</style>
<h1>v132　雪地与能源区复测</h1>
<p>旧版 20∶9 回放最后记录为 5-972，随后报纹理超限。新版三组八关各采样 4514 次，未记录 WebGL 错误。第五、六关另各运行 2400 个逻辑步。手机版用桌面 Electron 加载打包资源，未连接手机，未测真机帧率与声音。</p>
<a href="results.json">采样统计与差异</a>　<a href="../v117-mobold132phone-dev/console.log">旧版报错</a>"""
for name in ['mob132phoneD','pc132D','pkg132D','mob132phonedirectE','pkgdirect132E']:
 html+=f'　<a href="../{folder(name).name}/report.json">{name}</a>'
for title,a,b in [
 ('第五关　旧版报错前与新版继续滚动（不同帧）','mobold132phone 5-900','mob132phoneD 5-1200'),
 ('手机比例　独立选关第五、六关','mob132phonedirectE direct5','mob132phonedirectE direct6'),
 ('第四关　PC 中央机关收起前后对照','pc132A 4-4512','pkg132D 4-4512'),
 ('第四关　发射时的 PC 与手机版','pkg132D 4-4536','mob132phoneD 4-4536'),
 ('第六关　手机比例出弹对照','mob132phoneA 6-876','mob132phoneD 6-876'),
 ('第三关　爆炸时的 PC 与手机版','pkg132D 3-4356','mob132phoneD 3-4356')]:
 html+=f'<h2>{title}</h2><section>'
 for desc in [a,b]:
  name,key=desc.split()
  p=folder(name)/(key+'.jpg')
  assert p.exists(),p
  html+=f'<figure><img src="../{p.relative_to(v).as_posix()}"><figcaption>{desc}</figcaption></figure>'
 html+='</section>'
(out/'index.html').write_text(html,'utf8')
print(summary['apkFiles'])
