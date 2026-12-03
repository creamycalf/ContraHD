from pathlib import Path
import shutil,json,re
R=Path(__file__).resolve().parents[1];V=R/'verification-v034-mobile';V.mkdir(exist_ok=True)
PC=R/'dist/ContraHD-PC-v034';shutil.copytree(R/'dist/ContraHD-PC-v033',PC,dirs_exist_ok=True)
S=PC/'resources/app/game'
for name in ['native-actors.js','campaign-actors-v011.js','campaign-whole-v020.js']:
 shutil.copy2(R/'pc-app'/name,S/'pc-app'/name)
p=R/'pc-app/index.html';index=p.read_text(encoding='utf-8');index=re.sub(r'v0\.31 · 选关高清加载修正','v0.34 · 第三关绘制修正',index);p.write_text(index,encoding='utf-8');(S/'pc-app/index.html').write_text(index,encoding='utf-8')
p=PC/'resources/app/package.json';d=json.loads(p.read_text(encoding='utf-8'));d['version']='0.34.0';p.write_text(json.dumps(d,indent=2),encoding='utf-8')
note=(R/'tools/NOTE_V034.md').read_text(encoding='utf-8')
for name in ['AGENTS.md','HANDOFF.md']:
 p=R/name;t=p.read_text(encoding='utf-8')
 if '## v034 第三关瀑布与移动平台修正' not in t:p.write_text(t+'\n\n'+note,encoding='utf-8')
 shutil.copy2(p,S/name)
for folder in [R/'verification-v034',V]:(folder/'HANDOFF.md').write_text(note,encoding='utf-8')
(PC/'先读我.txt').write_text('魂斗罗 HD v034 本地测试版\n运行 ContraHD.exe。\n\n'+note,encoding='utf-8')
T=R/'build-cache/mobile-v034-assets/www';shutil.copytree(R/'build-cache/mobile-v033-assets/www',T,dirs_exist_ok=True)
# Start from source JS, including the native core, before the one compatibility pass.
for folder in ['pc-app','playtest']:shutil.copytree(S/folder,T/folder,dirs_exist_ok=True)
index=(R/'build-cache/mobile-v033-assets/www/pc-app/index.html').read_text(encoding='utf-8').replace('0.33','0.34').replace('八关机关与地图整合','第三关绘制修正')
(T/'pc-app/index.html').write_text(index,encoding='utf-8')
for name in ['mobile.css','mobile.js','mobile-compat.js','mobile-worklet.js']:shutil.copy2(R/'mobile/web'/name,T/'pc-app'/name)
for name in ['AGENTS.md','HANDOFF.md']:shutil.copy2(R/name,T/name)
p=R/'mobile/android/app/build.gradle';s=p.read_text(encoding='utf-8');s=re.sub(r'versionCode \d+','versionCode 34',s);s=re.sub(r"versionName '[^']+'","versionName '0.34-99-mobile'",s);s=s.replace('mobile-v033-assets','mobile-v034-assets');p.write_text(s,encoding='utf-8')
for name in ['transform-mobile','parity-mobile','test-mobile','test-mobile-v033-recovery']:
 src=f'{name}-v033.cjs' if name!='test-mobile-v033-recovery' else name+'.cjs'
 dst=src.replace('v033','v034');(R/'tools'/dst).write_text((R/'tools'/src).read_text(encoding='utf-8').replace('v033','v034'),encoding='utf-8')
print('Prepared v034 PC and Android source assets, old releases retained.')
