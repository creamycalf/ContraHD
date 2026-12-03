from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
old=(root/'HANDOFF.md').read_text(encoding='utf-8-sig');principle=old.split('\n# ',1)[0].strip()+'\n\n'
buildfile=root/'dist/build-v011.json';build=json.loads(buildfile.read_text(encoding='utf-8'))if buildfile.exists()else None
artifact='dist/ContraHD-PC-v011/ContraHD.exe；压缩包 dist/ContraHD-PC-v011.zip。'
if build:artifact+=' ZIP '+str(build['zip_bytes'])+' 字节，SHA256 `'+build['sha256']+'`。'
details='''# v011 八关小怪、机关与 BOSS 制作交接（2026-11-22）

状态：本轮资源制作及运行时接入完成，集中游戏测试后置，尚不能宣称全八关零漏换或已完成通关验收。用户本轮明确要求“先完成所有关卡的小怪、各个机关以及boss”，不要拿 v010 测试结果代替本版本验收。

范围仅 ports/contra-hd-jp。开始前备份 build-cache/before-v011；旧 v007/v008/v009/v010 独立包保留。

## 已制作并接入

- 13 张透明精灵图集，150 个原版显示状态：普通兵、伏兵、斜射、基地跳跃兵与手雷、潜水兵、滚石/浮台、矿车、冰雷、小飞碟、架枪兵、火焰、异形甲壳/蜘蛛/卵，以及基地眼球/金属头盔和能源区重装 BOSS；含原版弹丸、爆炸、武器箱与升降台状态。
- 27 张背景图集，1453 个新画稿块。炮台、门、坦克/飞碟、瀑布巨型 BOSS、机库破坏机关、异形头部/心脏等由原版背景构成的部件也纳入，不只替换 OAM 精灵。
- 12 张动态图集，716 个独立原图形/颜色状态（718 条关卡映射）。补齐日版定时 CHR 切换涉及的树叶、水流、电障、雪松和异形组织，显示选择由实际原版字库决定。
- 所有本轮选用原图实际尺寸为 1254×1254；透明精灵为 RGBA。production-manifest.json 记录原文件路径、哈希、尺寸、透明度和提示词；未用截图代替生成原图，未用 Python 重绘生成稿。

## 接入边界

pc-app/index.html 加载 campaign-actors-v011.js 与 campaign-materials-v011.js，继承已保留的 v010 人物/地图显示代码。游戏核心、ROM、CPU 规则和关卡数据不改；jp-core.js 只放宽敌人大型显示包围盒限制，主角旧限制保留。

精灵按实际 OAM 部件、CHR 指纹、相对坐标、朝向匹配原姿态；屏幕边缘/原版丢弃部件时按完整原姿态定位并裁切，不能把半个人缩放成完整人物。保留原版每行精灵选择、背景优先级和 OAM 遮挡顺序；原版共享部件跳转后的后坐力取消规则单独处理，枪动时不能让脚跟着多跳一像素。受击/关卡配色变化使用原版调色板映射高清画稿。

背景按原版 32×32 完整块和 8×8 局部块选择高清画稿，保留门、破坏、转向等局部更新。每关独立画集；动态字库状态也有对应资源，禁止为避免漏换而修改机关/敌人状态或位置。

## 原图来源与制作工具

本机日版文件 ../contra80s/local-roms/Contra-Japan-source.nes，SHA1 376836361f404c815d404e1d5903d5d11f4eff0e。原精灵加载器 $9284，指针表 $93d8+code*2；参考美版反汇编只用于理解语义，不代替日版几何。

源索引与图集清单在 art/v011-campaign/reference：actor-sheets.json、background-pages.json、background-records.json、animated-tile-pages.json、animated-tile-records.json。production-sprite-pages.json 为制作输入，sprites-original.json 含全部字库/代码研究组合，其中有不适用字库的无意义组合，不能无筛选接入。

工具：extract-v011-layout.cjs、extract-v011-sprites.py、prepare-v011-pages.py、combine-v011-details.py、prepare-v011-supplement.py、extract-v011-backgrounds.py、extract-v011-chr-animation.cjs、prepare-v011-animated-tiles.py、build-v011-index.py、audit-v011-production.py。

继续会话已有授权的内置 image_gen 备用渠道。本轮没有可用的 AutoDoubao MCP 工具；若后续用户明确要求豆包，执行全局豆包状态/单任务/原图规则，不自动另换生成器。

选用 soldiers-fixed-0、waterfall-hazards-fixed-0、weapons-effects-fixed-1、base-hall-clean-0、mechanism-supplement-clean。站姿和透明底问题已修正；初始 waterfall 白雾版、base-hall 蹲姿/白雾版、supplement 白雾版不进入包。架枪兵按原图灰色枪口向左、操作员在右的结构接入。工具预览红色透明噪点须结合实际 alpha 判断，本轮选用稿角落 alpha 0～2，不能误认为不透明红底。

## 本轮仅完成的制作检查

build-cache/v011-asset-load.json：52 张资源完整加载，150 个精灵状态，八关画集建立成功，WebGL 错误为 0；started=false，未启动游戏。tools/inspect-v011-assets.cjs 只检查脚本解析与资源初始化，不加载游戏样本、不模拟输入。

集中测试仍未进行：实际八关流程、每种机关/BOSS 全状态、连续动作漏匹配、色彩/拼接、运行速度、音频/存档、难度与原版对照、实体手柄均待后续验收。未识别状态仍保留原图，不能拿图集完整或程序能加载作为“所有状态零穿帮”证明。八关主角的其他细节和整张地图的最终画面仍需后续审阅。

本轮未上传发布。当前无在途生图任务。
'''
(root/'docs/HANDOFF-v011-2026-11-22.md').write_text(principle+details+'\n运行包：'+artifact+'\n',encoding='utf-8')
(root/'docs/HANDOFF-v011-WIP-2026-11-22.md').write_text(principle+'# v011 制作阶段交接（已转正式制作交接）\n\n本轮资源与接入已完成，集中游戏测试后置。完整数据、选用资源、原版约束和待验收范围见 [v011 制作交接](HANDOFF-v011-2026-11-22.md)。不要继续按早期未生成清单重复排生图任务。\n',encoding='utf-8')
(root/'HANDOFF.md').write_text(principle+'''# 魂斗罗 HD · 最新交接 v011

用户本轮要求先完成全部关卡的小怪、机关、BOSS，再集中测试。本轮已完成资源制作及跨八关接入：13 张透明精灵图集/150 个原版状态，27 张背景图集/1453 个新画稿块，12 张日版动态字库图集/716 个独立画稿。

启动入口 pc-app/index.html；有效新增渲染器 campaign-actors-v011.js、campaign-materials-v011.js。动作/朝向/帧序、机关位置与破坏时机仍读取原版；保留屏幕边缘、扫描线限制、遮挡和调色板状态。源程序与旧包备份在 build-cache/before-v011。

只完成尺寸、透明度、文件完整性、脚本解析和资源初始化检查；未开始游戏，未运行八关通关/动作/难度集中测试。不得沿用 v010 结果证明 v011 通过。未知状态保留原版，需要后续量化漏匹配；不能提前宣称全关卡零穿帮。

资源审计 art/v011-campaign/production-manifest.json；加载记录 build-cache/v011-asset-load.json。详细制作、原图地址、提示词、覆盖范围与后续验收见 [v011 交接](docs/HANDOFF-v011-2026-11-22.md)。历史 v010 验证仅代表旧版本，见 docs/HANDOFF-v010-2026-11-21.md。

'''+artifact+'\n\n保留 v007/v008/v009/v010 独立包。只修改 ports/contra-hd-jp，未上传发布；生图任务已结束。\n',encoding='utf-8')
readme=(root/'PC-README.txt').read_text(encoding='utf-8-sig');base=readme.split('v0.10 本轮修改：')[0].split('v0.11 本轮制作：')[0].replace('v0.10','v0.11 · 制作包，待集中测试')
(root/'PC-README.txt').write_text(base+'''v0.11 本轮制作：
八关小怪、机关及 BOSS 高清资源已经制作并接入。
包含 150 个精灵显示状态，以及炮台、坦克、飞碟、门、破坏机关、巨型 BOSS、异形核心等背景部件。
日版风动、水流、电障、雪松和异形组织的动态字库也补齐了高清资源。
显示仍跟随原版动作和机关状态，不修改关卡、规则、难度或触发位置。

这是制作包，尚未进行八关通关、全部动作覆盖和难度对照的集中测试。
本轮只核对文件尺寸/透明度、脚本解析和资源加载；这不能代替游戏验收。
主角与地图的整体画风、拼接细节仍需后续审阅。未知显示状态保留原图。
v007、v008、v009、v010 独立包保留，本机文件未上传发布。
''',encoding='utf-8')
handoffs=list(root.rglob('*HANDOFF*.md'));missing=[]
for p in handoffs:
    content=p.read_text(encoding='utf-8-sig')
    if not all(t in content for t in ['难度','规则','障碍','姿态']):p.write_text(principle+content,encoding='utf-8');missing.append(str(p.relative_to(root)))
print('handoffs',len(handoffs),'principles added',missing)
