"""Publish honest stage-one scope, test evidence and immutable principles."""
from pathlib import Path
import json,hashlib
ROOT=Path(__file__).resolve().parents[1]
principle=(ROOT/'build-cache/before-v013/HANDOFF.md').read_text(encoding='utf-8').split('\n# ')[0].strip()+'\n'
main=json.loads((ROOT/'verification-v013/stage1-report.json').read_text());weapon=json.loads((ROOT/'verification-v013/weapon-report.json').read_text());extra=json.loads((ROOT/'verification-v013/weapon-extra-report.json').read_text())
assert main['passed'] and main['fullStage1Complete'] and weapon['passed'] and extra['passed']
total=main['frames']+weapon['frames']+extra['frames'];frames=main['route']['frames'];cases=len(weapon['cases'])+len(extra['down']['cases'])+len(extra['rapid']['cases'])
mapCount=next(c['details']for c in main['checks'] if c['name']=='stage1-map-paints-replaced')
summary=f'''# 魂斗罗 HD · 最新交接 v013

用户最新要求：先完善第一关地图，将主角、小怪、固定敌人、机关、BOSS 及特效放入第一关全面对照。第一关集中测试已获授权，不能再沿用 v012 的“所有测试延后”作为本轮结论；其余七关仍未进行同等级验收。

本轮完成 4 张原版地图块高清重绘、1 张钴蓝河流纹理、1 张落水短特效，共 6 个生成器原始文件；覆盖 {mapCount} 个第一关地图配方槽。地图继续使用原版 32×32 块、8×8 动态字库和真实卷屏位置，未改碰撞或关卡数据。保留八关已有资源。

第一关 {main['frames']:,} 帧对照通过：包括 {frames:,} 帧的原版输入通关录像，覆盖滚屏区段 0–12，击破 BOSS 后进入第二关。地面/跳跃/游泳、水平/上下斜向射击、小怪/伏兵、固定炮台、桥梁破坏、BOSS 受击/破坏/入门动作均纳入。本轮覆盖的世界场景中，人物/敌人与非空背景未检出漏匹配，CPU/游戏 RAM/OAM 对照无差异。

另外完成 {cases} 个隔离武器显示场景、{weapon['frames']+extra['frames']:,} 帧：普通/M/F/S/L、直射/上射/下射/斜射、地面/跳跃/水中及 R 加速代表组合。仅两个隔离测试核心使用相同武器前置，不能当作自然拾取武器或武器通关证据；正式游戏和存档没有新增改武器功能。正常通关录像未改武器、生命或敌人，包含自然获得的 R 状态。

合计 {total:,} 帧本轮对照通过。已修：空白天空冒出树林、远山断层/地图拼块协调、蓝色基地金属误当流水、人物边缘/翻转/局部后坐帧漏替换、小兵落水短帧漏替换，以及 BOSS 退场期间整幅切回原图。

边界：日版第一关结束后的专用过关插画和部分 HUD 仍显示原版；过场字库不是世界场景 OAM，不再误当主角或子弹替换。不能宣称整个游戏、所有 HUD/插画或所有可能输入均已高清验收。其余七关仅保留原有资源接入结果。

独立包 dist/ContraHD-PC-v013/ContraHD.exe；ZIP dist/ContraHD-PC-v013.zip；默认 launch-playtest.cmd 指向 v013。保留 v007 至 v012 独立包，未上传发布。细节、素材原图/提示词和后续事项见 docs/HANDOFF-v013-2026-11-22.md。
'''
detail=f'''# v013 第一关地图与对照验收 · 2026-11-22

## 制作及接入

选用内置 image_gen，按 imagegen 技能进行原版参考 style-transfer；水面为独立平铺纹理。最终原图与提示词位于 art/v013-stage1，生成器绝对原路径/尺寸/原文件 SHA256 在 production-manifest.json。没有用程序重画、拼接或修改生成 PNG 像素。

- terrain.png、forest.png、terrain-extra.png、mountains.png：各 1254×1254，保持原 4×4 图集顺序、原图构图与材质身份。
- water.png：1774×887，以细小横向涟漪和钴蓝底色改善旧版高亮条纹。
- native-18.png：1254×1254 RGBA，alpha 0–254，仅第 0 格有效；补上实测发现的原版小兵落水短帧。
- 同名 *-prompt.txt 为最终提示词；selected-originals.json 和 production-manifest.json 标明原始绝对路径。所有选中 PNG 与生成器原文件逐字节一致。

stage1-materials-v013.js 只覆盖第一关的 {mapCount} 个既有配方槽。原版 tile/属性/CHR 哈希、屏幕位置和尺寸选择材质；15 个树林配方接受实际四组风动 CHR 状态，并用相应原始像素更新参考色，不把风动造成的像素差异误当色板改变。其他关卡继承 v011。

水面使用原版河流配方/水域投影，而非“蓝色就当水”。基地蓝色金属不会再随水流移动。纯空白黑色背景不套用从树林块提取的画稿，防止天空凭空出现树叶；实际蓝色河面空格继续高清显示。

stage1-actors-v013.js 复用 50 个既有主角完整画稿状态，用原版部件几何与 CHR 匹配翻转、边缘裁切和局部后坐。人物只露出部分身体时绘制完整画稿后按原版 OAM 裁切，不把残片放大成完整人物。保留 8 精灵扫描线选择、遮挡和背景优先级。源部件皮肤/裤装的 0/1 调色板身份取自原版表或源捕获，避免整个人误被重染成灰色；原版闪色仍跟随原调色板。

campaign-actors-v011.js 的匹配支持独立主角池，以及原始共享部件的 +1/-1 像素后坐差。没有新的动作时钟或自动射击。game.js 在原版第一关 BOSS 破坏/入门的世界场景继续高清显示；进入专用日版过场字库后使用原版过场显示，不将旧 OAM 槽号解释成角色或弹丸。

playtest/jp-core.js、ROM、输入映射、CPU 逻辑、碰撞表、敌人/机关/武器规则没有改动。修改前源代码、文档与构建工具在 build-cache/before-v013。

## 验收证据

verification-v013/stage1-report.json：{main['frames']:,} 帧，{len(main['sequences'])} 个序列，{len(main['checks'])} 个检查项，passed=true；原版 CPU 寄存器、前 2048 字节游戏 RAM 和 OAM 逐帧无差异，世界场景可见主角/敌人/弹丸无漏匹配，采样的非空背景块无漏匹配，河流/环境动态和静态关闭检查通过。

其中 verification-v013/source/final-replay.json 是 {frames:,} 帧的纯输入通关录像，起点为 tools/stage-1.json。路径搜索可还原真实检查点尝试；最终已平铺为从同一入口连续执行的一串按键，未瞬移、改生命/武器/敌人或碰撞。滚屏区段 0–12、BOSS 门体归零与入门、原版过场、进入第二关均实际执行。必须 emulateSound=true，原版过关时序会等音频推进；静音跳过 APU 时不能用停滞过场误判游戏流程。

verification-v013/weapon-report.json、weapon-extra-report.json：{cases} 个隔离显示场景、{weapon['frames']+extra['frames']:,} 帧，passed=true。武器探针明确给两个测试核心设置相同 $aa 前置，仅用于显示覆盖/原版逻辑对照，未写入正式游戏或用户存档。它不能证明所有武器均在该通关路线中自然拾取。工具为 tools/qa-v013-weapons.js，没有从正式 index.html 加载，也不打入游戏运行脚本。

上述合计 {total:,} 帧。屏幕捕获 whole-stage1-*-hd.png 与 *-original.png 是相同输入/相同帧的高清与原版画面；fixture-*、target-*、w* 是动作与武器对照。早期发现的问题与原始帧在 verification-v013/first-pass，不能拿早期失败截图当最终包表现。

资源与包完整性审计在 art/v013-stage1/production-manifest.json、build-cache/v013-package-integrity.json；dist/build-v013.json 是最终 ZIP SHA256。原版适配层和旧 v012 ZIP 的未变校验也在包审计中。

## 明确未完成的部分

专用日版过关插画、部分 HUD 未重绘。过场帧按原版保持，也检查了原版帧缓冲未被误改，但不计为“高清角色零回退”。其他七关没有进行本轮同等级完整流程测试，不能以第一关通过推定全部通过。地图画风与拼接是否达到用户预期仍需用户观感审阅；程序对照通过不替代美术认可。

后续可优先处理 HUD/过关插画，再按同样证据方法逐关检查；继续遵守文首不可变原则。
'''
(ROOT/'HANDOFF.md').write_text(principle+'\n'+summary,encoding='utf-8')
(ROOT/'docs/HANDOFF-v013-2026-11-22.md').write_text(principle+'\n'+detail,encoding='utf-8')
readme=(ROOT/'build-cache/before-v013/PC-README.txt').read_text(encoding='utf-8').replace('v0.12','v0.13')
readme=readme.replace('制作包，待集中测试','第一关地图与对照验收预览')
start=readme.index('v0.13 本轮制作：')
readme=readme[:start]+f'''v0.13 第一关地图与测试：
更新树林、岩壁、远山与河流，保留原版地图布局和所有碰撞/触发点。
修复人物边缘裁切、局部后坐与 BOSS 入门动作的漏替换，以及蓝色金属误作流水。
主角、小怪、炮台、桥梁、BOSS 和特效：{main['frames']:,} 帧第一关对照通过，包含 {frames:,} 帧原版输入通关并进入第二关。
武器隔离显示探针 {weapon['frames']+extra['frames']:,} 帧通过；正式游戏没有改武器、改生命或自动开火。
原版规则、难度、弹道、伤害、动作帧和地图位置不改。

专用日版过关插画与部分 HUD 仍为原版；其余七关未做同等级流程验收。
美术观感仍以用户审阅为准，不能把程序通过视为用户认可画面。
旧 v007、v008、v009、v010、v011、v012 独立包保留，本机文件未上传发布。
'''
(ROOT/'PC-README.txt').write_text(readme,encoding='utf-8')
print(json.dumps(dict(frames=total,main=main['frames'],weapon=weapon['frames']+extra['frames'],cases=cases,blocks=mapCount),ensure_ascii=False))
