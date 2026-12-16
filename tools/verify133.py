from pathlib import Path
from zipfile import ZipFile
import json
root=Path(__file__).resolve().parents[1]
v=root/'verification-current'
out=v/'v133-review'
out.mkdir(exist_ok=True)
def read(name):
 return json.loads((v/f'v117-{name}-dev/report.json').read_text('utf8'))
with ZipFile(root/'dist/ContraHD-Android-v133-R1.apk') as apk:
 files=[p for p in (root/'build-cache/android133/www').rglob('*') if p.suffix in ['.js','.css','.html']]
 for p in files:
  assert apk.read('assets/'+p.relative_to(root/'build-cache/android133').as_posix())==p.read_bytes(),p
summary={'apkFiles':len(files)}
ref=read('pc133red')
for name in ['pc133A','pkg133A','mob133phoneA']:
 r=read(name)
 assert len(r)==4514 and r.keys()==ref.keys() and r['8-6300']['level']==8
 assert all(not x['gl'] and not x['trial']['failures'] for x in r.values())
 diff={j:sum(r[k][j]!=ref[k][j] for k in r) for j in ['level','pose','en','x','y','px117']}
 assert all(not diff[j] for j in ['level','pose','en','x','y'])
 summary[name]=dict(diff=diff,projection=r['1-900']['projection'])
r=read('mob133phonedirect')
assert r['speed']==[[True,60],[False,60]]
summary['clock']=r['speed']
(out/'results.json').write_text(json.dumps(summary,indent=2),'utf8')
html="""<!doctype html><meta charset=utf-8><title>v133 复测</title>
<style>body{background:#10171f;color:#eee;font:16px/1.7 system-ui;margin:4%}section{display:grid;grid-template-columns:1fr 1fr;gap:18px}img{width:100%}a{color:#87dedf}figure{margin:0}</style>
<h1>v133　宽屏和进门动作</h1><p>左侧为修复前的拉伸模式，右侧为 PC 候选包等比宽屏。点击图片放大。下方另附手机比例回放。均为桌面 Electron 测试。</p>
<a href="results.json">八关采样差异与时钟记录</a>"""
for key,title in [('2-1152','第二关通道地面'),('2-2112','第二关翻滚'),('4-1056','第四关翻滚'),('3-4520','第三关入口'),('1-900','第一关宽屏视野'),('4-960','第四关背身跑动')]:
 html+=f'<h2>{title}</h2><section>'
 for name in ['pc133red','pkg133A','mob133phoneA']:
  file=f'v117-{name}-dev/{key}.jpg'
  assert (v/file).exists(),file
  html+=f'<figure><a href="../{file}"><img src="../{file}"></a><figcaption>{name}　{key}</figcaption></figure>'
 html+='</section>'
(out/'index.html').write_text(html,'utf8')
print(summary)
