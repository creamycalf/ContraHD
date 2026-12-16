"""Independent adaptive-aspect and explicit-composition PC candidate."""
from pathlib import Path
import json,shutil
R=Path(__file__).resolve().parents[1];old=R/'dist/ContraHD-PC-v103-Environment-Test';P=R/'dist/ContraHD-PC-v104-Adaptive-Test'
shutil.copytree(old,P,dirs_exist_ok=True);shell=P/'resources/app';game=shell/'game'
for p in (R/'pc-app').iterdir():
 if p.is_file() and p.suffix in ['.js','.css']:shutil.copy2(p,game/'pc-app'/p.name)
html=(R/'pc-app/preview.html').read_text(encoding='utf8').replace('<script src="boot-v063.js">','<script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;</script><script src="boot-v063.js">').replace('v0.93 · 宽屏开发测试版','v104 · 自适应宽屏测试版')
for name in ['index.html','preview.html']:(game/'pc-app'/name).write_text(html,encoding='utf8')
main=(old/'resources/app/main.cjs').read_text(encoding='utf8').replace('ContraHD-PC-v103-Environment','ContraHD-PC-v104-Adaptive').replace('v103 环境动效测试','v104 自适应宽屏测试')
(shell/'main.cjs').write_text(main,encoding='utf8');shutil.copy2(R/'tools/pc-adaptive-smoke.cjs',shell/'widescreen-smoke.cjs')
pkg=json.loads((shell/'package.json').read_text(encoding='utf8'));pkg['version']='0.104.0-adaptive-test';(shell/'package.json').write_text(json.dumps(pkg,indent=2),encoding='utf8')
(P/'先读我.txt').write_text('魂斗罗HD v104 自适应宽屏PC测试版\n运行ContraHD.exe。自动跟随设备实际可用比例，设置可锁定16:9/16:10；F11全屏。独立存档，旧包保留。\n修复机关邻格因调色板更新露出原版像素；使用明确透明前景层，修复旧前景差分带回背景造成的分割。树叶、电网、瀑布保留。窄屏居中等比，基地/瀑布主体仍保留原比例。\n原生AI/伤害/碰撞/动作时序不变。采样与设备比例检查见工程REVIEW_SUMMARY，不代表完整连续八关实战验收。手机暂停。\n',encoding='utf8')
print(str(P/'ContraHD.exe'))
