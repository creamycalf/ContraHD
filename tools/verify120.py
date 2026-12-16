"""Compare the archived campaign and practice routes with the v120 candidate."""
from pathlib import Path
import json,subprocess,hashlib
from PIL import Image
import numpy as np
v=Path('verification-current');out=v/'v120-review';out.mkdir(exist_ok=True)
def read(d):return json.loads((v/d/'report.json').read_text(encoding='utf8'))
alt=['v119b-pkg-alt','v117-v120c-alt-dev','v120c-pkg-alt']
main=['v119b-pkg','v117-v120c-dev','v120c-pkg']
def img(d,k):return f'<a href="../{d}/{k}.jpg"><img loading=lazy src="../{d}/{k}.jpg"></a>'
html="""<!doctype html><meta charset=utf-8><title>v120 · 第一关岩壁</title><style>body{background:#0a151b;color:#efe9d9;font:16px system-ui;max-width:1600px;margin:auto;padding:24px}div{display:grid;grid-template-columns:1fr 1fr;gap:12px}img,video{width:100%}a{color:#8dd8ca}h2{margin-top:40px}</style><h1>第一关 · 开场至要塞</h1><p>四列从左至右依次为原版背景、v119 R2、v120 R3 独立包和开发预览。点击图片放大。<a href="../v117-user-rocks.png">用户原图</a> · <a href="audit.json">检查数据</a></p>"""

pages=json.loads(Path('art/v018-worlds/campaign.json').read_text())['stages'][0]['screens']
cols=[page['supertiles'][i::8] for page in pages for i in range(8)]
gaps=[i*32 for i,c in enumerate(cols) if set(c[2:])=={40}]
assert gaps==[2304,2560,2816,2912]
stats={'forest':gaps,'columns':len(cols)}
def compare(k):
 origin=read(main[2])[k]['stats']['origin']['x']
 for d in main[1:]:
  assert (v/d/(k+'.png')).read_bytes()==(v/main[0]/(k+'.png')).read_bytes()
 return f'<h2>{k} · x={origin}</h2><div class="series"><img loading=lazy style="image-rendering:pixelated;aspect-ratio:16/9" src="../{main[2]}/{k}.png">'+img(main[0],k)+img(main[2],k)+img(main[1],k)+'</div>'
html+='<style>.series{grid-template-columns:1fr 1fr 1fr 1fr}</style><p>重点位置</p>'
for k in ['1-02340','1-02580','1-02880','1-03060','1-00900']:
 html+=compare(k)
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
html+='</div><h2>金属框处 · 左为 v119，右为 v120</h2>'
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
for k in ['alt-1830','alt-2550','alt-2820','alt-3342']:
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
  html+=compare(k)
stats['stage1_frames']=sum(k.startswith('1-') for k in keys)
for d in main:
 results={}
 for gap,k in zip(gaps,['1-02340','1-02580','1-02880','1-02880']):
  start=round((gap-ref[k]['stats']['origin']['x'])*960/256)
  patch=np.asarray(Image.open(v/d/(k+'.jpg')),float)[500:535,start+16:start+104]
  results[gap]=round(float((patch[:,:,1:3].mean(2)-patch[:,:,0]).mean()),2)
 stats[d+'-forest-cyan-minus-red']=results
 for k in ['1-00900','1-01020','1-03060']:
  start=0 if k!='1-03060' else 160
  patch=np.asarray(Image.open(v/d/(k+'.jpg')),float)[505:535,start:820]
  stats[d+'-blue-minus-red-'+k]=round(float((patch[:,:,2]-patch[:,:,0]).mean()),2)
code=Path('pc-app/presentation-v111.js')
assert code.read_text()==(Path('dist/ContraHD-PC-v120-R3-Review/resources/app/game')/code).read_text()
asset=Path('art/stage1-layered-redraw/cliff-v119/cliff.png')
assert asset.read_bytes()==(Path('dist/ContraHD-PC-v120-R3-Review/resources/app/game')/asset).read_bytes()
stats['sha256']=hashlib.sha256(asset.read_bytes()).hexdigest()
(out/'index.html').write_text(html,encoding='utf8')
(out/'audit.json').write_text(json.dumps(stats,indent=2))
print(stats)

import re
assert all((out/link).is_file() for link in re.findall(r'(?:src|href)="([^"]+)"',html))
