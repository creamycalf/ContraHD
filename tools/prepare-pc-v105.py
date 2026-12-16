"""Performance and uniform-source candidate; does not overwrite older PC builds."""
from pathlib import Path
import json,shutil
R=Path(__file__).resolve().parents[1];old=R/'dist/ContraHD-PC-v104-Adaptive-Test';P=R/'dist/ContraHD-PC-v105-Performance-Test'
shutil.copytree(old,P,dirs_exist_ok=True);shell=P/'resources/app';game=shell/'game'
for p in (R/'pc-app').iterdir():
 if p.is_file() and p.suffix in ['.js','.css']:shutil.copy2(p,game/'pc-app'/p.name)
html=(R/'pc-app/preview.html').read_text(encoding='utf8').replace('<script src="boot-v063.js">','<script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;window.CONTRA_PC_FULL_ATLAS=true;</script><script src="boot-v063.js">').replace('v0.93 · 宽屏开发测试版','v105 · 性能与连续画面测试版')
for name in ['index.html','preview.html']:(game/'pc-app'/name).write_text(html,encoding='utf8')
main=(old/'resources/app/main.cjs').read_text(encoding='utf8').replace('ContraHD-PC-v104-Adaptive','ContraHD-PC-v105-Performance').replace('v104 自适应宽屏测试','v105 性能与连续画面测试')
needle="app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');"
flags="if(wideSmoke){app.commandLine.appendSwitch('disable-features','CalculateNativeWinOcclusion');app.commandLine.appendSwitch('disable-background-timer-throttling');app.commandLine.appendSwitch('disable-renderer-backgrounding');}"
main=main.replace(needle,needle+'\n'+flags)
(shell/'main.cjs').write_text(main,encoding='utf8');shutil.copy2(R/'tools/pc-performance-measure.cjs',shell/'widescreen-smoke.cjs')
pkg=json.loads((shell/'package.json').read_text(encoding='utf8'));pkg['version']='0.105.0-performance-test';(shell/'package.json').write_text(json.dumps(pkg,indent=2),encoding='utf8')
(P/'先读我.txt').write_text('魂斗罗HD v105 性能与连续画面PC测试版\n运行ContraHD.exe；设备比例自适应，保留手动16:9/16:10。独立存档，旧包保留。\n第1、8关整关统一原画稿，撤回零散A图混用；第2～7关原已接画稿保留。树叶取样偏移与噪声水膜停用，新的树冠和水流等待独立样片确认。\n宽屏共用水遮罩，减少逐像素世界查询及重复背景绘制。未改原生AI/伤害/碰撞。性能逐关实测及验收状态以工程docs/PERF_v104.md为准。\n手机暂停。第2/3/4关新侧景样片按任务顺序在v105之后制作。\n',encoding='utf8')
print(P/'ContraHD.exe')
