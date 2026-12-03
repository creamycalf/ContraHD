from pathlib import Path
import shutil
R=Path(__file__).resolve().parents[1]
p=R/'pc-app/game.js';s=p.read_text(encoding='utf-8');s=s.replace("$('effects').checked=effects;", "$('depth').onchange=e=>{renderer.depthEnabled=e.target.checked};$('effects').checked=effects;") if "$('depth').onchange" not in s else s;p.write_text(s,encoding='utf-8')
p=R/'pc-app/index.html';s=p.read_text(encoding='utf-8').replace('v0.25 · 启动修正与环境动态','v0.26 · 远景视差预览');p.write_text(s,encoding='utf-8')
principles='''
不可变原则：游戏内容、难度、规则、关卡顺序、敌人数量与 AI、伤害、武器、弹道、命中、碰撞、原版卷屏与触发时机不改；高清化只涉及界面、主角、地图、敌人、BOSS 及视觉特效。主角、敌人、BOSS 的姿态、朝向、动作帧序、帧时长、移动/跳跃轨迹、翻滚、开枪和受击时机与原版相同。原地图障碍点、跳跃点、平台、悬崖、河岸、桥梁、伏兵位置/出现条件、机关及破坏时机不改。完整画稿按原版布局整合，不得制造可走区域、遮挡危险或移动地形边界。第七关叉尖、伸缩轴和侧刺墙由原版图块、CHR、调色板及状态驱动，不烘焙进远景、不自建计时。环境动态与远景仅为可关闭的视觉表现，不参与玩法。唯一玩法例外：用户授权新战役/关卡练习开始时一次赋予 99 条总生命（98 备用 + 当前），死亡、加命和过关仍由原版处理，不逐帧/逐关补满，旧存档保留原有生命。保留旧包、旧视频、旧存档；技术检查不代表用户美术认可、八关完整通关或荣耀 WIN 真机验证。全部交接须保留上述原则及唯一例外。
'''
entry='''
## 2026-11-24 v026 远景视差预览

用户要求横向关卡增加远处景色，产生 2.5D 纵深。第 1、5、6、7、8 关接入可关闭的远景视差：远层随原版相机移动 18%，中远层 42%；近处地形和人物保持原版坐标与时序。自然远景复用现有完整画稿的天空、山峰、雪松，不新增网络加载。工业/异形关使用低对比背景轮廓。连续高清画面决定前景遮挡，原版碰撞、动态机关、未替换精灵和 HUD 保留；碰撞边缘有 6 原生像素保护。第一关机械/BOSS 区排除远景，第二/四关室内及第三关纵向流程不加横向视差。单个远景准备失败退回原地图，不锁住开始入口。菜单增加“远景视差（2.5D）”独立开关。

验收边界：对照覆盖入口及有限真实输入滚动片段，不等于八关完整艺术验收；电脑浏览器与移动触控模拟、编译签名不等于安卓真机验证。v025 和 Day 02 旧成片保留；本次不重做配音或伪造新的关卡通关视频。既存 Day 02 入口单帧回退限制仍见前文。
'''+principles
for name in ['AGENTS.md','HANDOFF.md']:
 p=R/name;s=p.read_text(encoding='utf-8');
 if 'v026 远景视差预览' not in s:p.write_text(s+'\n'+entry,encoding='utf-8')
(R/'PC-README-v026.txt').write_text('魂斗罗 HD v026 · 99 生命远景视差预览\n运行 ContraHD.exe；菜单“远景视差（2.5D）”可开关对比。操作和存档沿用旧版。安卓为同包名同签名升级包，无需卸载。未连接荣耀 WIN 真机，仍需用户在设备上验证。\n'+principles,encoding='utf-8')
for old,new in [('build-v025.py','build-v026.py'),('prepare-mobile-v025.py','prepare-mobile-v026.py'),('transform-mobile-v025.cjs','transform-mobile-v026.cjs'),('test-v025-recovery.cjs','test-v026-recovery.cjs')]:
 s=(R/'tools'/old).read_text(encoding='utf-8').replace('v025','v026').replace('0.25.0','0.26.0').replace('v0.25','v0.26');(R/'tools'/new).write_text(s,encoding='utf-8')
p=R/'mobile/android/app/build.gradle';s=p.read_text(encoding='utf-8').replace('versionCode 25','versionCode 26').replace('0.25-99-mobile','0.26-99-mobile').replace('mobile-v025-assets','mobile-v026-assets');p.write_text(s,encoding='utf-8')
print('v026 source and handoff prepared')
