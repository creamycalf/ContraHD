from pathlib import Path
import shutil,re,json,hashlib

R=Path(__file__).resolve().parents[1]
V=R/'verification-v030';V.mkdir(exist_ok=True)
baseline=R/'dist/ContraHD-PC-v025/resources/app/game'
target=R/'pc-app/campaign-whole-v020.js'
shutil.copy2(baseline/'pc-app/campaign-whole-v020.js',target)
p=R/'pc-app/index.html';t=p.read_text(encoding='utf-8')
t=re.sub(r'<script src="distant-scenery-v\d+\.js"></script>','',t)
t=re.sub(r'<label><input id="depth"[^>]*>[^<]*</label>','',t)
t=t.replace('v0.29 · 第一关特色背景试玩','v0.30 · 原高清地图恢复版')
p.write_text(t,encoding='utf-8')
p=R/'pc-app/game.js';t=p.read_text(encoding='utf-8')
t=t.replace("$('depth').onchange=e=>{renderer.depthEnabled=e.target.checked};",'')
t=t.replace('if(terrain)renderer.drawDepthForeground?.(ctx,nes.ppu,level);','')
p.write_text(t,encoding='utf-8')
assert target.read_bytes()==(baseline/'pc-app/campaign-whole-v020.js').read_bytes()
assert 'distant-scenery-' not in (R/'pc-app/index.html').read_text(encoding='utf-8')
assert "$('depth')" not in t and 'drawDepthForeground' not in t
principles=(R/'AGENTS.md').read_text(encoding='utf-8').split('不可变原则：')[-1].split('\n\n')[0].strip()
note='\n\n## 2026-11-24 v030 取消新增远景，恢复原高清地图\n\n用户明确否定新增背景与界面违和，并要求“去掉吧，还是还原成原来的样子吧”。停止生图，撤销 v026/v027/v029 的附加远景/视差及独立雪松叠层，移除远景菜单项与资源加载，恢复 v025 加远景之前的整图渲染器（逐字节相同）。保留当前高清人物、小怪、固定敌人、BOSS、战斗特效、已存在的环境动态与启动/存档修正；99 初始总生命例外继续有效，不恢复为全像素画面。原试验图片、视频、旧包和存档归档保留，不删除。之后不能把被拒绝的 v027/v029 方案视为认可并自动重新启用。\n\n不可变原则：'+principles+'\n'
for name in ['AGENTS.md','HANDOFF.md']:
    p=R/name;t=p.read_text(encoding='utf-8')
    if '## 2026-11-24 v030 取消新增远景' not in t:p.write_text(t+note,encoding='utf-8')
(V/'HANDOFF.md').write_text('# v030 恢复原高清地图\n'+note,encoding='utf-8')
dest=R/'dist/ContraHD-PC-v030';shutil.copytree(R/'dist/ContraHD-PC-v025',dest,dirs_exist_ok=True)
app=dest/'resources/app';game=app/'game'
for f in (R/'pc-app').iterdir():
    if f.is_file():shutil.copy2(f,game/'pc-app'/f.name)
for name in ['main.cjs','preload.cjs','package.json']:shutil.copy2(R/'pc-shell'/name,app/name)
p=app/'package.json';data=json.loads(p.read_text(encoding='utf-8'));data['version']='0.30.0';p.write_text(json.dumps(data,indent=2),encoding='utf-8')
for name in ['AGENTS.md','HANDOFF.md']:shutil.copy2(R/name,game/name)
(dest/'先读我.txt').write_text('魂斗罗 HD v0.30 · 原高清地图恢复版\n\n已移除新增远景背景和视差，恢复添加远景之前的高清地图外观。\n高清人物、敌人、BOSS、战斗特效及99条初始总生命保留。\n运行 ContraHD.exe。方向键移动/瞄准，Z射击，X跳跃，Esc菜单，F11全屏。\n死亡正常扣命，读取旧存档保留旧生命数。不需要删除旧版或存档。\n',encoding='utf-8')
manifest={'request':'Remove added backgrounds and restore pre-parallax HD appearance','baseline':'dist/ContraHD-PC-v025','rendererRestoredByteIdentical':True,'rendererSHA256':hashlib.sha256(target.read_bytes()).hexdigest(),'newArtGenerated':False,'parallaxLoaded':False,'currentActorsPreserved':True,'initialTotalLives':99,'oldArtifactsPreserved':True,'androidPackageUpdated':False}
(V/'restore-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
print('v030 staged: original HD map renderer restored, added scenery loading and menu removed.')
