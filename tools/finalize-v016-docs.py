from pathlib import Path
import json
R=Path(__file__).resolve().parents[1]
names=['stage1-report.json','weapon-report.json','weapon-extra-report.json','presentation-report.json','continuity-report.json','art-report.json']
reports=[json.loads((R/'verification-v016'/n).read_text(encoding='utf-8'))for n in names]
assert all(r['passed'] for r in reports)
main,weapons,extra,presentation,material,art=reports;total=sum(d.get('frames',0)for d in reports)
assert main['fullStage1Complete']
principle=(R/'build-cache/before-v016/HANDOFF.md').read_text(encoding='utf-8').split('\n# ')[0].strip()+'\n'
body=f'''# 魂斗罗 HD · 最新交接 v016

用户继续指出 v015 关底图割裂，并要求 BOSS 与墙上机械增加高清金属光泽。v015 的程序对照通过没有代表用户认可画面。本轮以用户附图对应的原版关底状态复查和调整，只修改本端口显示。

树林深处统一用世界坐标，树冠在原版轮廓附近过渡，避免前景遮挡使整棵树重新起算；原平台草沿改为短苔草与岩面过渡，去掉旧长叶素材的大黑底。草沿下方渐变到同一世界坐标岩壁；只在原版已识别的草沿内部补远景背景，不改变空白天空、可走轮廓或碰撞。关底原生 CHR 配方 0x19 的树林按其实际构图识别，不能误当普通配置的草地。

BOSS 银色框架、蓝色装甲、墙炮与装甲盖增加区分材质的光泽：冷色钢材反射、原有倒角上的窄高光、蓝色涂层的宽反光、细拉丝。由原版图块/CHR/属性确定金属范围，非全屏蓝色滤镜。红色核心、炮口暗腔、黑色空白和原版破坏/关门时序保留；金属无独立闪光动画。8 像素破坏片段仅在原版基地 CHR 银行下按已确认的金属图案回退。

新增 pc-app/stage1-surface-v016.js，替换 index.html 的渲染脚本引用，game.js 与 v015 逐字节一致。核心、角色、子弹/爆炸、动作、输入、存档、碰撞、AI、地图 RAM 均未改。仍用同一 WebGL 上下文两遍显示。

{total:,} 帧本轮对照通过：整关 {main['frames']:,} 帧（其中 {main['route']['frames']:,} 帧原版输入击破 BOSS 并进入第二关）；隔离武器 {weapons['frames']+extra['frames']:,} 帧；HUD/日版过场 {presentation['frames']:,} 帧；材质/机关 {material['frames']:,} 帧。隔离武器使用两个核心相同前置，不代表自然拾取。材质专项检查金属变化仅落在原版金属范围、开启/关闭环境动态、绘制只读、CPU/RAM/OAM 保持一致。自动检查不代替美术审阅。

新素材及最终提示词在 art/v016-scene，使用 imagegen 技能与已授权内置 image_gen 备用渠道。grass-rock.png 为 2172×724 原件，复制后字节与生成器原文件一致，没有程序修改 PNG。实际预览看 verification-v016/review.html 与 finish-boss.png。旧版本包保留；本轮包 dist/ContraHD-PC-v016.zip，默认启动 v016。

第一关单人已观察状态是本轮验证边界；不能据此宣称其余七关、双人或所有可能动作组合验收完成。用户仍需审阅画面效果。后续交接必须保留文首全部原则。详细证据见 docs/HANDOFF-v016-2026-11-22.md。
'''
detail=f'''# v016 场景衔接与金属光泽 · 2026-11-22

本轮需求、实现与边界如下。用户提供的是 v015 实机图：地图依然像几块拼接，BOSS 和墙上机械缺少金属高清光泽。不能用 v015 旧检查反驳画面反馈。备份在 build-cache/before-v016；仅修改 ports/contra-hd-jp。

{body.split(chr(10)+chr(10),2)[2]}

## 文件与原始素材

- pc-app/stage1-surface-v016.js 从 v015 显示器派生，保留单上下文 FBO，增加树冠/深林分层采样、草沿过渡、原版配方限定的金属材质。
- pc-app/index.html 引用新脚本，版本 0.16；pc-shell/package.json 为 0.16.0。game.js、playtest/jp-core.js 及所有既有角色/世界/战斗/过场脚本逐字节保持 v015。
- art/v016-scene/grass-rock.png：2172×724，不透明原件，SHA256 {art['sha256']}。production-manifest.json 记录生成器绝对路径、尺寸和复制核对；grass-rock-prompt.txt 记录最终提示词；内置 image_gen 模式。
- 现有 v015 岩壁、树林、远山与两张机关画集继续使用；本轮 BOSS 主体是已接入画稿的材质升级，不能写成重新生成了整套 BOSS 动作或所有关卡资源。
- 金属纹理用原有画稿的明暗/倒角、连续环境反射与细拉丝着色，不新增炮口、炮管、机关状态或独立动画时钟。树冠微风、水流由既有环境开关控制。

## 验证

- stage1-report.json：{main['frames']:,} 帧，原版输入、CPU 寄存器、RAM、OAM 对照；通关进入第二关。单人区段 0–12 与已观察角色/弹丸/图元覆盖。套件 version 字段仍是 v013，不是被测包版本。
- weapon-report.json 与 weapon-extra-report.json：{weapons['frames']+extra['frames']:,} 帧，165 个相同前置的隔离武器显示场景，不是自然拾取证明。
- presentation-report.json：{presentation['frames']:,} 帧，HUD 数量、暂停、日版原生过场的展开/手部状态/逐字日文/淡出及第二关转场回归。
- continuity-report.json：{material['frames']:,} 帧，11 个原版固定机关源状态，金属不被地表材质覆盖，分类以外像素与未改底图一致，旧底图红色探针不能污染岩壁内部；增加关底、河岸墙炮、230 帧原输入推进后的基地变化、过场绕过的金属作用范围检查。初版把已进入过场的 5331 状态误称为关门金属样本而失败；保留在 first-pass，不当成最终通过证据。最终根据真实 routine 明确区分世界显示与过场。
- art-report.json：生成器原件复制字节/实际尺寸/提示词核对；三张同状态原版帧与 v015 完全相同。
- 总计 {total:,} 帧通过；性能另采 180 个单核心 tick，不加入对照帧数。该样本受机器和并发负载影响，不能保证所有场景稳定 60 FPS。
- verification-v016/review.html 为 v015/v016 同状态实机滑块对照，图像来自运行结果；finish-boss.png 为用户附图同一原版状态，非概念图。
- build-cache/v016-packaged-load.json 与 v016-package-integrity.json 验证实际独立包加载、新素材引用、单 GL 上下文、原版 HUD/日版过场、源文件字节一致、ZIP CRC、旧 v015 ZIP 未改及交接原则。以最终文件 passed 值为准。

## 后续

继续根据用户实际画面反馈修正第一关，不提前宣称用户认可；全游戏内容、难度、规则、原版动作、障碍点、跳跃点、伏兵等原则始终不变。其余七关/双人/其他提示没有同等级验收。
'''
(R/'HANDOFF.md').write_text(principle+'\n'+body,encoding='utf-8')
(R/'docs/HANDOFF-v016-2026-11-22.md').write_text(principle+'\n'+detail,encoding='utf-8')
(R/'README.md').write_text(f'''# 魂斗罗 HD · PC 开发预览 v0.16

运行 launch-playtest.cmd 或 dist/ContraHD-PC-v016/ContraHD.exe；独立包 dist/ContraHD-PC-v016.zip，解压后保留整个文件夹，无需安装 Python、Node 或模拟器。旧包保留。

本轮调整第一关树林、短苔草与岩壁衔接，BOSS 银色框架、蓝色装甲和墙炮增加金属光泽。游戏内容、难度、规则、原版动作与时序、碰撞、障碍点、跳跃点、伏兵和触发位置全部不改，完整原则见 AGENTS.md 和每份交接。

{total:,} 帧对照通过，包含原版输入第一关通关。其他七关、双人和全部可能组合未做同等级验收，画面仍需用户审阅。对照 verification-v016/review.html，最新交接 HANDOFF.md，详细交接 docs/HANDOFF-v016-2026-11-22.md。

新素材、最终提示词、原件核对在 art/v016-scene，使用内置 image_gen 模式。金属是既有画稿的显示材质升级，没有另加机关动作。

方向键移动/瞄准，Z 射击，X/空格跳跃，Enter 原版开始/暂停，Esc 菜单，F11 全屏。普通枪按原版规则反复按下开火。菜单可切换高清人物/特效/过场、地图和环境动态，存档格式兼容。
''',encoding='utf-8')
(R/'PC-README.txt').write_text(f'''魂斗罗 HD PC 开发预览 v0.16
双击 ContraHD.exe。移动整个解压文件夹，不要只复制 EXE。
本轮：第一关场景衔接、BOSS/墙炮金属光泽。
只做高清化；原版内容、规则、难度、动作时序、地图障碍点、跳跃点、伏兵、碰撞和触发时机不变。
方向键移动/瞄准；Z 射击；X/空格跳跃；Enter 开始/暂停；Esc 菜单；F11 全屏。
{total:,} 帧本轮对照通过，仅为第一关单人已观察状态，不表示全游戏验收完成。
''',encoding='utf-8')
p=R/'launch-playtest.cmd';p.write_text(p.read_text(encoding='utf-8').replace('ContraHD-PC-v015','ContraHD-PC-v016'),encoding='utf-8')
print('v016 documents updated; total',total)
