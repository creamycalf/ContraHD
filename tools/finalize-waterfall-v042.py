from pathlib import Path
import json,shutil
R=Path(__file__).resolve().parents[1];Q=R/'verification-v042';P=R/'dist/ContraHD-PC-v042'
d=json.loads((Q/'delivery.json').read_text(encoding='utf-8'))
assert d['passed'] and not d['visualReviewPending']
assert d['nativeMismatch']==d['paintMutations']==d['glErrors']==0
s=(Q/'HANDOFF.md').read_text(encoding='utf-8')
if '## 最终结果' not in s:
    s+=f'''\n## 最终结果

八关入口逐帧比较 768 个原生运行帧；八关既有路线／片段 13,371 帧（第一关 6,035、第三关 5,200），对照视频准备／回放 2,041 帧，合计 {d['nativeFrames']:,} 个帧输入，其中较长路线与录制按 {d['pairedCheckpoints']} 个检查点比较状态，入口另逐帧比较。原生 RAM／OAM／VRAM 差异、绘制状态修改及 WebGL 错误均为 0。水流方向检查另外从原版入口回放 1,801 帧取固定状态，连续图像的时间差相关性最匹配向下 {d['waterDirectionBestNativeShiftY']} 个原生像素；分析时间差以消除刻意保留的静态受光与接触阴影。初版直接比较原始图像被静态受光主导、得到零位移，已记录此测量局限，不把它写成移动几何或原版玩法问题。

源页面、打包资源页面与远景 404 回退均通过真实鼠标点击开始、开局 98 备用生命、环境与远景开关测试；暂停状态下帧计数与环境时钟不变。原包内 {d['oldArtFilesUnchanged']} 个既有美术文件字节不变，原版核心、世界碰撞、动作和机关文件不变；游戏脚本仅替换表现渲染器与表现时钟。

视频 {d['video']['duration']:.2f} 秒、1920×1080、30fps、360 帧，完整解码通过。已人工查看新版静帧、固定镜头不同时间帧与实际回放抽帧；早期不透明蓝色水帘已降低遮盖并保留场景受光。本记录不代表用户认可了最终观感。独立包及默认启动脚本切至 v042，旧包保留；无新安卓包，无手机真机检查，无八关完整通关宣称。
'''
    (Q/'HANDOFF.md').write_text(s,encoding='utf-8')
root=R/'HANDOFF.md';old=root.read_text(encoding='utf-8')
if '# v042 瀑布流动修正' not in old:root.write_text(old+'\n\n'+s,encoding='utf-8')
a=R/'AGENTS.md';old=a.read_text(encoding='utf-8')
note='''2026-11-26 v042：用户明确否定 v041 的画面扭曲，要求真实向下流动的瀑布表现。新版停用所有旧水体／树冠源图采样位移，树体和固定地形恢复静止；仅在受保护水域合成程序水丝、碎水与边界泡沫，保留原画受光。环境时钟使用原生运行帧，暂停冻结。第一／五关既有远景开关保留。交接 verification-v042/HANDOFF.md 含完整不可变原则与 99 命唯一例外。视频前 8 秒为明确标注的冻结状态环境演示，后 4 秒才是实际输入回放；不得冒充整段实录、全关通关、美术验收或荣耀 WIN 真机验证。第七／八关旧状态拼接仍未解决，旧包、素材、视频与存档保留。\n\n'''
if '2026-11-26 v042：' not in old:
    first,rest=old.split('\n',1);a.write_text(first+'\n\n'+note+rest.lstrip('\n'),encoding='utf-8')
shutil.copy2(Q/'HANDOFF.md',P/'交接说明.md');shutil.copy2(Q/'delivery.json',P/'修正版检查.json')
(P/'先读我.txt').write_text('魂斗罗 HD v042 电脑版瀑布动态预览\n\n运行 ContraHD.exe，或工作区 launch-waterfall-v042.cmd。\n方向键移动，Z 射击，X 跳跃，Esc 菜单，F11 全屏。\n第三关练习查看瀑布；菜单“环境动态”开关流动效果，关闭后固定水面。\n树体、岩壁和平台保持静止，第一／五关远景可单独关闭。\n新战役／练习一次给予 99 总生命，旧存档保留原生命。\n程序二维水体，不是完整流体模拟。第七／八关旧拼接仍待修，无新安卓／手机真机验证。\n完整原则和测试边界见交接说明.md。\n',encoding='utf-8')
p=R/'launch-playtest.cmd';old=p.read_text(encoding='utf-8');marker='if exist "dist\\ContraHD-PC-v041\\ContraHD.exe" ('
if 'ContraHD-PC-v042' not in old:
    assert marker in old;p.write_text(old.replace(marker,'if exist "dist\\ContraHD-PC-v042\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v042\\ContraHD.exe"\n) else '+marker,1),encoding='utf-8')
print(json.dumps(dict(complete=True,package=str(P),videoSeconds=d['video']['duration'],nativeFrames=d['nativeFrames'])))
