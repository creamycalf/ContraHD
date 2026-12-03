from pathlib import Path
import json
R=Path(__file__).resolve().parents[1]
read=lambda n:json.loads((R/'verification-v014'/n).read_text(encoding='utf-8'))
main,weapons,extra,presentation,visual=[read(n)for n in ['stage1-report.json','weapon-report.json','weapon-extra-report.json','presentation-report.json','visual-report.json']]
assert all(d['passed']for d in [main,weapons,extra,presentation,visual])and main['fullStage1Complete']
principle=(R/'build-cache/before-v014/HANDOFF.md').read_text(encoding='utf-8').split('\n# ')[0].strip()+'\n'
total=main['frames']+weapons['frames']+extra['frames']+presentation['frames']
summary=f'''# 魂斗罗 HD · 最新交接 v014

用户要求保持第一关地图、主角、小怪、固定敌人、机关、BOSS 和特效全面联调；本轮“继续”承接 v013 的第一关收尾，补齐第一关生命标记、日版过关人物插画和逐字日文。

已接入 2076×757 的五格人物原始画稿。只在原版实际画面命中时替换，展开高度、五种手部状态、31 个原字形的出现和淡出均跟随原版。身体锁定同一格，只让原版手部变化区域切换，未增设动画时钟。生命标记仍按原版 OAM 的数量、位置和扫描线可见性绘制，不读取生命数自行添加图标。

本轮共 {total:,} 帧对照通过：第一关原套件 {main['frames']:,} 帧、武器隔离显示 {weapons['frames']+extra['frames']:,} 帧、过场/HUD 专项 {presentation['frames']:,} 帧。包括 {main['route']['frames']:,} 帧纯原版输入通关、击破 BOSS 并进入第二关；CPU 寄存器、游戏 RAM、OAM 对照无差异。武器探针在两个隔离核心设置相同武器前置，不能当自然拾取或武器通关证明，正式游戏没有加改武器功能。

playtest/jp-core.js 仅扩展显示层的按 OAM 索引过滤，移除被高清生命图标替换的原像素；没有改 CPU、mapper、ROM 或游戏数据。新增 SVG 的正确 MIME 类型，确保独立包中生命标记可加载。地图、主角、敌人、BOSS 和战斗特效继续使用 v013/v012/v011 已有接入。

边界：本轮覆盖的是第一关单人已观察状态。原版未识别画面继续显示原图，不能宣称任意输入、双人模式、所有 HUD/暂停/失败提示或其余七关均完成高清验收。其余七关尚未进行同等级流程测试；程序通过不代表用户认可美术观感。原版插画参考中头顶分离的小图形也保留，未擅改原版构图。

独立包 dist/ContraHD-PC-v014/ContraHD.exe，ZIP dist/ContraHD-PC-v014.zip；launch-playtest.cmd 指向 v014。旧 v007 至 v013 包保留，未上传发布。详细证据和后续注意事项见 docs/HANDOFF-v014-2026-11-22.md。
'''
detail=f'''# v014 第一关 HUD 与日版过场收尾 · 2026-11-22

## 资源和显示实现

按 imagegen 技能使用已授权的内置 image_gen 备用渠道，以五格原版人物为参考重绘；原图位于 art/v014-presentation/stage1-clear-portrait.png，真实尺寸 2076×757，RGB，不透明黑底。文件与生成器输出逐字节一致，SHA256、原始绝对路径在 production-manifest.json，同名 *-prompt.txt 为最终提示词。没有用脚本改生成 PNG 像素。life-medal.svg 是代码绘制的高清界面图标，保留原标记身份、尺寸及位置。

tools/capture-v014-native.cjs 从原版通关状态 replay-5331 开始，以空输入和声音启用采集至下一关。未改生命、武器、敌人、位置或地图。181 个完整画面去除文字变化后，得到 126 个唯一人物栅格状态；stage1-presentation-v014.js 对实际原版人物区域做哈希、颜色和与非空数量复核，命中后选择手部状态、展开高度及原版亮度决定的淡出。使用实际画面状态，不以经过的秒数或重放帧号驱动游戏显示。

五格画稿会有细微身体差异，运行时始终使用第 0 格身体，仅在原版变化的局部矩形切换其他格，避免整个人体抖动。实测五个手部状态的下半身体和手部区域以外头部截图逐像素相同；展开、文字、淡出不随环境 clock 改变。原图头顶分离小图形仍保留在原位置。

31 个日文字形按源位图掩码逐格匹配，再用本机日文字体渲染高清笔画，位置与源字形包围盒一致。保留原文、原排列和每个字出现时机；半浊点原本占独立单元，仍在原单元绘制。字体为 Windows Yu Gothic / Meiryo，未翻译或改写剧情。未知字形保留源画面。

生命标记只匹配第一关世界字库、原版 unowned OAM、实际 CHR 形状和上方 HUD 行。显示过滤器按匹配的 OAM 索引移除源像素，再沿用角色显示器的扫描线选择/遮挡裁切绘制 SVG。没有根据生命变量自行估算数量，没有增加生命或 HUD 动画。jp-core.js 与备份仅存在这段显示过滤扩展；核心 CPU、mapper、ROM 及控制器逻辑不变。

pc-shell/main.cjs 和测试服务器增加 image/svg+xml，避免 SVG 图标在独立包服务器被错误当成二进制下载。pc-app/game.js 只新增资源初始化、HUD 和日版插画绘制；世界场景主体继续使用 v013 地图与动作匹配。构建前备份为 build-cache/before-v014。

## 检查与证据

- verification-v014/stage1-report.json：{main['frames']:,} 帧，{len(main['sequences'])} 序列，{len(main['checks'])} 检查，通过；原版输入通关 {main['route']['frames']:,} 帧，覆盖区段 0–12，进入第二关。复用 v013 测试套件，报告 version 字段标识套件版本，运行代码为 v014。
- weapon-report.json、weapon-extra-report.json：{weapons['frames']+extra['frames']:,} 帧，165 个隔离武器显示案例，通过。武器前置只存在于测试的两个隔离核心，不能作为自然拾取证明。
- presentation-report.json：{presentation['frames']:,} 帧，{len(presentation['checks'])} 检查，通过；已观察的 5 个手部状态、0–31 个字的逐字状态、渐暗、下一关转场、HUD 数量、暂停与存档恢复均覆盖，未知人物状态 0，CPU/RAM/OAM 差异 0。改变环境时钟不改变过场画面。
- visual-report.json：{len(visual['checks'])} 项渲染输出检查，通过；身体/头部稳定、原版逐行展开高度、渐暗和生成原件完整性。

合计 {total:,} 帧本轮对照。截图 clear-5400.png 是逐行展开；clear-5460.png 是完整人物；clear-5827.png 是完整文字；clear-5954.png 是渐暗；opening-hud.png 为第一关生命标记。whole-stage1-4800-hd.png 为本轮 BOSS 前战斗画面。

先前 SVG MIME 加载错误记录保存在 verification-v014/first-pass，不是最终检查。最终报告以各 *-report.json 与 build-cache/v014-*.json 为准。不得拿旧套件的静态通过结论推断所有输入、美术状态或其余七关通过。

## 本机包及后续

dist/ContraHD-PC-v014/ContraHD.exe 和 ZIP 为本机独立预览，不上传发布；旧 v007–v013 保留。dist/build-v014.json 记录包大小和 SHA256。包源文件/ZIP CRC/保留 v013 包/核心显示扩展范围/交接原则/资源加载由 verify-v014-package.py 与 inspect-v014-package.cjs 核对。

后续仍需用户审阅第一关画面、检查更多实际输入与双人状态，并逐关推进其他地图及完整流程；暂停/失败/其他提示等不在本轮全面高清声明中。所有后续交接必须保留文首不可变原则。
'''
(R/'HANDOFF.md').write_text(principle+'\n'+summary,encoding='utf-8');(R/'docs/HANDOFF-v014-2026-11-22.md').write_text(principle+'\n'+detail,encoding='utf-8')
readme=f'''# 魂斗罗 HD · PC 开发预览 v0.14

运行 [启动脚本](E:/workspace/codexworkspace/jinyongqunxiazhan/ports/contra-hd-jp/launch-playtest.cmd) 或 [v014 EXE](E:/workspace/codexworkspace/jinyongqunxiazhan/ports/contra-hd-jp/dist/ContraHD-PC-v014/ContraHD.exe)。免安装包为 dist/ContraHD-PC-v014.zip，解压后保留整个目录。旧 v007–v013 独立包保留。

只做高清化：游戏内容、难度、规则、原版动作与帧时序、碰撞、地图障碍点/跳跃点/伏兵和触发位置全部不改。完整原则见 AGENTS.md，每份交接均须保留。

第一关地图、主角、小怪、炮台、机关、BOSS 与战斗/环境特效沿用 v013；本轮补齐第一关生命图标、日版过关人物和逐字日文，保留原版动作与展开、淡出时机。{total:,} 帧本轮对照通过，包括 {main['route']['frames']:,} 帧原版输入通关并进入第二关。其余七关和双人模式尚未做同等级验收，不能宣称全游戏完成。

方向键移动/瞄准，Z 射击，X/空格跳跃，Enter 原版开始/暂停，Esc 菜单，F11 全屏。普通枪按原版规则需要反复按下开火。菜单可切换高清人物/特效/过场、地图与环境动态，存档兼容旧版。

继续开发先读 [最新交接](E:/workspace/codexworkspace/jinyongqunxiazhan/ports/contra-hd-jp/HANDOFF.md) 与 docs/HANDOFF-v014-2026-11-22.md。原始画稿、提示词、源画面匹配索引在 art/v014-presentation。使用已授权的内置 image_gen；没有用程序修改生成 PNG。

开发入口 python playtest/launch.py，访问 http://127.0.0.1:18080/pc-app/。玩家无需安装 Python、Node 或模拟器。保留 JSNES、Electron、Chromium 许可。本机沿用用户已有日版文件，SHA1 376836361f404c815d404e1d5903d5d11f4eff0e，未上传发布。
'''
(R/'README.md').write_text(readme,encoding='utf-8')
pc=(R/'build-cache/before-v014/PC-README.txt').read_text(encoding='utf-8').replace('v0.13 · 第一关地图与对照验收预览','v0.14 · 第一关高清联调预览').replace('高清人物与战斗特效','高清人物、特效与过场').replace('v0.13 第一关地图与测试：','v0.14 第一关地图与测试：').replace('专用日版过关插画与部分 HUD 仍为原版；其余七关未做同等级流程验收。',f'新增高清生命标记、日版过关人物和逐字日文，原版位置、数量、动作、展开与淡出时机不改。\n过场/HUD 专项 751 帧对照通过，本轮总计 {total:,} 帧。\n本轮限第一关单人已观察状态，其他 HUD/双人模式与其余七关未做同等级验收。').replace('v011、v012 独立包保留','v011、v012、v013 独立包保留')
(R/'PC-README.txt').write_text(pc,encoding='utf-8')
print(json.dumps({'frames':total,'main':main['frames'],'weapons':weapons['frames']+extra['frames'],'presentation':presentation['frames']}))
