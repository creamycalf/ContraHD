from pathlib import Path
import shutil,json,re
R=Path(__file__).resolve().parents[1];V=R/'verification-v035-mobile';V.mkdir(exist_ok=True)
PC=R/'dist/ContraHD-PC-v035';shutil.copytree(R/'dist/ContraHD-PC-v034',PC,dirs_exist_ok=True);S=PC/'resources/app/game'
for name in ['campaign-actors-v020.js','campaign-whole-v020.js']:shutil.copy2(R/'pc-app'/name,S/'pc-app'/name)
shutil.copytree(R/'art/v035-audit',S/'art/v035-audit',dirs_exist_ok=True)
p=R/'pc-app/index.html';index=p.read_text(encoding='utf-8').replace('v0.34 · 第三关绘制修正','v0.35 · 八关画面复查修正');p.write_text(index,encoding='utf-8');(S/'pc-app/index.html').write_text(index,encoding='utf-8')
p=PC/'resources/app/package.json';d=json.loads(p.read_text(encoding='utf-8'));d['version']='0.35.0';p.write_text(json.dumps(d,indent=2),encoding='utf-8')
note=(R/'tools/NOTE_V035.md').read_text(encoding='utf-8')
for name in ['AGENTS.md','HANDOFF.md']:
 p=R/name;t=p.read_text(encoding='utf-8')
 if '## v035 八关画面复查与补漏' not in t:p.write_text(t+'\n\n'+note,encoding='utf-8')
 shutil.copy2(p,S/name)
for folder in [R/'verification-v035',V]:(folder/'HANDOFF.md').write_text(note,encoding='utf-8')
for name in ['先读我.txt','本次测试.txt']:(PC/name).write_text('魂斗罗 HD v035 本地测试版\n运行 ContraHD.exe。\n\n'+note,encoding='utf-8')
T=R/'build-cache/mobile-v035-assets/www';shutil.copytree(R/'build-cache/mobile-v034-assets/www',T,dirs_exist_ok=True)
for folder in ['pc-app','playtest']:shutil.copytree(S/folder,T/folder,dirs_exist_ok=True)
shutil.copytree(S/'art/v035-audit',T/'art/v035-audit',dirs_exist_ok=True)
index=(R/'build-cache/mobile-v034-assets/www/pc-app/index.html').read_text(encoding='utf-8').replace('0.34','0.35').replace('第三关绘制修正','八关画面复查修正')
(T/'pc-app/index.html').write_text(index,encoding='utf-8')
for name in ['mobile.css','mobile.js','mobile-compat.js','mobile-worklet.js']:shutil.copy2(R/'mobile/web'/name,T/'pc-app'/name)
for name in ['AGENTS.md','HANDOFF.md']:shutil.copy2(R/name,T/name)
p=R/'mobile/android/app/build.gradle';s=p.read_text(encoding='utf-8');s=re.sub(r'versionCode \d+','versionCode 35',s);s=re.sub(r"versionName '[^']+'","versionName '0.35-99-mobile'",s);s=s.replace('mobile-v034-assets','mobile-v035-assets');p.write_text(s,encoding='utf-8')
for src in ['transform-mobile-v034.cjs','parity-mobile-v034.cjs','test-mobile-v034.cjs','test-mobile-v034-recovery.cjs','build-v034.py']:
 (R/'tools'/src.replace('v034','v035')).write_text((R/'tools'/src).read_text(encoding='utf-8').replace('v034','v035'),encoding='utf-8')
print('Prepared v035 source assets; native core, gameplay and controls unchanged.')
