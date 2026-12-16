"""World-continuity trial, independent from v101 and its user saves."""
from pathlib import Path
import json,shutil
R=Path(__file__).resolve().parents[1];old=R/'dist/ContraHD-PC-v101-Widescreen-Test';P=R/'dist/ContraHD-PC-v102-World-Test'
shutil.copytree(old,P,dirs_exist_ok=True);shell=P/'resources/app';game=shell/'game'
for p in (R/'pc-app').iterdir():
 if p.is_file() and p.suffix in ['.js','.css']:shutil.copy2(p,game/'pc-app'/p.name)
html=(R/'pc-app/preview.html').read_text(encoding='utf8').replace('<script src="boot-v063.js">','<script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;</script><script src="boot-v063.js">').replace('v0.93 · 宽屏开发测试版','v102 · 连续宽屏测试版')
for name in ['index.html','preview.html']:(game/'pc-app'/name).write_text(html,encoding='utf8')
main=(old/'resources/app/main.cjs').read_text(encoding='utf8').replace('ContraHD-PC-v101-Wide','ContraHD-PC-v102-World').replace('v101 宽屏测试','v102 连续宽屏测试').replace('s.firstFire===false','s.firstFire===true')
(shell/'main.cjs').write_text(main,encoding='utf8');shutil.copy2(R/'tools/pc-wide-world-smoke.cjs',shell/'widescreen-smoke.cjs')
pkg=json.loads((shell/'package.json').read_text(encoding='utf8'));pkg['version']='0.102.0-world-test';(shell/'package.json').write_text(json.dumps(pkg,indent=2),encoding='utf8')
(P/'先读我.txt').write_text('魂斗罗HD v102 连续宽屏PC测试版\n运行ContraHD.exe。自动16:9/16:10，设置可锁定；F11全屏。独立存档，不覆盖v101/v100。\n修复原256像素视野边缘截断桥梁和环境遮罩，宽屏区域接入原生机关、敌人生成与退场。固定枪保持地图锚点，首次开火启用原版距离许可。原生AI/伤害/弹速保留。\n两比例五关采样和原窗口对照见工程REVIEW_SUMMARY；不是完整宽屏连续八关通关验收。新美术沿用v100，手机暂停。\n',encoding='utf8')
(R/'docs/PC_WORLD_V102.json').write_text(json.dumps(dict(status='候选',entry=str(P/'ContraHD.exe'),independentUserData='ContraHD-PC-v102-World',aspects=['auto','16:9','16:10'],worldRuntime=True,firstFirePermission=True,androidBuilt=False),ensure_ascii=False,indent=2),encoding='utf8')
print(str(P/'ContraHD.exe'))
