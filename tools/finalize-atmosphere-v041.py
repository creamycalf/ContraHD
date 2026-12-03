from pathlib import Path
import json,shutil
R=Path(__file__).resolve().parents[1];Q=R/'verification-v041';P=R/'dist/ContraHD-PC-v041'
d=json.loads((Q/'delivery.json').read_text(encoding='utf-8'))
assert d['passed'] and d['packageUIStartPassed'] and d['missingFarFallbackPassed'] and d['video']['decoded']
assert not d['visualReviewPending'],'View the actual same-frame comparisons and video samples first'
assert d['nativeFrames']==24513 and d['oldArtFilesUnchanged']==241
assert d['nativeMismatch']==d['paintMutations']==d['glErrors']==0
text=(Q/'HANDOFF.md').read_text(encoding='utf-8')
if '## 最终结果' not in text:
    text+='\n\n## 最终结果\n\n'
    text+=f'八关入口 768 帧逐帧 RAM／OAM／VRAM 比较，既有八关输入片段 21,985 帧、十组状态 320 帧、三关录制 1,440 帧，合计 {d["nativeFrames"]:,} 帧；后面三组检查点状态比较合计 {d["pairedCheckpoints"]:,} 个，另有入口逐帧比较。原生差异、绘制修改、WebGL 错误均为 0。'
    text+='关闭新版环境效果与真实 v040 渲染器八关逐像素一致，开关能恢复；第一／三／五关动态掩码外像素不随表现时间改变，关闭动态后冻结状态完全静止。第一／五关远景没有改动检查的实体／机关像素；其他五关像素不变。'
    text+='鼠标点击环境动态、远景及开始战役通过；实际独立包与故意缺失两张远景的兼容场景也能进入，开局 98 条备用生命。\n\n'
    text+=f'既有 241 个美术目录文件与 v040 包字节相同，新远景原图均为 1774×887，逐字节复制和哈希核验通过。三关实际同帧对照视频为 {d["video"]["duration"]:.2f} 秒、1920×1080、30fps、720 帧，完整解码通过，无配音。已查看丛林／雪原同帧画面、瀑布截图及视频抽帧；这不代替用户试玩验收。\n\n'
    text+='独立电脑版与默认启动入口更新至 v041；旧包、视频、原图和存档保留。没有新安卓包，没有荣耀 WIN 真机验证，没有八关完整通关；旧第七／八关拼接问题和密集人群分片仍保留在待修列表中。\n'
    (Q/'HANDOFF.md').write_text(text,encoding='utf-8')
root=R/'HANDOFF.md';old=root.read_text(encoding='utf-8')
if '# v041 水流树冠动态与丛林、雪原远景' not in old:root.write_text(old+'\n\n'+text,encoding='utf-8')
d['defaultLauncherUpdated']=True
(Q/'delivery.json').write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
shutil.copy2(Q/'HANDOFF.md',P/'交接说明.md');shutil.copy2(Q/'delivery.json',P/'修正版检查.json')
for n in ['先读我.txt','本次测试.txt']:
    a=P/n;b=P/('上版v040'+n)
    if a.exists() and not b.exists():a.rename(b)
(P/'先读我.txt').write_text('魂斗罗 HD v041 电脑版环境效果预览\n\n运行 ContraHD.exe，或使用工作区 launch-atmosphere-v041.cmd。\n方向键移动，Z 射击，X 跳跃，Esc 菜单，F11 全屏。\n\n关卡练习可选择第一关丛林、第三关瀑布、第五关雪原查看环境效果。\n菜单“环境动态”控制树冠、水流、瀑布及飘叶／雪花；“丛林与雪原远景纵深”控制第一／五关远山。\n新战役／练习开局一次给予 99 条总生命，旧存档保留原生命。\n本轮为电脑版预览；第七／八关旧贴图拼接仍待修复。完整原则、提示词位置和测试边界见交接说明.md。\n',encoding='utf-8')
launcher=R/'launch-playtest.cmd';s=launcher.read_text(encoding='utf-8')
if 'ContraHD-PC-v041' not in s:
    marker='if exist "dist\\ContraHD-PC-v040\\ContraHD.exe" (';assert marker in s
    s=s.replace(marker,'if exist "dist\\ContraHD-PC-v041\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v041\\ContraHD.exe"\n) else '+marker,1);launcher.write_text(s,encoding='utf-8')
print(json.dumps(dict(complete=True,version='v041',package=str(P),nativeFrames=d['nativeFrames'],videoSeconds=d['video']['duration'])))
