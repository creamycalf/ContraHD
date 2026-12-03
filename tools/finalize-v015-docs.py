from pathlib import Path
import json
R=Path(__file__).resolve().parents[1];read=lambda n:json.loads((R/'verification-v015'/n).read_text(encoding='utf-8'))
main,weapons,extra,presentation,continuous=[read(n)for n in ['stage1-report.json','weapon-report.json','weapon-extra-report.json','presentation-report.json','continuity-report.json']]
assert all(d['passed']for d in [main,weapons,extra,presentation,continuous])and main['fullStage1Complete']
total=sum(d['frames']for d in [main,weapons,extra,presentation,continuous]);principle=(R/'build-cache/before-v015/HANDOFF.md').read_text(encoding='utf-8').split('\n# ')[0].strip()+'\n'
summary=f'''# 魂斗罗 HD · 最新交接 v015

本轮用户明确指出：地图像拼接、特别割裂；跑动小怪以外的固定对象看不出高清化。前版的动作/内存检查不能证明画面质量，用户尚未认可美术效果。

已改第一关显示：岩壁、树林、草沿和远山使用同类连续高清画稿，纹理坐标跨原版小块连续，不再每 32 像素重起光照和纹理。原版图块/CHR/调色板识别材质范围，场景外轮廓和空白天空保留；树冠微风、水流继续只影响显示。修正了树林内部空白小格和森林/草沿交界处造成的方块孔洞。

重绘 wall-guns、fixed-guns 两张原版状态画集：保留原版关闭/展开、十二方向墙炮、红色旋转炮及装甲盖的原有状态，增强深色炮身、炮口、转轴、内槽和装甲厚度。关闭状态仍是原版装甲盖，不能提前露出炮管。固定图块与原版状态一一匹配，没有独立机关动画时钟。

本轮共 {total:,} 帧对照通过：整关 {main['frames']:,} 帧，隔离武器显示 {weapons['frames']+extra['frames']:,} 帧，HUD/日版过场 {presentation['frames']:,} 帧，固定机关/连续材质专项 {continuous['frames']:,} 帧。包含 {main['route']['frames']:,} 帧原版输入击破 BOSS 并进入第二关；CPU 寄存器、游戏 RAM、OAM 无差异。隔离武器探针使用两个测试核心相同前置，不能当自然拾取证明。

新增 pc-app/stage1-continuity-v015.js；game.js 只替换渲染器构造函数。jp-core.js、角色动作、子弹/爆炸、原版输入、碰撞、AI、关卡数据均与 v014 不变。素材六个生成器原件与提示词在 art/v015-continuity，未用程序改生成 PNG 像素。

本机包 dist/ContraHD-PC-v015/ContraHD.exe、dist/ContraHD-PC-v015.zip；默认启动脚本指向 v015。旧 v007–v014 包保留。其余七关、双人模式、全部 HUD 等未做同等级验收，不能宣称全游戏完成。详细实现、证据、已知边界见 docs/HANDOFF-v015-2026-11-22.md。
'''
detail=f'''# v015 第一关地图接缝与固定机关修订 · 2026-11-22

## 本轮目标与画面验收

用户指出 v014 地图拼接割裂，跑动小兵之外固定对象的高清辨识不足。这是美术/渲染质量反馈，不能用之前程序检查通过反驳或视为用户已经认可画面。仅修改 ports/contra-hd-jp，备份 build-cache/before-v015，保留旧独立包。

这次以原版地图材料身份、布局、颜色和边缘为约束：岩壁仍是橄榄绿岩面和黄色地衣，树林仍是深色棕榈林，草沿仍在原平台上沿，远山仍是浅色岩峰。原图元和真实卷屏位置决定显示；未改变地图或填入无关风格材质。连续纹理替代各小块独立重起的纹理/光照，原版轮廓来自既有源图元画稿，未知图元继续原有显示。

## 画稿和接入

使用 imagegen 技能，沿用已授权的内置 image_gen 备用渠道。art/v015-continuity 的六个 PNG 与生成器原文件逐字节相同。production-manifest.json 记载真实尺寸、模式、SHA256、原始绝对路径；同名 *-prompt.txt 为最终提示词。

- rock.png：1254×1254，连续深橄榄绿岩面和克制金黄地衣。
- forest.png：1536×1024，整片连续棕榈林，统一树干尺度、树冠与明暗。
- grass.png：2172×724，连续平台草沿与下垂叶片。
- mountain.png：1254×1254，连续浅暖色岩峰表面。
- wall-guns.png、fixed-guns.png：各 1254×1254，保持原版 4×4 状态顺序与画稿内框。

枪械画稿按原版像素状态图生成，保留原角度、炮口/转轴位置、轮廓、关闭/露出状态和颜色身份。新稿强化深色机件、炮口内壁、机械连接与装甲层次；没有加独立闪灯、自动开火或提前伸出炮管。两张画集共 25 个有效源格，含 23 个机关状态和 0x51/0x52 两个背景材料格，后两者不能当新增敌人。原版固定射手沿用既有精确姿态画稿，本轮不是对所有静止角色重新生成一套姿势。

UnifiedStageOneRenderer 继承 v013 渲染器，仅在第一关高清地图开启时增加连续材质显示。原始 32×32 配方与真实 CHR/属性匹配识别区域，8×8 边缘片段继续按同一源材质分类；天空、水面、机械图块、未替换原生精灵等受保护。材质用卷屏世界坐标连续采样，图块边界不重置。大纹理使用镜像重复使边缘颜色连续；树林只在树冠增加细微环境摆动，环境开关可关闭。

原版树林内部空白 CHR 不等于场景外的天空：只有精确命中的完整树林图元内部可以填入同一树林背景，外边缘仍以原轮廓裁切。森林与草沿/岩面之间不是场景外轮廓，不能沿内部连接再次套用独立图块透明孔洞。空白图案不进入材质哈希回退表，避免天空被误判成树林。

v015 在同一个 WebGL 上下文中两遍绘制，中间画面保留在 GPU 帧缓冲，不经画布传图或 CPU 读回。captureBase 只在专项验证显式调用时读取中间画面。也为同一个已呈现原版帧缓存只读图元分类；原版 OAM DMA/CHR 变化序号及色板变化使缓存失效。游戏继续前进时仍由原版状态更新，无独立游戏时钟。独立代表样本 180 个实际 tick 平均 {continuous.get('standaloneTick',{}).get('meanMs',0):.2f} ms，包含单个游戏核心和绘制；截图反复重绘耗时与实际逐帧运行耗时不同，不能据有限样本保证所有场景稳定 60 FPS。

game.js 仅从 StageOneMaterialRenderer 改为 UnifiedStageOneRenderer；核心、ROM、角色解析、动作时序、规则、输入、存档格式、地形/碰撞/埋伏点和触发时机均未改。v014 HUD、日版过场和其他七关资源保持原有接入。

## 验证与证据

- verification-v015/stage1-report.json：{main['frames']:,} 帧，{len(main['sequences'])} 序列，{len(main['checks'])} 检查；包含 {main['route']['frames']:,} 帧原版输入通关和区段 0–12，BOSS 击破后进入第二关。CPU 寄存器、游戏 RAM、OAM 对照一致，可见角色/弹丸/非空地图匹配无漏项。复用 v013 套件，version 字段是套件版本，不是被测包版本。
- weapon-report.json、weapon-extra-report.json：{weapons['frames']+extra['frames']:,} 帧，165 个隔离武器显示场景。两个测试核心使用相同武器前置，不是自然拾取/改装游戏功能。
- presentation-report.json：{presentation['frames']:,} 帧，v014 HUD、日版展开/手部动作/逐字日文/淡出/转场回归通过。
- continuity-report.json：{continuous['frames']:,} 帧、{len(continuous['fixtures'])} 个固定机关源状态场景、{len(continuous['checks'])} 检查。测试完整机械图块没有被地表材质覆盖，分类以外输出与原显示逐像素一致；将旧底图临时改成红色的显示层探针不能污染岩壁内部，证明小块独立颜色不再漏入连续岩面；源游戏 CPU/RAM/OAM 对照一致，两遍绘制的 WebGL 无错误。探针仅临时替换显示纹理，随后恢复，没有改模拟游戏状态。180 个性能采样 tick 另计，不加进上述逐帧对照数量。

合计 {total:,} 帧本轮对照。已观察的固定图块 ID：{', '.join(hex(i)for i in continuous['fixedIds'])}，其余炮向已备对应原状态画稿，但不能据有限实际输入宣称所有可能状态均已走遍。

实机截图：opening-continuous.png、turret4routine3phase0.png、turret4routine4phase3.png、turret7routine3phase3.png、boss-fixed-guns.png。这些是原版输入/存档运行后的显示结果，不是概念效果图。初版孔洞/边界问题截图和早期报告在 first-pass，最终看最新报告。

## 包、原则与后续边界

本机独立预览 dist/ContraHD-PC-v015/ContraHD.exe 和 ZIP，版本 0.15.0。dist/build-v015.json 记录大小和 SHA256，旧 v014 ZIP 必须保持原哈希。包中新增六个材质/机关原件和显示脚本；不上传 ROM 或发布。

当前验收范围是第一关单人已观察状态，其他七关、双人模式、其他 HUD/失败提示未完成同等级验收。水面仍用 v013 动态纹理和原河岸形状，基地/BOSS 建筑主体仍沿用 v011 对应图元，没有在本轮重画所有美术。美术观感仍需用户审阅，不因自动检查通过宣称用户认可。下一轮优先依据用户实际画面反馈继续修第一关，不能自动把本轮扩成全关卡完成。每份后续交接保留文首原则。
'''
(R/'HANDOFF.md').write_text(principle+'\n'+summary,encoding='utf-8');(R/'docs/HANDOFF-v015-2026-11-22.md').write_text(principle+'\n'+detail,encoding='utf-8')
p=R/'README.md';s=f'''# 魂斗罗 HD · PC 开发预览 v0.15

运行 launch-playtest.cmd 或 dist/ContraHD-PC-v015/ContraHD.exe。ZIP 为 dist/ContraHD-PC-v015.zip，解压后保留整个目录。玩家无需安装 Python、Node 或模拟器，旧 v007–v014 独立包保留。

只做高清化：游戏内容、难度、规则、原版动作与帧时序、碰撞、地图障碍点/跳跃点/伏兵和触发位置全部不改。完整原则见 AGENTS.md，每份交接均须保留。

本轮针对地图拼接割裂和固定机关高清辨识不足：第一关岩壁、树林、草沿与远山改为同类连续画稿，墙炮、升降炮与装甲盖重绘机械细节。保留原版图元范围、位置、关闭/展开、朝向、开火和触发时机。主角、小怪、战斗特效、HUD 和日版过场沿用之前的对应状态接入。

{total:,} 帧本轮对照通过，包含 {main['route']['frames']:,} 帧原版输入通关并进入第二关。验证范围为第一关单人已观察状态，其余七关、双人模式及其他提示未做同等级验收，不能宣称全游戏完成。美术观感由用户审阅。

前后对照 verification-v015/review.html，最新交接 HANDOFF.md，详细交接 docs/HANDOFF-v015-2026-11-22.md。六个生成器原始 PNG、最终提示词与审计记录在 art/v015-continuity，本轮使用已授权的内置 image_gen，没有用程序修改生成 PNG 像素。

方向键移动/瞄准，Z 射击，X/空格跳跃，Enter 原版开始/暂停，Esc 菜单，F11 全屏。普通枪按原版规则需反复按下开火。菜单可切换高清人物/特效/过场、地图与环境动态，存档格式兼容旧版。

开发入口 python playtest/launch.py，访问 http://127.0.0.1:18080/pc-app/。保留 JSNES、Electron、Chromium 许可。本机沿用用户已有日版文件，SHA1 376836361f404c815d404e1d5903d5d11f4eff0e，未上传 ROM 或发布。
''';p.write_text(s,encoding='utf-8')
p=R/'PC-README.txt';s=(R/'build-cache/before-v015/PC-README.txt').read_text(encoding='utf-8').replace('v0.14','v0.15').replace('第一关高清联调预览','第一关地图与机关修订预览').replace('v011、v012、v013 独立包','v011、v012、v013、v014 独立包').replace('本轮总计 17,256 帧','本轮总计 '+format(total,',')+' 帧');s+='\n本轮修订：岩壁/树林/草沿/远山使用连续同类画稿，消除小块重复重起造成的割裂。\n墙炮、升降炮与装甲盖重绘机械细节；位置、关闭/展开、转向、开火和触发均沿原版。\n';p.write_text(s,encoding='utf-8')
p=R/'launch-playtest.cmd';p.write_text(p.read_text(encoding='utf-8').replace('v014','v015'),encoding='utf-8')
print(json.dumps(dict(frames=total,full_stage1_clear=True,full_campaign_complete=False)))
