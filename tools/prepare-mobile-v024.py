"""Stage a separate startup compatibility fix; preserve all older deliverables."""
from pathlib import Path
import hashlib
import json
import re
import shutil

ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT/'dist/ContraHD-PC-v021/resources/app/game'
TARGET=ROOT/'build-cache/mobile-v024-assets/www'
TARGET.mkdir(parents=True,exist_ok=True)
for folder in ['pc-app','playtest','art']:
    shutil.copytree(SOURCE/folder,TARGET/folder,dirs_exist_ok=True)
index=(SOURCE/'pc-app/index.html').read_text(encoding='utf-8')
scripts=['mobile-compat.js','mobile-assets.js']+re.findall(r'<script src="([^"]+)"',index)+['mobile.js']
index=re.sub(r'<script src="[^"]+"></script>','',index)
index=index.replace('initial-scale=1','initial-scale=1,maximum-scale=1,viewport-fit=cover')
index=index.replace('</head>','<link rel="stylesheet" href="mobile.css"></head>')
index=index.replace('v0.21 · 99 条生命通关测试版','手机 v0.24 · 启动修正版 · 99 条生命')
index=index.replace('八关原版流程 · 高清美术开发预览','八关高清预览 · 99 条生命 · 横屏触控')
index=index.replace('保留原版动作与地图布局。八关整图已接入，画面仍在复核；支持原版战役与各关练习。','左侧方向盘移动／瞄准，右侧射击、跳跃可同时按。资源准备完成后即可开始，声音不会阻塞游戏。')
for name in ['new-game','practice','load']:
    index=index.replace('id="'+name+'"','id="'+name+'" disabled')
index=index.replace('<div class="menu-actions">','<p id="mobile-start-status" role="status" style="color:#f3d092;font-size:13px;line-height:1.5;overflow-wrap:anywhere">?????????</p><div class="menu-actions">')
index=index.replace('<p class="small" id="loading">','<button id="mobile-reload" hidden>重新加载</button><p class="small" id="loading">')
boot=(ROOT/'mobile/web/mobile-boot.js').read_text(encoding='utf-8')
index=index.replace('</body>','<script>window.mobileScripts='+json.dumps(scripts)+';\n'+boot+'</script></body>')
(TARGET/'pc-app/index.html').write_text(index,encoding='utf-8')
for name in ['mobile.css','mobile.js','mobile-compat.js','mobile-worklet.js','mobile-assets.js']:
    shutil.copy2(ROOT/'mobile/web'/name,TARGET/'pc-app'/name)
shutil.copy2(ROOT/'mobile/web/mobile-audio.js',TARGET/'pc-app/audio.js')
rom=ROOT/'dist/ContraHD-PC-v021/resources/app/private/local-game.nes'
assert hashlib.sha1(rom.read_bytes()).hexdigest()=='376836361f404c815d404e1d5903d5d11f4eff0e'
shutil.copy2(rom,TARGET/'local-game.nes')
out=ROOT/'verification-v024-mobile';out.mkdir(exist_ok=True)
for file in (TARGET/'art').rglob('*'):
    if file.is_file():assert file.read_bytes()==(SOURCE/file.relative_to(TARGET)).read_bytes(),file
print('v024 staged; artwork identical to PC v021')
