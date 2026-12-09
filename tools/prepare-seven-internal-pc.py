"""Unique internal executable for measurements; never creates a Release or ZIP."""
from pathlib import Path
from datetime import datetime
import hashlib,json,shutil
from release_seven_gates import runtime_hash

R=Path(__file__).resolve().parents[1]
source=R/'dist/ContraHD-PC-v106-Release'
name='ContraHD-PC-v107-Seven-Test-'+datetime.now().strftime('%Y%m%d-%H%M%S')
out=R/'verification-current'/name
assert source.is_dir() and not out.exists()
shutil.copytree(source,out)
shell=out/'resources/app';game=shell/'game'
for p in (R/'pc-app').iterdir():
    if p.is_file() and p.suffix in ['.js','.css']:
        shutil.copy2(p,game/'pc-app'/p.name)
shutil.copy2(R/'playtest/jp-core.js',game/'playtest/jp-core.js')
shutil.copy2(R/'playtest/vendor/jsnes.js',game/'playtest/vendor/jsnes.js')
html=(R/'pc-app/preview.html').read_text(encoding='utf8')
html=html.replace('<script src="boot-v063.js">','<script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;window.CONTRA_PC_FULL_ATLAS=true;</script><script src="boot-v063.js">')
for file in ['index.html','preview.html']:
    (game/'pc-app'/file).write_text(html,encoding='utf8')
for folder in ['environment-river','environment-waterfall']:
    shutil.copytree(R/'art'/folder,game/'art'/folder,dirs_exist_ok=True)
for file in ['river-highlights.png','waterfall-flow-b.png']:
    target=game/'art/v106-development/generated'/file
    target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(R/'art/v106-development/generated'/file,target)
main=(shell/'main.cjs').read_text(encoding='utf8').replace('ContraHD-PC-v106-Release',name).replace('v106 Release','v107 Seven Internal Test')
(shell/'main.cjs').write_text(main,encoding='utf8')
shutil.copy2(R/'tools/pc-performance-measure.cjs',shell/'widescreen-smoke.cjs')
pkg=json.loads((shell/'package.json').read_text(encoding='utf8'))
pkg['version']='0.107.0-seven-internal-test'
(shell/'package.json').write_text(json.dumps(pkg,indent=2),encoding='utf8')
(out/'先读我.txt').write_text('内部测量专用，七项验收未通过。不是可交付版。\n不压缩、不发布。旧包及旧存档保留，使用独立测试存档。\n',encoding='utf8')
# Historical package acceptance must not be mistaken for current evidence.
for file in ['验收摘要.json']:
    p=out/file
    if p.exists():p.rename(out/('历史包原有-'+file))
manifest={'scope':'Internal measurement only; seven gates remain pending','runtimeHash':runtime_hash(R),'created':datetime.now().strftime('%Y-%m-%d %H:%M'),'files':[]}
for p in sorted((game/'pc-app').iterdir()):
    if p.is_file():manifest['files'].append({'file':p.relative_to(out).as_posix(),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
(shell/'internal-source-manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf8')
print(out/'ContraHD.exe',flush=True)
