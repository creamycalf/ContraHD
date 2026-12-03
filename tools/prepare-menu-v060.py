from pathlib import Path
import json
R=Path(__file__).resolve().parents[1];P=R/'pc-app'
for old,new in [('game-modern-v059.js','game-modern-v060.js'),('campaign-v059.js','campaign-v060.js')]:
 s=(P/old).read_text(encoding='utf8').replace('0.59.0','0.60.0').replace('v0.59','v0.60')
 (P/new).write_text(s,encoding='utf8')
s=(P/'campaign-v060.js').read_text(encoding='utf8')
s+='''
// The front end has no attract/demo timer. A title-screen tick is also blocked
// explicitly; native initialization remains allowed only during booting.
const menuNativeTick060=tick;
tick=function(){if(!started&&!booting)return;return menuNativeTick060();};
window.menuPolicy060={automaticDemo:false};
const finishMenuBoot060=boot059.finish;
boot059.finish=function(){finishMenuBoot060();queueMicrotask(()=>music048.update());};
'''
(P/'campaign-v060.js').write_text(s,encoding='utf8')
s=(P/'music-v058.js').read_text(encoding='utf8').replace('../art/v058-music/','../art/v060-music/')
s=s.replace("if(!started){this.title();return;}","if(!started){if(document.body.dataset.front==='loading'){this.stop();this.titleToken=null;return;}this.title();return;}")
(P/'music-v060.js').write_text(s,encoding='utf8')
s=(P/'boot-v059.js').read_text(encoding='utf8').replace('art/v059-ui/','art/v060-ui/')
(P/'boot-v060.js').write_text(s,encoding='utf8')
s=(P/'preview-v059.html').read_text(encoding='utf8')
for old,new in [('v0.59','v0.60'),('game-modern-v059.js','game-modern-v060.js'),('campaign-v059.js','campaign-v060.js'),('music-v058.js','music-v060.js'),('boot-v059.js','boot-v060.js')]:s=s.replace(old,new)
(P/'preview-v060.html').write_text(s,encoding='utf8')
(R/'pc-shell/main-v060.cjs').write_text((R/'pc-shell/main-v059.cjs').read_text(encoding='utf8'),encoding='utf8')
D=R/'art/v060-ui';D.mkdir(exist_ok=True);d=json.loads((R/'art/v059-ui/boot-plan.json').read_text())
for f in d['files']:
 for old,new in [('v059.js','v060.js'),('music-v058.js','music-v060.js'),('preview-v059.html','preview-v060.html')]:f['path']=f['path'].replace(old,new)
 p=R/f['path'].lstrip('/')
 if p.exists():f['bytes']=p.stat().st_size
(D/'boot-plan.json').write_text(json.dumps(d,separators=(',',':')),encoding='utf8')
print('Prepared v060; v059 campaign store and settings identity retained.')
