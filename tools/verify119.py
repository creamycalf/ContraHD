"""Compare the archived campaign and practice routes with the v118 candidate."""
from pathlib import Path
import json,subprocess,hashlib
from PIL import Image
import numpy as np
v=Path('verification-current');out=v/'v119-review';out.mkdir(exist_ok=True)
def read(d):return json.loads((v/d/'report.json').read_text(encoding='utf8'))
alt=['v118b-pkg-alt','v117-v119b-alt-dev','v119b-pkg-alt']
main=['v118b-pkg','v117-v119b-dev','v119b-pkg']
def img(d,k):return f'<a href="../{d}/{k}.jpg"><img loading=lazy src="../{d}/{k}.jpg"></a>'
html="""<!doctype html><meta charset=utf-8><title>v119 · 第一关岩壁</title><style>body{background:#0a151b;color:#efe9d9;font:16px system-ui;max-width:1600px;margin:auto;padding:24px}div{display:grid;grid-template-columns:1fr 1fr;gap:12px}img,video{width:100%}a{color:#8dd8ca}h2{margin-top:40px}</style><h1>第一关 · 开场至要塞</h1><p>左侧为 v118 R2，右侧为 v119 R2。点击图片放大。<a href="../v117-user-rocks.png">用户原图</a> · <a href="audit.json">检查数据</a></p>"""
stats={}
for d in alt:
 assert read(d)['2820']['x']==2149
 x=np.asarray(Image.open(v/d/'alt-2820.jpg').convert('L'),float)
 def repeat(a,offset):
  a=a-a.mean()
  return round(float((a[:,offset:]*a[:,:-offset]).sum()/(a*a).sum()),4)
 stats[d]=[repeat(x[355:487,12:425],125),repeat(x[493:536,12:577],124)]
html+='<h2>新版同关对照 · 左为桥前，右为桥后</h2><div>'
for k in ['1-00180','1-02220','1-00900','1-01440','1-00540','1-02880']:
 html+=img(main[2],k)
html+='</div><h2>金属框处 · 左为 v118，右为 v119</h2>'
html+='<div>'+img(alt[0],'alt-2820')+img(alt[2],'alt-2820')+'</div><h2>同一段输入 · 30 帧无声回放</h2><div>'
exe=next((Path.home()/'AppData/Local/Microsoft/WinGet/Packages').glob('Gyan.FFmpeg*/**/ffmpeg.exe'),'ffmpeg')
for d in (alt[0],alt[2]):
 f=out/(d+'.mp4')
 if not f.exists():
  with subprocess.Popen([str(exe),'-n','-loglevel','error','-framerate','30','-f','image2pipe','-vcodec','mjpeg','-i','-','-c:v','libx264','-crf','15','-pix_fmt','yuv420p',str(f)],stdin=subprocess.PIPE) as proc:
   for n in range(2700,2893,2):proc.stdin.write((v/d/f'alt-{n}.jpg').read_bytes())
   proc.stdin.close()
  assert proc.returncode==0
 subprocess.run([str(exe),'-xerror','-loglevel','error','-i',str(f),'-f','null','-'],check=True)
 html+=f'<video controls muted loop src="{f.name}"></video>'
html+='</div><h2>开发与独立包 · 练习路线</h2>'
for k in ['alt-1800','alt-2550','alt-2820','alt-3342']:
 html+='<div>'+img(alt[1],k)+img(alt[2],k)+'</div>'
ref=read(main[0])
for d in main[1:]:
 r=read(d)
 assert not r.get('error') and r['control']['checkpoints']==ref['control']['checkpoints']
 keys=[k for k in r if k[0].isdigit()]
 assert all(r[k]['stats']['gl']==0 and ref[k]['frame']==r[k]['frame'] and ref[k]['stats']['tiles']==r[k]['stats']['tiles'] for k in keys)
 stats[d]=[len(keys),len(r['control']['checkpoints'])]
for k in keys:
 if k.startswith('1-') and int(k[2:])>=0:
  html+=f'<h2>剧情帧 {k} · 相机 {r[k]["stats"]["origin"]["x"]}</h2><div>'+img(main[0],k)+img(main[2],k)+'</div>'
asset=Path('art/stage1-layered-redraw/cliff-v119/cliff.png')
assert asset.read_bytes()==(Path('dist/ContraHD-PC-v119-R2-Review/resources/app/game')/asset).read_bytes()
stats['sha256']=hashlib.sha256(asset.read_bytes()).hexdigest()
(out/'index.html').write_text(html,encoding='utf8')
(out/'audit.json').write_text(json.dumps(stats,indent=2))
print(stats)
