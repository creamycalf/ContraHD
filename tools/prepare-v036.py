from pathlib import Path
import shutil,json,re
R=Path(__file__).resolve().parents[1];V=R/'verification-v036-mobile';V.mkdir(exist_ok=True)
PC=R/'dist/ContraHD-PC-v036';shutil.copytree(R/'dist/ContraHD-PC-v035',PC,dirs_exist_ok=True);S=PC/'resources/app/game'
shutil.copy2(R/'pc-app/campaign-whole-v020.js',S/'pc-app/campaign-whole-v020.js')
p=R/'pc-app/index.html';s=p.read_text(encoding='utf-8').replace('v0.35 · 八关画面复查修正','v0.36 · 地图扭曲修正');p.write_text(s,encoding='utf-8');(S/'pc-app/index.html').write_text(s,encoding='utf-8')
p=PC/'resources/app/package.json';d=json.loads(p.read_text(encoding='utf-8'));d['version']='0.36.0';p.write_text(json.dumps(d,indent=2),encoding='utf-8')
note=(R/'tools/NOTE_V036.md').read_text(encoding='utf-8')
for name in ['AGENTS.md','HANDOFF.md']:
 p=R/name;t=p.read_text(encoding='utf-8')
 if '## v036 全关地图非线性扭曲修正' not in t:p.write_text(t+'\n\n'+note,encoding='utf-8')
 shutil.copy2(p,S/name)
for f in [R/'verification-v036',V]:f.mkdir(exist_ok=True);(f/'HANDOFF.md').write_text(note,encoding='utf-8')
for name in ['先读我.txt','本次测试.txt']:(PC/name).write_text('魂斗罗 HD v036 本地测试版\n运行 ContraHD.exe。\n\n'+note,encoding='utf-8')
T=R/'build-cache/mobile-v036-assets/www';shutil.copytree(R/'build-cache/mobile-v035-assets/www',T,dirs_exist_ok=True)
for folder in ['pc-app','playtest']:shutil.copytree(S/folder,T/folder,dirs_exist_ok=True)
p=T/'pc-app/index.html';s=(R/'build-cache/mobile-v035-assets/www/pc-app/index.html').read_text(encoding='utf-8').replace('0.35','0.36').replace('八关画面复查修正','地图扭曲修正');p.write_text(s,encoding='utf-8')
for name in ['mobile.css','mobile.js','mobile-compat.js','mobile-worklet.js']:shutil.copy2(R/'mobile/web'/name,T/'pc-app'/name)
for name in ['AGENTS.md','HANDOFF.md']:shutil.copy2(R/name,T/name)
p=R/'mobile/android/app/build.gradle';s=p.read_text(encoding='utf-8');s=re.sub(r'versionCode \d+','versionCode 36',s);s=re.sub(r"versionName '[^']+'","versionName '0.36-99-mobile'",s);s=s.replace('mobile-v035-assets','mobile-v036-assets');p.write_text(s,encoding='utf-8')
for name in ['transform-mobile-v035.cjs','parity-mobile-v035.cjs','test-mobile-v035.cjs','test-mobile-v035-recovery.cjs','build-v035.py']:
 (R/'tools'/name.replace('v035','v036')).write_text((R/'tools'/name).read_text(encoding='utf-8').replace('v035','v036'),encoding='utf-8')
print('Prepared v036 source and mobile assets.',flush=True)
