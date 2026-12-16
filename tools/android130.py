from pathlib import Path
import shutil
R=Path(__file__).resolve().parents[1]
P=R/'mobile/android-v129'
T=R/'build-cache/android130/www'
C=T/'pc-app'
def copy(src,dst):
 shutil.copytree(src,dst,dirs_exist_ok=True)
copy(R/'pc-app',C)
for name in ['vendor']:
 copy(R/'playtest'/name,T/'playtest'/name)
shutil.copy2(R/'playtest/jp-core.js',T/'playtest')
shutil.copy2(R/'private/local-game.nes',T/'local-game.nes')
for f in (R/'art').iterdir():
 if not f.is_dir() or 'listening' in f.name or f.name in ['composition-upscale','structure-redraw','stage1-layered-redraw','v106-development']:continue
 copy(f,T/'art'/f.name)
for name in ['stage1-layered-redraw/runtime-r6','stage1-layered-redraw/cliff-v119']:
 copy(R/'art'/name,T/'art'/name)
for name in ['mobile-v076.js','touch129.js','android130.js','touch129.css','mobile-compat.js','compat-v076.js']:
 shutil.copy2(R/'mobile/web'/name,C)
h=(C/'preview.html').read_text('utf8').replace('initial-scale=1','initial-scale=1,viewport-fit=cover,maximum-scale=1')
h=h.replace('</head>','<script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;</script><script src="mobile-compat.js"></script><script src="compat-v076.js"></script></head>')
h=h.replace('</body>','<script src="mobile-v076.js"></script><script src="touch129.js"></script><script src="android130.js"></script><link rel="stylesheet" href="touch129.css"></body>')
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
patch('unified-wide-v088.js','displayHeight=Math.min(960,','displayHeight=Math.min(window.mobileHeight130||540,')
icon=R/'build-cache/icon130/drawable-nodpi/pc_icon.png'
icon.parent.mkdir(parents=True,exist_ok=True)
shutil.copy2(R/'art/v077-app-icon/icon-1024.png',icon)
