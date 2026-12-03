from pathlib import Path
import shutil,json,re
R=Path(__file__).resolve().parents[1]
V=R/'verification-v032-mobile';V.mkdir(exist_ok=True)
PC=R/'dist/ContraHD-PC-v032';shutil.copytree(R/'dist/ContraHD-PC-v031',PC,dirs_exist_ok=True,ignore=shutil.ignore_patterns('distant-scenery-v*.js'))
S=PC/'resources/app/game'
shutil.copytree(R/'pc-app',S/'pc-app',dirs_exist_ok=True,ignore=shutil.ignore_patterns('distant-scenery-v*.js'))
shutil.copytree(R/'art/v032-combat',S/'art/v032-combat',dirs_exist_ok=True)
index=(S/'pc-app/index.html').read_text(encoding='utf-8').replace('v0.31 · 选关高清加载修正','v0.32 · 机关破坏与战斗特效修正')
(S/'pc-app/index.html').write_text(index,encoding='utf-8')
p=PC/'resources/app/package.json';d=json.loads(p.read_text(encoding='utf-8'));d['version']='0.32.0';p.write_text(json.dumps(d,indent=2),encoding='utf-8')
principles='游戏内容、难度、规则、关卡顺序、敌人数量及AI、伤害、武器、弹道、命中、碰撞、原版卷屏及触发时机不改。高清化仅涉及界面、主角、地图、敌人、BOSS及视觉特效。主角、敌人及BOSS的姿态、朝向、动作帧序、帧时长、移动/跳跃轨迹、翻滚、开枪和受击时机与原版相同。原地图障碍点、跳跃点、平台、悬崖、河岸、桥梁、伏兵位置/出现条件及机关破坏时机不改；画稿不得制造可走区域、遮挡危险或移动地形边界。第七关叉尖、伸缩轴和侧刺墙继续由原版图块、CHR、调色板及状态驱动，不烘焙进地图、不自建计时。保持用户要求撤销新增远景后的方案，不重新加入视差背景。唯一玩法例外：用户授权新战役/关卡练习开局一次赋予99条总生命（98备用+当前），死亡、加命和过关仍由原版处理，不逐帧或逐关补满，旧存档生命不补满。保留旧包、旧视频和旧存档。技术检查不代表用户美术认可、八关完整通关或荣耀WIN真机验证。全部交接须保留上述原则及唯一例外。'
note='\n\n## 2026-11-24 v032 机关破坏与战斗特效\n\n第一关地图使用去除自然岩壁中静态盖板的同构图底图；闭合、打开、受损机关独立按原版图块绘制。原版4f/50上半消除和51/52完整消除状态恢复连续岩壁/树林，避免回到旧分块素材或留下底图盖板。重绘combat-0的16格特效，保留原版姿态匹配、帧序、可见性和时序；淡出环按低alpha边界裁切。基地爆炸别名跟随当前战斗素材，而非硬编码旧目录。原生核心和玩法文件未改。保留v031等旧包及存档；同包名同证书升级安卓版本32。本轮测试范围与结果见verification-v032及verification-v032-mobile，不能据此宣称所有关卡贴图问题已经消除。\n\n不可变原则：'+principles+'\n'
for name in ['AGENTS.md','HANDOFF.md']:
 p=R/name;t=p.read_text(encoding='utf-8')
 if '## 2026-11-24 v032 机关破坏与战斗特效' not in t:p.write_text(t+note,encoding='utf-8')
 shutil.copy2(p,S/name)
(R/'verification-v032/HANDOFF.md').write_text('# v032 机关与特效交接\n'+note,encoding='utf-8')
(V/'HANDOFF.md').write_text('# v032 安卓交接\n'+note,encoding='utf-8')
(PC/'先读我.txt').write_text('魂斗罗HD v032 本地测试版\n运行ContraHD.exe。新战役/练习99条总生命，原版动作和规则保持。机关破坏与特效改进仍需视觉复核，不能视为全关卡美术验收。\n'+principles,encoding='utf-8')
T=R/'build-cache/mobile-v032-assets/www';T.mkdir(parents=True,exist_ok=True)
for folder in ['pc-app','playtest','art']:shutil.copytree(S/folder,T/folder,dirs_exist_ok=True)
scripts=['mobile-compat.js']+re.findall(r'<script src="([^"]+)"',index)+['mobile.js']
index=re.sub(r'<script src="[^"]+"></script>','',index).replace('initial-scale=1','initial-scale=1,maximum-scale=1,viewport-fit=cover')
index=index.replace('</head>','<link rel="stylesheet" href="mobile.css"></head>').replace('v0.32 · 机关破坏与战斗特效修正','手机 v0.32 · 机关破坏与战斗特效修正')
index=index.replace('八关原版流程 · 高清美术开发预览','v0.32 · 高清机关与特效测试 · 99 条生命')
index=index.replace('保留原版动作与地图布局。八关整图已接入，画面仍在复核；支持原版战役与各关练习。','左侧移动／瞄准，右侧射击、跳跃可同时按。机关破坏与爆炸画面仍在复核。')
index=index.replace('</body>','<script>window.mobileScripts='+json.dumps(scripts)+';\n'+(R/'mobile/web/mobile-boot.js').read_text(encoding='utf-8')+'</script></body>')
(T/'pc-app/index.html').write_text(index,encoding='utf-8')
for name in ['mobile.css','mobile.js','mobile-compat.js','mobile-worklet.js']:shutil.copy2(R/'mobile/web'/name,T/'pc-app'/name)
shutil.copy2(PC/'resources/app/private/local-game.nes',T/'local-game.nes')
for name in ['AGENTS.md','HANDOFF.md']:shutil.copy2(R/name,T/name)
p=R/'mobile/android/app/build.gradle';s=p.read_text(encoding='utf-8');s=re.sub(r'versionCode \d+','versionCode 32',s);s=re.sub(r"versionName '[^']+'","versionName '0.32-99-mobile'",s);s=re.sub(r'mobile-v\d+-assets','mobile-v032-assets',s);p.write_text(s,encoding='utf-8')
for name in ['transform-mobile','parity-mobile','test-mobile']:
 s=(R/f'tools/{name}-v031.cjs').read_text(encoding='utf-8').replace('v031','v032');(R/f'tools/{name}-v032.cjs').write_text(s,encoding='utf-8')
print('Prepared PC and Android v032; native core/game unchanged; previous packages preserved.')
