from pathlib import Path
import hashlib,json,shutil
R=Path(__file__).resolve().parents[1];Q=R/'verification-v047';P=R/'dist/ContraHD-PC-v047'
comparison=json.loads((Q/'comparison-report.json').read_text(encoding='utf8'))
assert comparison['passed']
for mode in ['checks','features','visual','ui','fallback','metadata-fallback','atlas-fallback','atlas-image-fallback','package']:
 assert json.loads((Q/(mode+'-report.json')).read_text(encoding='utf8'))['passed'],mode
exe=json.loads((Q/'executable/pc-verification.json').read_text(encoding='utf8'))
assert exe['passed'] and exe['version']=='0.47.0',exe
old=(R/'verification-v046/HANDOFF.md').read_text(encoding='utf8')
principles=old[old.index('## 高清重制不可变原则（每份交接继续保留）'):]
med=comparison['medianBootMilliseconds']
intro=f'''# v047 高清资源加载优化

2026-11-28，用户要求继续完善游戏、优化高清资源加载。本轮仅修改 ports/contra-hd-jp 的电脑版资源初始化与构建流程，没有新生成美术、视频或安卓包。旧 v046 独立包、素材、视频与玩家存档保留。

## 实际改动与效果

把每次启动重复执行的八关图集裁切／合成提前到构建阶段，导出原 v046 初始化器生成的 32 张画布与原有 Map／Set／数组引用图；游戏直接恢复同样图集、配方、槽位、匹配优先级与共享引用。世界图、动态破坏、机关和后续修正仍由原初始化链处理。基础 GL 初始化先绑定占位纹理，在首帧绘制前由原版选关逻辑绑定真实图集。canvas-0.png 和 continuousArt 是旧构建导出证据，既不作为新运行前提，也不装入新包；原素材继续保留作回退。

PNG 仅做无损重新编码；尺寸未缩小、没有有损压缩或降低图像分辨率。32 张运行 PNG 从 66,355,333 字节变为 50,460,464 字节，构建工具逐一验证解码 RGBA 不变。浏览器内再次对照 v046 原画布与 v047 恢复画布，32 张 RGBA SHA256、全部选用字段、Map 顺序与引用图摘要完全一致，见 atlas-parity-reference.json、atlas-parity-prepared.json。运行图集及元数据为构建产物，非新 AI 素材。

独立的世界图／注册字段读取并行；渲染器图片复用且并发上限为 6。相同资源 JSON／bin 请求在本次启动中复用响应字节，但每个消费者独立 clone 和解析，不共享可变解析对象。不是跨启动持久缓存。图集加载、格式或尺寸异常会回到原有合成流程；旧图片、原 JSON 及紧凑 JSON 回退保留。没有把整关图片延迟到进入关卡才补齐，也没有高清与原版在游玩中自动混切。

同机三轮交替运行、每次新建 Electron 隔离用户目录：v046 为 10.232／8.579／8.694 秒，中位 {med['baseline']/1000:.3f} 秒；v047 为 7.500／7.407／7.451 秒，中位 {med['boot']/1000:.3f} 秒，降低 {comparison['loadTimeReductionPercent']:.1f}%。计时从页面导航至全部高清就绪，非 EXE 进程启动计时；没有清空操作系统磁盘缓存，不能称物理磁盘冷启动，也不能承诺所有电脑或手机同样耗时。Performance decodedBodySize 资源合计从 234,353,997 降到 163,483,370 字节，减少约 30.2%；这不是显存／内存峰值指标。原素材保留用于故障回退，因此安装包增大，不能宣称包体缩小。

## 本轮验证

checks 的实际路线定点与隔离绘制场景继续通过；与 v046 同名截图对比见 comparison-report.json，全部像素一致。八关短路线对照 960 原生帧，另八关入口对照 768 帧和过场 7,600 帧；RAM／OAM／VRAM 不一致为 0、绘制修改原生状态为 0、GL 错误为 0。3 原生步／1 次呈现继续保留全部原生步骤。天气安全遮罩外绘制像素为 0，开关、重复绘制与原生暂停冻结通过。检查脚本复用 v045／v046，内部版本字段含旧版本；实际加载目标为 preview-v047.html，不能把脚本标签当成旧包验证。

源页面真实鼠标点击开始、缺可选材质与远景、缺紧凑 JSON、缺预合成元数据、缺单张预合成 PNG 分开验证，均能进入游戏。实际打包页面鼠标点击通过。实际 ContraHD.exe 用独立验证目录运行，通过八关进入、音频、状态恢复、存读档；正常玩家目录未读写。源码和包内新文件 SHA256 见 package.json，核心、ROM、main.cjs、preload.cjs 与 v046 字节相同。game-loading-v047.js 与 v046 游戏脚本仅验证报告版本号不同。

## 操作、维护与边界

新版为 dist/ContraHD-PC-v047，完整解压后运行 ContraHD.exe；默认 launch-playtest.cmd 指向 v047，旧包不变。不要单独复制 exe。新战役／练习仍一次赋 99 条总生命；旧存档生命不改。方向键移动／瞄准，Z 射击、X 跳跃、Enter 原生暂停、Esc 菜单，支持标准手柄。

prepare-loading-v047.py 生成页面和加载补丁；run-loading-v047.cjs --mode=export 从 v046 初始化边界导出构建图集，optimize-atlases-v047.py 保留可达字段并无损编码。修改 materials-v010.js、campaign-materials-v011.js、stage1-materials-v013.js、stage1-surface-v016.js 源初始化器时必须重新导出和验证图集；打包工具会拒绝源 SHA256 与清单不一致。atlas-parity 两种模式必须继续通过。verify-loading-v047.ps1 执行交替测速与基础检查；package-loading-v047.py 在验证通过后装配新包，不覆盖既有包。

本轮没有重跑全套 23,495 帧长路线；既有第一／二关完整通关记录来自前轮，其余仅短路线／隔离绘制检查，不能称八关完整通关。第三关石头仅继承已确认扣血与孤立落石死亡样本，完整击碎和完整 Boss 战未验证；用户描述的具体跳跃误死未复现。第八关下颌／头部接缝、眼柱重复、部分窄雪台落脚对齐仍是已知限制，本轮没有修复或替换这些美术。无安卓包、荣耀 WIN 真机、用户新美术验收，也没有重导出旧视频。没有对外发布或替用户发送消息。

'''
text=intro+principles
(Q/'HANDOFF.md').write_text(text,encoding='utf8')
shutil.copy2(Q/'HANDOFF.md',P/'交接说明.md')
readme='''魂斗罗 HD PC v047 高清加载优化测试版

解压整个文件夹，运行 ContraHD.exe；不要只取 exe。
同机三轮完整高清加载中位数约 8.69 秒 → 7.45 秒，启动读取量减少约 30%；实际耗时取决于电脑。
预先整理八关图集、并行读取和复用资源；图片尺寸与画质不降低。原资源保留作故障回退，因此安装包略大。
开始战役／关卡练习仍从 99 条总生命开始；旧存档保留原生命。

方向键移动／瞄准，Z 射击，X 跳跃，Enter 原版暂停，Esc 菜单；支持标准手柄。
本轮主要优化加载，前版已知的部分贴图接缝、雪地窄台与未复现的跳跃误死仍待继续验证。
本包为电脑版，非安卓。详细改动、测试与限制见交接说明.md。

'''
(P/'先读我.txt').write_text(readme+principles,encoding='utf8')
summary=dict(version='0.47.0',passed=True,comparison=comparison,executable=exe,package=json.loads((Q/'package.json').read_text(encoding='utf8')))
(P/'修正版检查.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf8')
handoff=R/'HANDOFF.md';current=handoff.read_text(encoding='utf8')
if '# v047 高清资源加载优化' not in current:handoff.write_text(current+'\n\n---\n\n'+text,encoding='utf8')
agents=R/'AGENTS.md';current=agents.read_text(encoding='utf8')
note='2026-11-28 v047：本轮仅优化电脑版高清加载，构建时预合成八关图集、6 并发图片读取与本次启动响应复用。32 张图集 RGBA／引用图对照一致，缺图集／单张 PNG 均回退。三轮隔离配置中位 8.694 → 7.451 秒，非物理冷盘、非手机承诺；原素材留作回退，包体增加。改动旧图集初始化器必须重新导出／无损整理并跑 atlas-parity；打包检查源 SHA。完整原则、99 命唯一例外、测试与已知限制见 verification-v047/HANDOFF.md。旧包／视频／存档保留，无新安卓、全八关通关或美术验收。\n\n'
if '2026-11-28 v047：' not in current:agents.write_text(note+current,encoding='utf8')
launcher=R/'launch-playtest.cmd';s=launcher.read_text(encoding='utf8')
if 'ContraHD-PC-v047' not in s:s=s.replace('if exist "dist\\ContraHD-PC-v046', 'if exist "dist\\ContraHD-PC-v047\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v047\\ContraHD.exe"\n) else if exist "dist\\ContraHD-PC-v046',1)
launcher.write_text(s,encoding='utf8')
(R/'launch-loading-v047.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v047\\ContraHD.exe"\n',encoding='utf8')
assert (R/'pc-app/game-loading-v047.js').read_text(encoding='utf8')==(R/'pc-app/game-refinements-v046.js').read_text(encoding='utf8').replace("version:'0.46.0'","version:'0.47.0'")
print('Finalized handoff, package documentation and v047 launchers.',flush=True)
