from pathlib import Path
import json,shutil
R=Path(__file__).resolve().parents[1];Q=R/'verification-v043';P=R/'dist/ContraHD-PC-v043'
d=json.loads((Q/'delivery.json').read_text(encoding='utf-8'));assert d['passed'] and not d['visualReviewPending'];assert d['nativeMismatch']==d['paintMutations']==d['glErrors']==0
s=(Q/'HANDOFF.md').read_text(encoding='utf-8')
if '## 最终结果' not in s:
    s+=f'''\n## 最终结果

八关入口逐帧比较 768 个原生运行帧；连同既有八关路线／片段及八关录制准备／回放，合计共 {d['nativeFrames']:,} 帧输入，较长路线与录制按 {d['pairedCheckpoints']} 个检查点比较状态，入口另逐帧比较。原版 RAM／OAM／VRAM 差异、绘制修改及 WebGL 错误均为 0。关闭新增场景与天气后，八关地图及环境粒子与真实 v042 路径恢复一致；关闭环境动态后固定状态静止。粒子检查没有覆盖实体碰撞、活动机关或 HUD，最终重复时刻画面没有像素差。

事件检查另从真实路线准备 {d['eventPreparationFrames']:,} 个原生帧，再冻结原生状态扫描环境时钟。第一／五关流星、丛林／瀑布／异形闪电、落叶、碎水雾、分层飘雪、机库电弧与孢子均有可见样本；能源区在既有路线 f{d['nativeFireFirstFrame']} 观测到真实喷火姿态，再检查火星与附近表面受光。初版点状闪电／流星尾迹经检查改成连续线段和分支光路，未改原版动作或机关。该事件扫描不冒充游玩。

源入口、实际电脑包资源页面及远景 404 回退均通过真实鼠标点击开始、开局 98 备用生命、环境／天气／远景开关和暂停冻结时钟检查。旧包内 {d['oldArtFilesUnchanged']} 个美术文件逐字节不变，v042 水流源码、原版核心、碰撞、人物、机关与战斗姿态文件不变；新游戏脚本只替换两种表现类构造。

八关对照视频 {d['video']['duration']:.2f} 秒、1920×1080、30fps、960 帧，完整解码通过；已人工查看八关同状态截图、自然天气／火焰／异形事件图和视频抽帧。本轮程序合成不代表用户已认可全部地图的次世代 2.5D 观感。默认启动与独立包更新至 v043，旧程序、素材、视频、存档保留；无新安卓、无荣耀 WIN 真机验证、无八关完整通关宣称。
'''
    (Q/'HANDOFF.md').write_text(s,encoding='utf-8')
p=R/'HANDOFF.md';old=p.read_text(encoding='utf-8')
if '# v043 八关环境动态与地图立体感' not in old:p.write_text(old+'\n\n'+s,encoding='utf-8')
p=R/'AGENTS.md';old=p.read_text(encoding='utf-8')
note='2026-11-26 v043：用户认可 v042 水流，并授权按关卡加入树叶、河流、瀑布、雪、火烧、部分流星与恐怖闪电等动态，同时强化主要地图次世代 2.5D 感。八关新增按原生平台上沿的接触阴影／台沿受光／暗部空气透视及分关天气：丛林叶／河、瀑布碎水雾、雪原分层雪与天空流星、基地／机库背景电弧、真实火焰姿态的反光／火星、异形孢子与冷色放电。源坐标不位移、树体不扭曲，部件状态分类与第七关叉子时钟不动。天气／环境／立体材质可关闭，原生帧时钟暂停冻结。没有新图片或重生八关画稿，不冒称完整 3D 或用户已验收新版地图；第七／八关旧状态块与原生精灵分片仍待修。交接 verification-v043/HANDOFF.md 含全套不可变原则和 99 命唯一例外；32 秒视频是八关实际输入节选，非连续全通或手机实录。旧包／视频／存档保留，无新安卓和手机真机验证。\n\n'
if '2026-11-26 v043：' not in old:
    first,rest=old.split('\n',1);p.write_text(first+'\n\n'+note+rest.lstrip('\n'),encoding='utf-8')
shutil.copy2(Q/'HANDOFF.md',P/'交接说明.md');shutil.copy2(Q/'delivery.json',P/'修正版检查.json')
(P/'先读我.txt').write_text('魂斗罗 HD v043 · 八关环境与立体场景\n\n运行 ContraHD.exe，或工作区 launch-campaign-atmosphere-v043.cmd。\n方向键移动，Z 射击，X 跳跃，Esc 菜单，F11 全屏。\n菜单“分关天气与氛围”控制新天气／氛围光，“环境动态”控制所有动态，“八关场景立体材质”控制立体受光；丛林与雪原远景单独控制。\n关卡练习可查看八关。新战役／练习一次给予 99 总生命，旧存档保留原生命。\n完整原则与测试边界见交接说明.md。旧七／八关状态拼接未全部修复，无新安卓或手机真机测试。\n',encoding='utf-8')
p=R/'launch-playtest.cmd';old=p.read_text(encoding='utf-8');marker='if exist "dist\\ContraHD-PC-v042\\ContraHD.exe" ('
if 'ContraHD-PC-v043' not in old:
    assert marker in old;p.write_text(old.replace(marker,'if exist "dist\\ContraHD-PC-v043\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v043\\ContraHD.exe"\n) else '+marker,1),encoding='utf-8')
print(json.dumps(dict(complete=True,package=str(P),videoSeconds=d['video']['duration'],nativeFrames=d['nativeFrames'])))
