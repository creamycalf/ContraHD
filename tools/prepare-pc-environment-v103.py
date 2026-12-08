"""Build an independent environment-effects candidate without touching old packages."""
from pathlib import Path
import json,shutil
R=Path(__file__).resolve().parents[1];old=R/'dist/ContraHD-PC-v102-World-Test';P=R/'dist/ContraHD-PC-v103-Environment-Test'
shutil.copytree(old,P,dirs_exist_ok=True);shell=P/'resources/app';game=shell/'game'
for p in (R/'pc-app').iterdir():
 if p.is_file() and p.suffix in ['.js','.css']:shutil.copy2(p,game/'pc-app'/p.name)
html=(R/'pc-app/preview.html').read_text(encoding='utf8').replace('<script src="boot-v063.js">','<script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;</script><script src="boot-v063.js">').replace('v0.93 · 宽屏开发测试版','v103 · 环境动效测试版')
for name in ['index.html','preview.html']:(game/'pc-app'/name).write_text(html,encoding='utf8')
main=(old/'resources/app/main.cjs').read_text(encoding='utf8').replace('ContraHD-PC-v102-World','ContraHD-PC-v103-Environment').replace('v102 连续宽屏测试','v103 环境动效测试')
(shell/'main.cjs').write_text(main,encoding='utf8');shutil.copy2(R/'tools/pc-environment-smoke.cjs',shell/'widescreen-smoke.cjs')
pkg=json.loads((shell/'package.json').read_text(encoding='utf8'));pkg['version']='0.103.0-environment-test';(shell/'package.json').write_text(json.dumps(pkg,indent=2),encoding='utf8')
(P/'先读我.txt').write_text('魂斗罗HD v103 环境动效PC测试版\n运行ContraHD.exe。自动16:9/16:10，设置可锁定；F11全屏。独立存档，旧v102/v101/v100保留。\n恢复第1关当前画稿叶片局部摆动；第二、四关电网按原生CHR通电/断电；第三关瀑布动效按画稿水体及240/256分页坐标覆盖。暂停冻结，保留原生伤害、碰撞和动作。\n沿用v102连续宽屏修复。采样检查见工程REVIEW_SUMMARY，不代表完整连续八关通关验收。手机暂停。\n',encoding='utf8')
print(str(P/'ContraHD.exe'))
