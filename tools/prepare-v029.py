from pathlib import Path
import shutil,json

R=Path(__file__).resolve().parents[1]
V=R/'verification-v029';V.mkdir(exist_ok=True)
p=R/'pc-app/campaign-whole-v020.js';t=p.read_text(encoding='utf-8')
t=t.replace('this.distantScenery=new CinematicScenery()','this.distantScenery=new StageIdentityScenery()')
t=t.replace("gl.uniform1f(u('cinematicDepth'),this.distantScenery.image?1:0)","gl.uniform1f(u('cinematicDepth'),this.distantScenery.hasEnvironment(s.stage)?1:0)")
t=t.replace('vista=mix(vista,air,(fogBand*.075+shaft*.06)*effects);','vista=mix(vista,air,(fogBand*.075+shaft*(depthTheme<1.5?.015:.06))*effects);')
p.write_text(t,encoding='utf-8')
p=R/'pc-app/index.html';t=p.read_text(encoding='utf-8')
t=t.replace('v0.27 · 立体环境背景预览','v0.29 · 第一关特色背景试玩')
if 'distant-scenery-v029.js' not in t:t=t.replace('<script src="campaign-whole-v020.js">','<script src="distant-scenery-v029.js"></script><script src="campaign-whole-v020.js">')
p.write_text(t,encoding='utf-8')
principles=(R/'AGENTS.md').read_text(encoding='utf-8').split('不可变原则：')[-1].split('\n\nv028 本轮结果：')[0].strip()
note='\n\n## 2026-11-24 v029 第一关特色背景试玩\n\n用户要求先完成一关试看。本轮仅接入第一关 v028 棕榈/丛林/小型远山背景，原 PNG 不改，运行时取上方 66% 排除画中河面和近岸；原版水域、地形、桥梁、伏兵与固定炮台独立保留。背景随原相机 18% 移动，减少附加光束；水面与微风继续受环境动态开关控制。第一关背景文件缺失退回已有高清地图/远景，不用 v027 的泛化峡谷替代，不锁住开始。其他关卡维持之前版本，不能称八关新背景已接入。电脑版试用与运行片段不等于安卓真机验证或完整通关美术验收。\n\n不可变原则：'+principles+'\n'
for name in ['AGENTS.md','HANDOFF.md']:
    p=R/name;t=p.read_text(encoding='utf-8')
    if '## 2026-11-24 v029 第一关特色背景试玩' not in t:p.write_text(t+note,encoding='utf-8')
(R/'PC-README-v029.txt').write_text('魂斗罗 HD v0.29 · 第一关特色背景试玩\n\n运行 ContraHD.exe，点击开始战役。方向键移动/瞄准，Z 射击，X 跳跃，Esc 菜单，F11 全屏。\n保留99条初始总生命，死亡正常扣除；旧存档不补满。\n菜单中的“立体环境背景”可开关第一关新背景，“环境动态”控制微风、水流和落叶。\n仅第一关使用新特色背景，其他关卡维持旧版。本包未完成安卓真机或全八关流程验收。\n可直接使用已有存档，不需要删除旧版或存档。\n',encoding='utf-8')
dest=R/'dist/ContraHD-PC-v029';shutil.copytree(R/'dist/ContraHD-PC-v027',dest,dirs_exist_ok=True)
app=dest/'resources/app';game=app/'game'
for f in (R/'pc-app').iterdir():
    if f.is_file():shutil.copy2(f,game/'pc-app'/f.name)
art=game/'art/v028-stage-identity';art.mkdir(exist_ok=True)
for name in ['stage-1-background.png','stage-1-prompt.txt','production-manifest.json','HANDOFF.md']:
    shutil.copy2(R/'art/v028-stage-identity'/name,art/name)
for name in ['AGENTS.md','HANDOFF.md']:shutil.copy2(R/name,game/name)
for name in ['main.cjs','preload.cjs','package.json']:shutil.copy2(R/'pc-shell'/name,app/name)
p=app/'package.json';t=json.loads(p.read_text(encoding='utf-8'));t['version']='0.29.0';p.write_text(json.dumps(t,indent=2),encoding='utf-8')
shutil.copy2(R/'PC-README-v029.txt',dest/'先读我.txt')
print('First-stage integration and PC v029 staged; previous builds preserved.')
