from pathlib import Path
import json,hashlib,shutil
R=Path(__file__).resolve().parents[1];V=R/'video/visual-review-v060';D=R/'dist/video-visual-review-v060'
delivery=json.loads((V/'edit/delivery.json').read_text('utf8'));audit=json.loads((V/'edit/audit.json').read_text('utf8'));leaf=json.loads((R/'video/foliage-study-v061/cached-edit/summary.json').read_text('utf8'));assert audit['passed']
principles=(R/'verification-v060/HANDOFF.md').read_text('utf8').split('## 高清重制不可变原则（每份交接继续保留）',1)[1]
assert hashlib.sha256((R/'dist/ContraHD-PC-v060.zip').read_bytes()).hexdigest()=='9dbf73c804211bf1c0d0c141e224657268ffc7eac0a7f1c37aa119af88948484'
body='''# v060 画面加强分享视频与八关运行检查

2026-11-29。用户要求重剪90秒分享版，说明上次八关展示之后的画面加强、原版/高清对比及修整困难，并录八关实际运行以便检查。完整实录按用户最新偏好无旁白、无旁白字幕，仅游戏音乐/音效；分享版保留温柔清晰的合成女声。用户对“逐关检查还是连续全通”回答“都可以”，本轮交付逐关运行检查，不能称八关连续全通。

## 视频内容与来源

- 横版90秒：开头即相同状态的原版/HD动态对比；随后是上次八关分享v036与已交付v060的相同第一关起点/输入动态对比。第一关种子与路由SHA一致；原版画面来自独立未装高清过滤器的核心，CPU/OAM/VRAM按120帧抽查。后续包含八关实际运行片段。文案围绕画面连贯、动作帧衔接、破坏后材质与环境气氛，以及魔杰和AI并肩协作；没有被用户否定的工具品牌、搭背景等话术。这里的画面加强是v036上次八关分享到当前v060的变化，不谎称本轮又修改了正式游戏美术。
- 八关逐关实录约6分06秒，1920×1080/30fps/1倍速，MP4含八关章节。第一、二关沿用本次此前重新录制的v060正常三命完整分关通关素材；第三至八关重新运行已交付v060，独立原生三命关卡起点，使用控制器输入回放，到实际生命耗尽为止。这六关只覆盖开场/前段，未完成各关和Boss；不是八关连续通关，不伪装成所有Boss实战验收。死亡和画面瑕疵原样保留。未修改HP、武器、碰撞、生命或机关状态以完成录制。
- 视频配乐按观测到的原生帧曲目事件，用游戏包现有新版音乐重新对齐混音，并混入原生APU采样的音效；没有额外影视配乐。离线渲染的音频经atempo按原生采样长度同步，避免变调。不是操作系统Loopback原封录音；游戏运行画面不重绘、不改时序。

## 检查结果与边界

两片全片解码通过，1920×1080/30fps；90秒片峰值-2.0dBFS，长片-3.7dBFS，无检测到持续黑帧或解码错误。新录制94次CPU/OAM/VRAM同状态对照、49次完整状态绘制只读抽查通过；抽样与联系图不能代表每帧美术验收。生成语音沿用此前完全合成的女声参考，没有真人声音，听感仍由用户判断。

本轮抽查仍能看到第五关多人场景的原生扫描线/精灵容量导致人物分片，第三关草沿及机关周围的方块衔接等问题。完整实录予以保留；未修复此前所有跳跃误死、第三关落石/Boss、后期关卡接缝问题，不得以视频导出成功宣称解决。

## 树叶摆动可行性

已有v060有飘落叶片，原树冠画稿静止。本轮新增pc-app/foliage-preview-v061.js，只供独立预览，未被正式入口引用，未改游戏包。用独立、世界坐标锚定的局部枝叶几何和根部旋转展示摆动；不移动原图UV、树干、平台或碰撞。不是把所有原画树叶拆开重做，因此不能称整棵树已完成动画。8秒对照来自相同真实运行帧，非整段冻结截图的实录替身。

首次原型逐帧绘制252片叶子，CPU中位约8.6ms；缓存枝叶后中位约1.2ms，但采样建缓存的P95仍约24.1ms（与其他录制/编码并行，非独立性能基准）。缓存版仍需消除首次读回和动态分配尖峰，并补齐素材分层、遮挡及全关锚点，不能直接加进正式版，更不能保证手机帧率。局部预览已目视检查；新增细小枝叶与原画锐度仍有区别，整体观感由用户判断。自然的整片树冠摆动需要枝叶分层和补齐后方底图；不能恢复用户否定的整图扭曲方案。飘落叶片和局部枝梢较容易，完整植被动画需要额外美术整理。

## 复现与保存

tools/probe-eight-review-v060.cjs准备三命起点范围；record-visual-review-v060.cjs录制；compose-visual-review-v060.py剪辑与混音；audit-visual-review-v060.py检查；record-foliage-study-v061.cjs/finish-foliage-study-v061.py录制并输出独立枝叶预览。来源路由/种子哈希、帧范围、音乐事件在source/和实录说明.json。所有Electron录制采用独立profile与存档IPC；不读取或覆盖用户实际存档。正式PC v060 ZIP的SHA256未变；旧视频/原件/独立包/素材/存档保留，未发布，无新安卓包或手机真机测试。

## 高清重制不可变原则（每份交接继续保留）
'''+principles
(V/'HANDOFF.md').write_text(body,encoding='utf8');(D/'交接说明.md').write_text(body,encoding='utf8');(R/'video/foliage-study-v061/HANDOFF.md').write_text(body,encoding='utf8')
note='''先看：和AI并肩-原版高清对比-90秒.mp4
横版、温柔合成女声；包含原版/HD以及上次八关分享/当前版本的动态对比。

检查游戏：八关逐关实录-游戏原声.mp4
约6分06秒；无旁白/旁白字幕，保留游戏音乐和音效。MP4包含八关章节，另附八关观看时间点.txt。
前两关为完整分关通关，后六关为当前三命起点的实际前段检查，保留生命耗尽，不是八关连续通关或所有Boss实战。

树叶试样：树梢摆动-局部试样-8秒-缓存版.mp4
只验证局部枝梢动画方向，尚未并入正式游戏；不是所有原画树叶已完成动画。
旧版8秒试验片保留用于比较，建议看缓存版。

正式游戏包保持v060。完整原则和检查边界见交接说明.md。
'''
(D/'先看这里.txt').write_text(note,encoding='utf8');shutil.copy2(V/'edit/share-contact.jpg',D/'分享版画面预览.jpg');shutil.copy2(V/'edit/eight-contact.jpg',D/'八关实录画面预览.jpg')
leafpath=Path(leaf['output']);reader=None
allfiles=delivery['outputs']+[dict(file=str(leafpath),bytes=leafpath.stat().st_size,sha256=hashlib.sha256(leafpath.read_bytes()).hexdigest())]
(D/'文件校验.json').write_text(json.dumps(allfiles,ensure_ascii=False,indent=2),encoding='utf8')
entry='2026-11-29 新视频交付：90秒原版/HD与v036/v060同起点动态对比，温柔合成女声；约6分06秒八关逐关原声实录，前两关完整分关通关，后六关三命起点实际前段，非连续八关通关。独立树梢摆动缓存试样未并入正式游戏，原图UV不位移，P95仍需优化。视频解码/音量/状态抽查通过，人物分片等现有问题保留；正式包SHA不变，旧视频/包/存档保留，无发布/新安卓。输出dist/video-visual-review-v060，全部原则和证据边界见video/visual-review-v060/HANDOFF.md。\n\n'
p=R/'AGENTS.md';old=p.read_text('utf8');
if entry not in old:p.write_text(entry+old,encoding='utf8')
print(json.dumps(dict(done=True,outputs=allfiles,formalGameUnchanged=True),ensure_ascii=True))
