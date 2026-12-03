from pathlib import Path
import shutil,re,json,hashlib

R=Path(__file__).resolve().parents[1];S=R/'dist/ContraHD-PC-v031/resources/app/game'
T=R/'build-cache/mobile-v031-assets/www';V=R/'verification-v031-mobile'
T.mkdir(parents=True,exist_ok=True);V.mkdir(exist_ok=True)
for folder in ['pc-app','playtest','art']:
    shutil.copytree(S/folder,T/folder,dirs_exist_ok=True,ignore=shutil.ignore_patterns('distant-scenery-v*.js'))
index=(S/'pc-app/index.html').read_text(encoding='utf-8')
scripts=['mobile-compat.js']+re.findall(r'<script src="([^"]+)"',index)+['mobile.js']
assert not any('distant-scenery' in s for s in scripts)
index=re.sub(r'<script src="[^"]+"></script>','',index)
index=index.replace('initial-scale=1','initial-scale=1,maximum-scale=1,viewport-fit=cover')
index=index.replace('</head>','<link rel="stylesheet" href="mobile.css"></head>')
index=index.replace('v0.31 · 选关高清加载修正','手机 v0.31 · 选关高清加载修正')
index=index.replace('八关原版流程 · 高清美术开发预览','v0.31 · 关卡练习高清版 · 99 条生命')
index=index.replace('保留原版动作与地图布局。八关整图已接入，画面仍在复核；支持原版战役与各关练习。','左侧移动／瞄准，右侧射击、跳跃可同时按。已去除新增远景，保留原高清地图。')
boot=(R/'mobile/web/mobile-boot.js').read_text(encoding='utf-8')
index=index.replace('</body>','<script>window.mobileScripts='+json.dumps(scripts)+';\n'+boot+'</script></body>')
(T/'pc-app/index.html').write_text(index,encoding='utf-8')
for name in ['mobile.css','mobile.js','mobile-compat.js','mobile-worklet.js']:shutil.copy2(R/'mobile/web'/name,T/'pc-app'/name)
rom=R/'dist/ContraHD-PC-v031/resources/app/private/local-game.nes'
assert hashlib.sha1(rom.read_bytes()).hexdigest()=='376836361f404c815d404e1d5903d5d11f4eff0e'
shutil.copy2(rom,T/'local-game.nes')
assert not (T/'art/v027-depth').exists() and not (T/'art/v028-stage-identity').exists()
p=R/'mobile/android/app/build.gradle';g=p.read_text(encoding='utf-8')
g=re.sub(r'versionCode \d+','versionCode 31',g)
g=re.sub(r"versionName '[^']+'","versionName '0.31-99-mobile'",g)
g=re.sub(r'mobile-v\d+-assets','mobile-v031-assets',g);p.write_text(g,encoding='utf-8')
t=(R/'tools/transform-mobile-v027.cjs').read_text(encoding='utf-8').replace('v027','v031')
(R/'tools/transform-mobile-v031.cjs').write_text(t,encoding='utf-8')
t=(R/'tools/parity-mobile-v023.cjs').read_text(encoding='utf-8').replace('ContraHD-PC-v021','ContraHD-PC-v031').replace('mobile-v023','mobile-v031').replace('verification-v023-mobile','verification-v031-mobile')
(R/'tools/parity-mobile-v031.cjs').write_text(t,encoding='utf-8')
t=(R/'tools/test-mobile-v025.cjs').read_text(encoding='utf-8').replace('v025','v031')
(R/'tools/test-mobile-v031.cjs').write_text(t,encoding='utf-8')
t=(R/'tools/test-v030-recovery.cjs').read_text(encoding='utf-8').replace('build-cache/mobile-v027-assets','build-cache/mobile-v031-assets').replace("'verification-v031'","'verification-v031-mobile'").replace('v031-profile-','v031-mobile-recovery-')
(R/'tools/test-mobile-v031-recovery.cjs').write_text(t,encoding='utf-8')
principles=(R/'AGENTS.md').read_text(encoding='utf-8').split('不可变原则：')[-1].split('\n\n')[0].strip()
note='\n\n## 2026-11-24 v031 安卓恢复版\n\n用户在取消附加背景后明确要求手机版。本次以电脑版 v031 为基础制作本地测试 APK，移除新增远景并保持原高清地图；沿用 local.contrahd.playtest 包名、原 debug.keystore 证书，versionCode 升至31，支持覆盖安装保留存档。横屏触控仅映射原版方向、射击和跳跃，不新增自动连发/移动/动作。验证必须包含实际触屏开始、多点触摸、后台暂停、存读档、编译/lint和签名；浏览器触控模拟不能冒充荣耀WIN真机验证，未接手机不得宣称已在该机修复。本包仅供用户本地测试，未授权上架或发布。保留旧APK和存档。\n\n不可变原则：'+principles+'\n'
for name in ['AGENTS.md','HANDOFF.md']:
    p=R/name;t=p.read_text(encoding='utf-8')
    if '## 2026-11-24 v031 安卓恢复版' not in t:p.write_text(t+note,encoding='utf-8')
    shutil.copy2(p,T/name)
(V/'HANDOFF.md').write_text('# v031 安卓恢复版交接\n'+note,encoding='utf-8')
print('Android v031 assets staged; no additional background assets; signing key unchanged.')
