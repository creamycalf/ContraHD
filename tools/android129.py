from pathlib import Path
import shutil
R=Path(__file__).resolve().parents[1]
P=R/'mobile/android-v129'
T=R/'build-cache/android129/www'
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
for name in ['mobile-v076.js','touch129.js','touch129.css','mobile-compat.js','compat-v076.js']:
 shutil.copy2(R/'mobile/web'/name,C)
h=(C/'preview.html').read_text('utf8').replace('initial-scale=1','initial-scale=1,viewport-fit=cover,maximum-scale=1')
h=h.replace('</head>','<script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;</script><script src="mobile-compat.js"></script><script src="compat-v076.js"></script></head>')
h=h.replace('</body>','<script src="mobile-v076.js"></script><script src="touch129.js"></script><link rel="stylesheet" href="touch129.css"></body>')
(C/'index.html').write_text(h,'utf8')

