from pathlib import Path
import shutil,sys
R=Path(__file__).resolve().parents[1]
P=R/'mobile/android-v129'
test='--test' in sys.argv
T=R/'build-cache'/('test135' if test else 'public135')/'www'
C=T/'pc-app'
def copy(src,dst):
 shutil.copytree(src,dst,dirs_exist_ok=True)
copy(R/'pc-app',C)
for name in ['vendor']:
 copy(R/'playtest'/name,T/'playtest'/name)
shutil.copy2(R/'playtest/jp-core.js',T/'playtest')
assert not (T/'local-game.nes').exists()
for f in (R/'art').iterdir():
 if not f.is_dir() or 'listening' in f.name or f.name in ['composition-upscale','structure-redraw','stage1-layered-redraw','v106-development']:continue
 copy(f,T/'art'/f.name)
for name in ['stage1-layered-redraw/runtime-r6','stage1-layered-redraw/cliff-v119']:
 copy(R/'art'/name,T/'art'/name)
for name in ['mobile-v076.js','touch129.js','android130.js','android131.js','touch129.css','mobile-compat.js','compat-v076.js']:
 shutil.copy2(R/'mobile/web'/name,C)
h=(C/'preview.html').read_text('utf8').replace('initial-scale=1','initial-scale=1,viewport-fit=cover,maximum-scale=1')
h=h.replace('</head>','<script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;</script><script src="mobile-compat.js"></script><script src="compat-v076.js"></script></head>')
h=h.replace('</body>','<script src="mobile-v076.js"></script><script src="touch129.js"></script><script src="android130.js"></script><script src="android131.js"></script><link rel="stylesheet" href="touch129.css"></body>')
if test:h=h.replace('<head>','<head><script>window.TEST135=true;</script>')
(C/'index.html').write_text(h,'utf8')

# PC tracks first, matching AAC exports for WebViews without an Ogg decoder.
import hashlib,json
manifest=json.loads((T/'art/v060-music/manifest.json').read_text('utf8'))
for track in [*manifest['tracks'],*manifest['cues'].values()]:
 src=T/'art/v060-music'/track['file']
 alt=R/'mobile/audio-v076'/src.with_suffix('.m4a').name
 assert hashlib.sha256(src.read_bytes()).hexdigest()==Path(str(alt)+'.source-sha256').read_text().strip(),src
 shutil.copy2(alt,src.with_suffix('.m4a'))
def patch(file,a,b):
 p=C/file
 s=p.read_text('utf8')
 assert s.count(a)==1,a
 p.write_text(s.replace(a,b),'utf8')
patch('music-v060.js',"""const response=await fetch('../art/v060-music/'+track.file);if(!response.ok)throw Error('Music unavailable '+key);
   const buffer=await audio.context.decodeAudioData(await response.arrayBuffer());""","""const decode=async file=>{
    const response=await fetch('../art/v060-music/'+file);
    if(!response.ok)throw Error('Music unavailable '+key);
    return audio.context.decodeAudioData(await response.arrayBuffer());
   };
   const buffer=await decode(track.file).catch(()=>decode(track.file.slice(0,-4)+'.m4a'));""")
patch('unified-wide-v088.js','rasterHeight=Math.max(240,','rasterHeight=Math.min(window.mobileHeight130||540,Math.max(240,')
patch('unified-wide-v088.js',',rasterWidth=Math.round', '),rasterWidth=Math.round')
patch('unified-wide-v088.js','displayHeight=Math.min(window.mobileHeight130||960,','displayHeight=Math.min(window.mobileHeight130||540,')
icon=R/'build-cache/icon130/drawable-nodpi/pc_icon.png'
icon.parent.mkdir(parents=True,exist_ok=True)
shutil.copy2(R/'art/v077-app-icon/icon-1024.png',icon)
patch('music-v060.js','if(!audio.context||!audio.node)return;this.attach();','if(!window.Sound131){if(!audio.context||!audio.node)return;this.attach();}else if(!audio.enabled)return;')
patch('music-v060.js','this.nativeGain.gain.setTargetAtTime((m[0x10a]||m[0x10b])?.72:.10','if(this.nativeGain)this.nativeGain.gain.setTargetAtTime((m[0x10a]||m[0x10b])?.72:.10')
patch('music-v060.js','this.nativeGain.gain.setTargetAtTime((m[0x10a]||m[0x10b])?.72:.24','if(this.nativeGain)this.nativeGain.gain.setTargetAtTime((m[0x10a]||m[0x10b])?.72:.24')
# Scale only the output surfaces. Keep every drawing command in logical coordinates.
patch('scene-stretch.js',"if(canvas.width!==w){canvas.width=w;canvas.height=960;}const x=canvas.getContext('2d');","const h=Math.min(960,window.mobileHeight130||540),rw=Math.round(w*h/960);if(canvas.width!==rw||canvas.height!==h){canvas.width=rw;canvas.height=h;}const x=canvas.getContext('2d');x.setTransform(rw/w,0,0,h/960,0,0);")
patch('projectile-visibility.js','w=out.width,stage=',"w=mode==='stretch'?window.sceneStretchAudit?.width||out.width:out.width,stage=")
patch('canopy-motion.js','if(layer.width!==out.width||layer.height!==960){layer.width=out.width;layer.height=960;}const x=layer.getContext(\'2d\');x.clearRect(0,0,layer.width,960);',"""const w=mode==='stretch'?window.sceneStretchAudit?.width||out.width:out.width;
 if(layer.width!==out.width||layer.height!==out.height){layer.width=out.width;layer.height=out.height;}const x=layer.getContext('2d');x.setTransform(out.width/w,0,0,out.height/960,0,0);x.clearRect(0,0,w,960);""")
patch('canopy-motion.js','||1:1,layer.width);','||1:1,w);')

for name in ['stage2-bulkhead','stage3-canyon-native','stage4-bulkhead']:
 rel=Path('art/v106-development/generated')/(name+'.png')
 (T/rel).parent.mkdir(parents=True,exist_ok=True)
 shutil.copy2(R/rel,T/rel)
