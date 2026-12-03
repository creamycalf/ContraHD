from pathlib import Path
import json,re,shutil,hashlib
ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT/'dist/ContraHD-PC-v026/resources/app/game'
TARGET=ROOT/'build-cache/mobile-v026-assets/www'
TARGET.mkdir(parents=True,exist_ok=True)
for folder in ['pc-app','playtest','art']:shutil.copytree(SOURCE/folder,TARGET/folder,dirs_exist_ok=True)
index=(SOURCE/'pc-app/index.html').read_text(encoding='utf-8')
scripts=['mobile-compat.js']+re.findall(r'<script src="([^"]+)"',index)+['mobile.js']
index=re.sub(r'<script src="[^"]+"></script>','',index)
index=index.replace('initial-scale=1','initial-scale=1,maximum-scale=1,viewport-fit=cover')
index=index.replace('</head>','<link rel="stylesheet" href="mobile.css"></head>')
index=index.replace('v0.26 · 启动修正与环境动态 · 99 条生命','手机 v0.26 · 启动修正与环境动态 · 99 条生命')
index=index.replace('八关原版流程 · 高清美术开发预览','横屏触控 · 99 条生命 · 环境动态可关闭')
index=index.replace('保留原版动作与地图布局。八关整图已接入，画面仍在复核；支持原版战役与各关练习。','左侧移动／瞄准，右侧射击、跳跃可同时按。高清资源出错时可兼容启动，不再锁住全部入口。')
boot=(ROOT/'mobile/web/mobile-boot.js').read_text(encoding='utf-8')
index=index.replace('</body>','<script>window.mobileScripts='+json.dumps(scripts)+';\n'+boot+'</script></body>')
(TARGET/'pc-app/index.html').write_text(index,encoding='utf-8')
for name in ['mobile.css','mobile.js','mobile-compat.js','mobile-worklet.js']:
    shutil.copy2(ROOT/'mobile/web'/name,TARGET/'pc-app'/name)
rom=ROOT/'dist/ContraHD-PC-v026/resources/app/private/local-game.nes'
assert hashlib.sha1(rom.read_bytes()).hexdigest()=='376836361f404c815d404e1d5903d5d11f4eff0e'
shutil.copy2(rom,TARGET/'local-game.nes')
(ROOT/'verification-v026-mobile').mkdir(exist_ok=True)
print('Mobile v026 staged')
