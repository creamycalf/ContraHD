from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[1]
principle='''> **用户不可变原则（2026-11-21，后续开发均适用）**
> 只做高清化：游戏内容、难度、规则整体不改；主角、敌人和 BOSS 的姿态、朝向、动作帧序、帧时长、移动/跳跃/翻滚/开枪/受击时机必须与原版相同；原地图的障碍点、跳跃点、平台、河岸、桥梁、伏兵位置、出现条件和破坏时机必须与原版相同。高清地图须按原版构图和元素重绘，只用细节、光照和层次改善辨识；可以加树冠微风、水流等环境动态，不改变玩法或危险点。以下历史实现或结论如与本原则冲突，以此原则为准。每份新增交接也必须写明。
'''
summary='''# 魂斗罗 HD · 最新交接 v012

本轮继续制作子弹、爆炸等战斗特效。新增 2 张透明高清图集，替换既有 30 个不同原版显示状态；总精灵状态仍为 150，不能把替换计为新增 30 种玩法或动作。

包含普通/散弹/敌方圆弹、火球、横/竖/斜激光、室内激光、三档爆炸、亮心爆破、扩张环/消散残环、小命中环、室内击杀爆炸及部分 BOSS 弹丸/气泡帧。其余八关人物、敌人、机关、BOSS 和地图继承 v011。

新增 combat-actors-v012.js，优先替换原版部件几何、CHR 哈希一致的旧画稿。原版 OAM 仍决定每帧是否出现、位置、翻转、颜色和遮挡；子弹隔帧显示也保留。没有增加持续粒子、拖尾、屏幕震动、独立枪口闪光或二次爆炸。枪口与射击姿态继续使用原版人物帧。没有修改模拟器适配层、ROM、弹道、伤害、数量、判定、AI 或时序。

资源已核对真实尺寸 1254×1254、RGBA/透明边缘、激光方向、图集取边和原文件一致性。淡出残环使用低 alpha 取边，避免只取亮点后被拉成细条。资源初始化完成，30 帧全部加载，八关图集正常，WebGL 无错误。

仍遵照用户安排，完整游戏测试放到后面。本轮未开始游戏、未加载游戏场景存档、未进行八关通关/全部武器/全部 BOSS 弹幕的覆盖或难度对照验收。素材制作完成不等于全流程零穿帮；未知状态保留原版，后续必须实测量化。

独立制作包：dist/ContraHD-PC-v012/ContraHD.exe；压缩包 dist/ContraHD-PC-v012.zip。launch-playtest.cmd 默认指向 v012。v007/v008/v009/v010/v011 独立包保留，本机文件未上传发布。

详细资源、提示词、接入和待验收清单见 docs/HANDOFF-v012-2026-11-22.md。加载记录 build-cache/v012-asset-load.json，资源审计 art/v012-combat/production-manifest.json。修改前备份 build-cache/before-v012。
'''
detail='''# v012 战斗特效制作交接 · 2026-11-22

## 本轮交付

用户要求继续子弹、爆炸等战斗特效。2 张透明原始高清图集、30 个独立原版状态已接入，共对应 32 个包含重复帧别名的源状态。没有改变原版动作帧序，也没有额外插入过渡帧。

- combat-0.png：日版代码 1e–25、35–3a、47，以及室内 82（84 使用相同源形别名）。
- combat-1.png：室内 83（92 使用相同源形别名）、9d–9f；瀑布 79–7b；基地一 BOSS 64；基地二 BOSS 6d–72。
- 79–7b 中包含龙臂内部/手部球状部件，沿用原版部件状态，不把它们作为新弹幕发射。
- 其余手雷、机关火焰、冰弹和异形状态继续使用 v011。不能据此宣称所有实战状态已经过验收。

## 制作方式与文件

内置 image_gen，按 imagegen 技能执行 style-transfer 和 background-extraction。根据原版 ROM 精灵参考逐格重绘，保留朝向、形状和空心区域。两张首稿没有接入：一张消散环过于连续，并有多余透明雾状残留；随后针对性修订。选中原图保持原始字节，未用程序重画、拼接或修改像素。

最终素材：art/v012-combat/combat-0.png、combat-1.png；均为实际 1254×1254 RGBA，alpha 范围 0–255。

提示词：art/v012-combat/combat-0-prompt.txt、combat-1-prompt.txt、combat-0-cleanup-prompt.txt、combat-1-cleanup-prompt.txt。

源参考与取边信息：art/v012-combat/reference/combat-*-original.png、combat-pages.json、actor-sheets.json。

生成器原始绝对路径、初稿路径和字节一致性/SHA256：art/v012-combat/selected-originals.json、production-manifest.json。源参考由 prepare-v012-combat.py 解码原版生成；它不修改高清图像。

## 接入约束

combat-actors-v012.js 继承 CampaignActorPresenter，优先替换 CHR 哈希、部件坐标/翻转、原版组合相同的画稿；保留不同 CHR 的同代码状态。新画稿替换旧画稿后总状态仍为 150。

campaign-actors-v011.js 提取公共图集加载方法，并支持单帧 alphaBoundsThreshold。原代码 3a 的消散残环阈值为 20，其余保持 180。否则这张低透明度的环只有顶部亮边超过阈值，会被错误拉伸。原始 PNG alpha 没有被截断或改写。

显示沿用原版 OAM/CHR/调色板、8 精灵扫描线限制、背景优先级、精灵先后遮挡和边缘裁切。不添加自己的运动、粒子寿命、延长消散、额外枪口闪光或后处理爆炸。横/竖/斜激光仍是各自原始图形，并随原版翻转显示。普通弹的隔帧调度保持原样。

playtest/jp-core.js 与修改前备份逐字节相同；原版 ROM 不变。未修改 CPU 指令、武器系统、伤害、碰撞、敌人、机关或卷屏逻辑。

## 已完成的制作检查

audit-v012-production.py：原图尺寸、RGBA、alpha 边缘、30 帧数据、CHR 哈希、淡出环完整取边、生成器文件字节一致性和适配层未变。

inspect-v012-assets.cjs：脚本解析、菜单资源加载；ready=true、started=false、combatPoses=30、enemyPoses=150，8 个关卡图集、WebGL=0，无加载错误。此检查没有开始游戏，不是玩法测试。

## 后续集中验收

必须在相同输入、相同原版帧下逐项比较：普通枪/M/S/F/L 的水平、上下、斜射；跳跃/游泳射击；室内纵深激光；各类敌方弹丸；BOSS 球体/气泡各帧；机关与敌人破坏爆炸；屏幕边缘和扫描线挤占；命中/消散的起止与原版隔帧显示。检查缺漏匹配、画稿是否有残留雾边、颜色闪烁，以及与主角/地图的画风协调。

以上集中测试按用户要求延后，尚未完成。旧版 v010 的对照结果不能代替 v012 验收，不得声明全关卡或全部弹幕零原图回退。

## 包与保留

tools/build_pc.py 输出独立 v012，本机私有原版文件不上传。旧 v007 至 v011 包保留。build-cache/before-v012 保存源程序及文档修改前版本，dist/build-v012.json 保存新包哈希。
'''
build=ROOT/'dist/build-v012.json'
integrity=''
if build.exists():
    data=json.loads(build.read_text(encoding='utf-8'))
    integrity=f"\n包校验：ZIP {data['zip_bytes']} 字节；SHA256 "+data['sha256']+"。压缩包完整性与源文件一致性记录：build-cache/v012-package-integrity.json。\n"
(ROOT/'HANDOFF.md').write_text(principle+'\n'+summary+integrity,encoding='utf-8')
(ROOT/'docs/HANDOFF-v012-2026-11-22.md').write_text(principle+'\n'+detail+integrity,encoding='utf-8')
readme=(ROOT/'build-cache/before-v012/PC-README.txt').read_text(encoding='utf-8')
readme=readme.replace('v0.11','v0.12').replace('高清人物、高清地图','高清人物与战斗特效、高清地图')
start=readme.index('v0.12 本轮制作：');end=readme.index('这是制作包',start)
readme=readme[:start]+'''v0.12 本轮制作：
新增两张战斗特效图集，替换 30 个原版状态：子弹、火球、横/竖/斜激光、爆炸、冲击环、消散环、室内击杀爆炸和部分 BOSS 弹丸/气泡。
显示仍跟随原版帧、朝向、调色板和隔帧调度，没有新增拖尾、震屏或延长爆炸。
八关小怪、机关、BOSS、动态字库和地图资源继承 v0.11。

'''+readme[end:]
readme=readme.replace('v007、v008、v009、v010 独立包保留','v007、v008、v009、v010、v011 独立包保留')
(ROOT/'PC-README.txt').write_text(readme,encoding='utf-8')
print('Updated v012 handoffs and packaged README; full gameplay acceptance remains deferred.')
