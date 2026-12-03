from pathlib import Path
import shutil,json,re
R=Path(__file__).resolve().parents[1];V=R/'verification-v033-mobile';V.mkdir(exist_ok=True)
PC=R/'dist/ContraHD-PC-v033';shutil.copytree(R/'dist/ContraHD-PC-v032',PC,dirs_exist_ok=True,ignore=shutil.ignore_patterns('distant-scenery-v*.js'))
S=PC/'resources/app/game'
shutil.copytree(R/'pc-app',S/'pc-app',dirs_exist_ok=True,ignore=shutil.ignore_patterns('distant-scenery-v*.js'))
shutil.copytree(R/'art/v033-campaign',S/'art/v033-campaign',dirs_exist_ok=True)
index=(S/'pc-app/index.html').read_text(encoding='utf-8').replace('v0.31 · 选关高清加载修正','v0.33 · 八关机关与地图整合')
(S/'pc-app/index.html').write_text(index,encoding='utf-8')
p=PC/'resources/app/package.json';d=json.loads(p.read_text(encoding='utf-8'));d['version']='0.33.0';p.write_text(json.dumps(d,indent=2),encoding='utf-8')
note=(R/'tools/NOTE_V033.md').read_text(encoding='utf-8')
for name in ['AGENTS.md','HANDOFF.md']:
 p=R/name;t=p.read_text(encoding='utf-8');t='\n'.join(line for line in t.splitlines() if not line.startswith('????????'))+'\n'
 if '## v033 八关机关、BOSS 与地图整合' not in t:t+='\n\n'+note
 p.write_text(t,encoding='utf-8');shutil.copy2(p,S/name)
(R/'verification-v033/HANDOFF.md').write_text(note,encoding='utf-8');(V/'HANDOFF.md').write_text(note,encoding='utf-8')
(PC/'先读我.txt').write_text('魂斗罗HD v033 本地测试版\n运行 ContraHD.exe。\n\n'+note,encoding='utf-8')
T=R/'build-cache/mobile-v033-assets/www';T.mkdir(parents=True,exist_ok=True)
for folder in ['pc-app','playtest','art']:shutil.copytree(S/folder,T/folder,dirs_exist_ok=True,ignore=shutil.ignore_patterns('distant-scenery-v*.js'))
scripts=['mobile-compat.js']+re.findall(r'<script src="([^"]+)"',index)+['mobile.js']
index=re.sub(r'<script src="[^"]+"></script>','',index).replace('initial-scale=1','initial-scale=1,maximum-scale=1,viewport-fit=cover')
index=index.replace('</head>','<link rel="stylesheet" href="mobile.css"></head>').replace('v0.33 · 八关机关与地图整合','手机 v0.33 · 八关机关与地图整合')
index=index.replace('八关原版流程 · 高清美术开发预览','v0.33 · 八关高清整合测试 · 99 条生命')
index=index.replace('保留原版动作与地图布局。八关整图已接入，画面仍在复核；支持原版战役与各关练习。','左侧移动／瞄准，右侧射击、跳跃可同时按。八关机关、BOSS 与破坏贴图已统一整合，画面仍需复核。')
index=index.replace('</body>','<script>window.mobileScripts='+json.dumps(scripts)+';\n'+(R/'mobile/web/mobile-boot.js').read_text(encoding='utf-8')+'</script></body>')
(T/'pc-app/index.html').write_text(index,encoding='utf-8')
for name in ['mobile.css','mobile.js','mobile-compat.js','mobile-worklet.js']:shutil.copy2(R/'mobile/web'/name,T/'pc-app'/name)
shutil.copy2(PC/'resources/app/private/local-game.nes',T/'local-game.nes')
for name in ['AGENTS.md','HANDOFF.md']:shutil.copy2(R/name,T/name)
p=R/'mobile/android/app/build.gradle';s=p.read_text(encoding='utf-8');s=re.sub(r'versionCode \d+','versionCode 33',s);s=re.sub(r"versionName '[^']+'","versionName '0.33-99-mobile'",s);s=re.sub(r'mobile-v\d+-assets','mobile-v033-assets',s);p.write_text(s,encoding='utf-8')
for name in ['transform-mobile','parity-mobile','test-mobile']:
 s=(R/f'tools/{name}-v032.cjs').read_text(encoding='utf-8').replace('v032','v033');(R/f'tools/{name}-v033.cjs').write_text(s,encoding='utf-8')
print('Prepared PC and Android v033. Native core, gameplay and controls unchanged; old packages preserved.')
