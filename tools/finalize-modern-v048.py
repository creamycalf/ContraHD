from pathlib import Path
import json,hashlib,shutil,statistics
R=Path(__file__).resolve().parents[1];Q=R/'verification-v048';P=R/'dist/ContraHD-PC-v048'
def read(p):return json.loads(p.read_text(encoding='utf-8-sig'))
checks={name:read(Q/(name+'-report.json')) for name in ['checks','visual','modern','comparison','ui','atlas-fallback','atlas-image-fallback','atlas-all-fallback','entry-fallback','entry-corrupt','no-parallel','music-fallback','ending-fallback','fallback','metadata-fallback','ending-timeline','package']}
assert all(v['passed'] for v in checks.values())
exe=read(Q/'executable-release/pc-verification.json');assert exe['passed'] and exe['version']=='0.48.0' and len(exe['stages'])==8
package=read(Q/'package.json')
for name,digest in package['sourceHashes'].items():assert hashlib.sha256((P/'resources/app/game/pc-app'/name).read_bytes()).hexdigest()==digest,name
(Q/'package.json').write_text(json.dumps(package,ensure_ascii=False,indent=2),encoding='utf8')
principles=(R/'verification-v047/HANDOFF.md').read_text(encoding='utf8');principles=principles[principles.index('## 高清重制不可变原则（每份交接继续保留）'):]
c=checks['comparison'];m=checks['modern'];rows=m['entries'];ms=[e['ms'] for e in rows]
runtime=read(R/'art/v048-runtime/manifest.json');music=read(R/'art/v048-music/manifest.json');ending=read(R/'art/v048-ending/production.json');timeline=checks['ending-timeline']
text=f'''# v048 性能、直接入关、高清结尾与原曲改编

2026-11-28。用户授权：进一步提速；取消关卡过场、直接进入关卡；保留结尾演出并高清化、改写制作字幕；按原曲改编热血动感音乐。用户把具体音乐风格交由本次判断，采用电子摇滚。范围仅 ports/contra-hd-jp 的电脑版，保留 v047 及更早源码、独立包、视频、原素材与存档。

## 本轮明确授权及不可变边界

关卡过场的展示与等待可取消，结尾演出保留，字幕内容和音乐配器可改。这些是本轮新的表现授权；游戏内容／难度／规则／地图／人物与机关／Boss 动作的不可变原则继续有效，唯一玩法例外仍是先前授权的新战役／练习一次 99 条总生命。此前只在第 1／5 关尝试远景的范围不扩展；结尾专用镜头不是新的可游玩地图。

## 性能与画面一致性

32 张预合成图集换成无损 WebP，原 PNG 留作回退。尺寸不变，构建解码逐字节比较 RGBA；浏览器再次核对 32 张画布 RGBA 与全部 Map／Set／配方／槽位／引用图摘要，相同摘要 {c['atlasGraphSHA256']}。图集存储从 {runtime['pngBytes']:,} 字节降至 {runtime['webpBytes']:,} 字节，没有降分辨率或有损压缩。最终地图和机关绘制截图与 v047 对比 {len(c['captures'])} 张完全一致，另六个同输入性能检查点截图一致；结尾是用户要求的新画面，不能据此宣称结尾与旧图逐像素一致。

复杂着色器使用完全相同的 shader 文本，提前发起编译，与图集读取重叠，在必要时等待完成。按 [Khronos 扩展规范](https://registry.khronos.org/webgl/extensions/KHR_parallel_shader_compile/) 非阻塞轮询完成状态；不支持扩展时正常同步等待，没有降低 shader 质量。无扩展模拟启动与 UI 检查通过。

重复的 Boss 修补扫描先逐源图块检查，当前视口没有目标配置时不执行无效的逐像素扫描；第八关相同相邻部件查询按本帧原生网格复用。没有缓存会变化的机关／碰撞结果，没有降低原生帧率或改变输入。八关短路线 960 原生帧对照、绘制只读、原生暂停与安全遮罩检查通过。原有追帧机制仍保留全部 60 Hz 原生步骤，每批只画一次。

同机三轮交替、每次独立新 Electron 用户目录：v047 7.424／14.504／7.927 秒，中位 {c['bootMedian']['baseline']/1000:.3f} 秒；v048 6.929／7.342／6.761 秒，中位 {c['bootMedian']['boot']/1000:.3f} 秒，降低 {c['bootReductionPercent']:.1f}%。保留第二次 v047 的较大测值，未删样本。计时为源码页面导航到全部高清就绪，非 EXE 进程启动或物理冷盘；操作系统磁盘缓存未清，不承诺所有设备同值。受测启动读取量约 163.5 MB → 147.7 MB；这不是运行内存／显存峰值或安装包大小。保留旧格式回退会增加包体。

实际帧性能对照包括原生运算、HD 绘制与 gl.finish，固定相同输入，暖机 12 帧再量 30 帧。第 1／3／5／6／7 关入口检查点中位耗时约减少 9～15%，第 8 关入口约减少 2%。这不是八关所有场景的帧率承诺，不能称全场景稳定 60 FPS；中后段仍可能较重。详细数据见 comparison-report.json 与 render-*-report.json。

## 直接入关与状态缓存

初始入口沿用原 Start 输入，运行原版开场出生物理过程，直到玩家处于正常状态、落地且原生 Y 坐标连续稳定四帧；不再仅因例程切到 4 就把仍在生成的角色当成完成，也不固定等 950 帧导致无人操作时已被敌人攻击。构建时在这个原生状态生成八份入关缓存，未直接写角色位置、例程、碰撞或伤害。缓存均在 99 命赋值前捕获，CPU 备用生命仍为原生 2；gzip 仅无损存储。运行时先校验 ROM SHA256、采样率、gzip SHA256、关卡及原生例程；恢复到普通 core，避免重放练习选关的一次性 CPU 钩子。音频采样率不同、缺失、超时、格式／校验错误均重新按同一路径初始化，不能卡住开始。检查工具验证最终高清画面和原生玩家状态；不能把被高清过滤器清除人物后的原生帧缓冲只有四种颜色，或原版出生保护期间某帧人物闪烁不可见，误判为资源失败。

本轮八关缓存读取／恢复用时约 {min(ms):.1f}～{max(ms):.1f} 毫秒；这是完整高清就绪后的状态初始化部分，不含首次高清加载、AudioContext 准备或整个 UI 点击延迟。与同版正常原生启动的入口 RAM／OAM／VRAM 一致，再配对 120 帧操作／关，共 960 帧，差异为 0。缓存只用于新战役和关卡练习；读取旧存档仍恢复原状态和原生命，不套入新入口或补命。跳过过场后恢复仍按住的方向／射击／跳跃输入，不要求松开再按。

过关后的原生对话／任务地图隐藏快进，逐个执行原生帧，遇到可操作帧立即停；不直接写例程、生命、武器、积分、碰撞或位置。真实第 1 关路线留下的过关状态与第 2 关开场状态，分别和执行同样数量原生帧的 core 对照一致。第 8 关结尾不在这个跳过条件中，结尾后原版提高周目难度的流程也保留。

## 高清结尾与署名

结尾近景直升机撤离、远景岛屿与原版爆炸窗口保留。位置／入场与离场读原生 CHR／调色板／OAM 和真实例程；近景通过原生图块锚点定位，驾驶员、旗灯局部只在原精灵范围采样新画面并保留扫描线裁剪。远景机体参考原机身栅格主轴，在原 OAM 包围盒内适配；这属于近似高清呈现，尚无用户美术验收，不宣称每个远景姿态已达到原像素完全等形。爆炸采用原生实体窗口的柔边发光，不把结尾植入新计时或战斗状态。游戏最后一次 HD 画面在原版结束淡出时保留，避免突然露出原版像素地图。

署名：制作人：魔杰；游戏策划人：魔杰；创意与美术指导、场景与角色设计、程序开发、动作与画面整合、音乐改编与音效、测试与性能优化、并肩协作：魔杰、AI。结尾另有玩家感谢与“爱好者高清改编团队 · 原作：KONAMI”，区分本项目与原作制作名单。字幕卡随原版 credits 行号切换，保留原生整体结束时机。

使用 imagegen 技能的内置工具制作两份素材，不是 AutoDoubao：四分区结尾图集 {ending['dimensions'][0]}×{ending['dimensions'][1]}，以及局部重绘参考帧 {ending['patch']['dimensions'][0]}×{ending['patch']['dimensions'][1]}。原件逐字节保存在 art/v048-ending；完整提示词 prompt.txt／patch-prompt.txt、工具模式、源路径、尺寸、SHA256、使用范围及观察记录见 production.json。局部参考帧中生成器修改的其他部分不接入游戏；无新关卡地图。素材按真实尺寸交付，不称 4K。

结尾测试使用明确标注的隔离演出状态，从 ROM 的过关清理例程进入，避免测试入口带入旧敌人精灵。不是全八关通关录像。覆盖近景、远景、爆炸、五组字幕卡，绘制修改原生状态为 0；完整结尾推进到第 {timeline['phases'][-1]['n']} 个测试帧后，原生返回第 1 关下一轮流程，未卡字幕页。实际完整第 8 关 Boss 战仍未验证，不能把演出测试说成八关全通。资源缺失时结尾可回退，字幕卡不依赖生成图片。

## 原曲电子摇滚改编

八关探索音乐由本机日版 ROM APU 的音高、门控、音量包络和原生 60 Hz 音符时间转录后重配器。转录仅在离线音乐生成 fixture 中冻结游戏 RAM 并清除临时音效槽，正式游戏没有这些写入。新版本入口生成的音轨与该入口对齐。主旋律／贝斯音符保持，加入谐波失真吉他、低音、新摇滚鼓点、基于原曲细分的节奏、少量立体声延迟；素材是程序合成配器，不是真实乐手录音或人声演唱，不称完整专业录音棚配乐。

轨道为 32 kHz 立体声 Ogg，共 {len(music['tracks'])} 首；谱面事件、生成源码、输入和输出哈希、循环参数见 art/v048-music/manifest.json 及 verification-v048/state-music-*.json。原曲部分有颤音／乐句变体，循环按音符起点与主周期匹配并做短淡化；不宣称每个循环是完整原 APU 字节重复。第 1 关 24 秒试听在 art/v048-music/第一关-电子摇滚试听.mp3。初稿另存 verification-v048/music-draft-before-sync，不装包。

音轨进关后懒加载，不计入高清就绪门槛；解码缓存最多两首，音频失败不阻挡游戏。菜单新增“电子摇滚改编／原版音乐”，音量同时控制两者；菜单和原版暂停停止改编轨道。Boss／死亡／过关／结尾的原生曲目切换保留。为保留反馈，原生 APU 轻混在改编曲下方，并未做原音乐与音效的专业源分离；旧存档的原曲相位与改编时点不保证完全一致，尚待听感与实战验证。所有原生 APU 运算与采样本身保留。缺音轨检查通过，八首浏览器解码、暂停、切原版及绘制只读通过；用户听感尚未验收。

## 包、验证与维护

dist/ContraHD-PC-v048，完整解压运行 ContraHD.exe，默认 launch-playtest.cmd 指向 v048；另有 launch-modern-v048.cmd。复制的 {package['preservedFiles']} 个旧游戏文件保留，新入口独立。核心、ROM、preload 与 v047 字节不变；main.cjs 仅增加 WebP／Ogg／gzip／MP3 MIME 类型，不改用户目录或存档 IPC。旧玩家目录未读写，实际 exe 的诊断使用独立目录。

源页面、实际打包页面鼠标开始、实际 exe 八关进入、声音／状态恢复／存读档分别通过。另分别测试缺 WebP 包、缺单张 WebP、两代预合成包均缺、缺／损坏入关缓存、缺音乐、缺结尾、缺可选远景材质、缺紧凑 JSON、无并行编译扩展。检查脚本部分继承 v045／v046 内部版本字段，实际入口为 preview-v048.html，包内 index.html 为该文件副本。不是新的安卓包，也没有荣耀 WIN 真机验证。

维护工具：prepare-modern-v048.py 生成版本入口和性能代码；prepare-lossless-v048.py 无损转码并逐像素验证；export-entries-v048.js／prepare-entries-v048.py 建立校验绑定的入口；export-music-v048.js、analyze-music-v048.py、render-music-v048.py、finish-music-v048.py 生成音乐；prepare-ending-v048.py 记录原件与注册信息。修改原图集初始化器须沿 v047 的导出流程重新整理并跑 atlas-parity；包工具拒绝源哈希不一致。生成器不会替代人工画面／听感验收。

本轮未重跑 23,495 帧长路线，也未完成八关全通；既有第 1／2 关完整路线记录仍来自前轮，其余是短路线／隔离场景。第 3 关落石完整击碎、完整 Boss 战及用户具体跳跃误死仍未复现验证；第 8 关眼柱重复、头／下颌贴合和部分窄雪台仍是已知限制。本轮未宣称贴图清零或用户美术认可。没有重导出旧视频、对外发布或发送消息。

'''+principles
(Q/'HANDOFF.md').write_text(text,encoding='utf8');shutil.copy2(Q/'HANDOFF.md',P/'交接说明.md')
readme='''魂斗罗 HD PC v048 测试版

完整解压整个文件夹，运行 ContraHD.exe；不要只复制 exe。
新版继续优化高清加载与运行，开始／练习直接入关，保留并高清处理结尾演出。
结尾制作人、游戏策划人为“魔杰”，其他制作职位为“魔杰、AI”。
菜单可选“电子摇滚改编”或“原版音乐”；前者按原曲旋律重新配器。音乐失败可继续游戏。
本机三轮源码测试高清就绪中位约 7.93 → 6.93 秒，实际电脑速度不同；高清就绪后入关状态初始化约几十毫秒，并非整个点击或进程启动计时。

方向键移动／瞄准，Z 射击，X 跳跃，Enter 原生暂停，Esc 菜单；支持标准手柄。
新战役／练习一次 99 条总生命；旧存档生命不改。旧包、视频、素材和玩家存档保留。
本包为电脑版，非安卓。音乐听感、结尾远景呈现及旧版已知贴图问题仍需试玩评价。
详见交接说明.md，技术检查不能替代完整八关通关或用户验收。

'''
(P/'先读我.txt').write_text(readme+principles,encoding='utf8')
(P/'修正版检查.json').write_text(json.dumps(dict(version='0.48.0',passed=True,comparison=c,modern=m,ending=timeline,executable=exe,package=package),ensure_ascii=False,indent=2),encoding='utf8')
handoff=R/'HANDOFF.md';previous=handoff.read_text(encoding='utf8')
if '# v048 性能、直接入关、高清结尾与原曲改编' not in previous:handoff.write_text(previous+'\n\n---\n\n'+text,encoding='utf8')
agents=R/'AGENTS.md';previous=agents.read_text(encoding='utf8')
note='2026-11-28 v048：用户新授权取消关卡过场、保留高清结尾、修改署名并按原曲改编热血音乐。32 张无损 WebP／原图集引用图一致；提前 shader 编译和重复修补扫描优化；新战役／练习读取绑定 ROM 的原生出生完成状态缓存，缺失／损坏回退。过关仅隐藏执行原生过场帧，结尾和 99 命唯一玩法例外保留。结尾制作人／游戏策划人魔杰，其他职位魔杰、AI；音乐菜单可切原版，Boss／结尾原生曲目保留。完整原则、生成提示词、性能测试与边界见 verification-v048/HANDOFF.md。无八关全通、用户美术／听感验收或新安卓真机验证。旧包、视频、原素材与存档保留。\n\n'
if '2026-11-28 v048：' not in previous:agents.write_text(note+previous,encoding='utf8')
launcher=R/'launch-playtest.cmd';s=launcher.read_text(encoding='utf8')
if 'ContraHD-PC-v048' not in s:s=s.replace('if exist "dist\\ContraHD-PC-v047','if exist "dist\\ContraHD-PC-v048\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v048\\ContraHD.exe"\n) else if exist "dist\\ContraHD-PC-v047',1)
launcher.write_text(s,encoding='utf8');(R/'launch-modern-v048.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v048\\ContraHD.exe"\n',encoding='utf8')
print('Finalized v048 package documentation, full principles and launchers.',flush=True)
