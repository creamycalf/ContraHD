"""Build v106 only after recorded mandatory acceptance gates pass. Old packages remain intact."""
from pathlib import Path
from datetime import datetime
import json,shutil,hashlib,zipfile
R=Path(__file__).resolve().parents[1]
from release_seven_gates import validate,copy_effect_assets
validate(R) # New user gates take precedence over historical v106 reports.
def read(name): return json.loads((R/name).read_text(encoding='utf-8-sig'))
perf=read('docs/PERF_V106_FINAL.json');assert perf['passed'] and len(perf['cases'])==8 and perf['stageSeconds']==120
practice=read('verification-current/v106-acceptance-final/report.json');assert practice['passed'] and len(practice['cases'])==8
visual=read('docs/V106_VISUAL_REVIEW.json');assert visual['passed'] and len(visual['cases'])==48
regression=read('verification-current/v106-save-boss/report.json');assert regression['bossDefeated'] and regression['saveLoadPassed']
video=read('video/v106-environment/report.json');assert video['passed']
old=R/'dist/ContraHD-PC-v104-Adaptive-Test';out=R/'dist/ContraHD-PC-v106-Release';assert not out.exists(),'Refuse to overwrite an existing release'
shutil.copytree(old,out);shell=out/'resources/app';game=shell/'game'
for p in (R/'pc-app').iterdir():
 if p.is_file() and p.suffix in ['.js','.css']:shutil.copy2(p,game/'pc-app'/p.name)
shutil.copy2(R/'playtest/jp-core.js',game/'playtest/jp-core.js')
shutil.copy2(R/'playtest/vendor/jsnes.js',game/'playtest/vendor/jsnes.js')
copy_effect_assets(R,game)
for name in ['stage2-bulkhead.png','stage3-canyon-native.png','stage4-bulkhead.png']:
 target=game/'art/v106-development/generated'/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(R/'art/v106-development/generated'/name,target)
html=(R/'pc-app/preview.html').read_text(encoding='utf8').replace('<script src="boot-v063.js">','<script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;window.CONTRA_PC_FULL_ATLAS=true;</script><script src="boot-v063.js">').replace('v0.93 · 宽屏开发测试版','v106 · Release')
for name in ['index.html','preview.html']:(game/'pc-app'/name).write_text(html,encoding='utf8')
main=(old/'resources/app/main.cjs').read_text(encoding='utf8').replace('ContraHD-PC-v104-Adaptive','ContraHD-PC-v106-Release').replace('v104 自适应宽屏测试','v106 Release')
(shell/'main.cjs').write_text(main,encoding='utf8');shutil.copy2(R/'tools/release-smoke-v106.cjs',shell/'widescreen-smoke.cjs')
pkg=read('dist/ContraHD-PC-v104-Adaptive-Test/resources/app/package.json');pkg['version']='0.106.0';(shell/'package.json').write_text(json.dumps(pkg,indent=2),encoding='utf8')
(out/'先读我.txt').write_text('''魂斗罗 HD v106 Release PC版
解压完整文件夹，运行ContraHD.exe。不要单独移动exe。
方向键移动/瞄准，Z开火，X或空格跳跃，Enter开始，Esc暂停菜单，F11全屏；设置中可改键，支持标准手柄。
宽屏默认自适应设备实际比例，可手动锁定16:9/16:10；第2/4关两侧为基地舱壁，第3关为随镜头滚动的峡谷，中央活动范围沿用原版。
普通及选关开局99总生命；挑战3命。只在新开局初始化，不逐帧补命；载入旧档保留档内实际生命。
这版减少GPU画面往返和旧材质重复扫描，按实际显示像素绘制背景；八关各2分钟性能达标。统一第1/8关原画稿，去掉混用A图和异形蓝色方块；第2～7关保留已接入整屏画稿。
保持原样/未做：第1关树冠摆动、第1关河流和第3关瀑布的新动态未接入，保持静态；不使用取样扭曲、噪声水膜或带光晕的贴片。第2/4关原生电网仍有动态。
独立存档目录ContraHD-PC-v106-Release，旧包和旧版存档保留。设置与存档通过游戏菜单管理。
''',encoding='utf8')
checks={'performance':perf,'practice':{k:v for k,v in practice.items() if k!='cases'},'staticEnvironmentFallback':True}
(out/'验收摘要.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2),encoding='utf8')
manifest=[]
for p in sorted((game/'pc-app').iterdir()):
 if p.is_file():manifest.append({'file':p.relative_to(out).as_posix(),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
(shell/'v106-source-manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf8')
print(out/'ContraHD.exe',flush=True)
print('Package assembled. Run actual-exe smoke before invoking archive-pc-v106.py.',flush=True)
