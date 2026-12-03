from pathlib import Path
import json,shutil
R=Path(__file__).resolve().parents[1];Q=R/'verification-v061'
reports={n:json.loads((Q/(n+'.json')).read_text('utf8'))for n in ['source-report','package-report','package']}
assert all(r['passed']for r in reports.values());assert json.loads((Q/'executable/pc-verification.json').read_text('utf8'))['passed']
principles=(R/'verification-v060/HANDOFF.md').read_text('utf8').split('## 高清重制不可变原则（每份交接继续保留）',1)[1]
principles=principles.replace('风动、水流、反光、飘叶、雪花与远景只作可关闭的视觉表现，不参与玩法。新增后景仅在用户本轮明确允许的第一／五关范围尝试，不借此重启其他关卡已否定的通用后景。立体写实是确认的美术方向，具体素材与合成效果仍待用户判断。','风动、水流、反光、飘叶、雪花与远景只作可关闭的视觉表现，不参与玩法。本轮撤掉第五关独立雪山远景，避免分块透出第二层图；第一关当前匹配远景保留，不借此重启其他关卡已否定的通用后景。用户已取消树梢摆动试样，不接入正式游戏，原有飘落叶片保留。立体写实是确认的美术方向，具体素材与合成效果仍待用户判断。')
body='''# v061 雪原拼接与后期关卡氛围修整

2026-11-29。用户取消树叶摆动试样，反馈第五关独立背景与地图格格不入、有黑块和局部山景，第六关漏电不明显、第八关恐怖氛围不足。

## 实际改动

- 树梢摆动取消。此前独立预览未进入v060，本版同样没有加载或打包foliage-preview脚本，未增加树体扭曲。旧视频和源码作为历史资料保留，并标记已取消；原有飘落叶片保留。
- 第五关关闭独立雪山后景，整关使用统一的原高清雪原画稿、树林与夜空。修掉的是分块遮罩导致山景与黑区相间的第二层画面；没有重新生图或移动雪台。第一关当前远景不受影响。
- 第六关改为世界坐标锚定的破损管线接头、闪烁灯条、较清楚的分叉电弧、局部蓝光反射和落下火花。开场即有交错放电，不靠全屏闪白。替代此前叠加且稀疏的电弧层，保留原生火焰及普通天气。
- 第八关仅在受保护背景内加强冷暗色调、原墙面纹理的慢速呼吸明暗、暗红光团/黑雾、低处薄雾、墙面滴液、稀疏孢子和局部紫色闪电。背景源图UV不变，平台、机关、敌弹和HUD不被这些新效果覆盖；HD人物在氛围层之后绘制。
- 天气/环境动态开关继续生效，使用现有原生帧暂停时钟，不改变原版伤害、动作、机关或三命模式。普通闯关/挑战、存档身份、音乐、ROM和所有原美术资源逐字节保留。

实现集中在pc-app/scene-fixes-v061.js，使用独立子类；旧v060文件/包不覆盖。v061入口、加载计划、版本显示和包入口更新，启动仍有百分比进度，旧菜单禁止自动试玩逻辑保留。

## 已验证与未验证

源入口和独立包入口均检查八关三命原生起点、HD准备、设置和无摆动脚本。第五、六、八关各回放960个原生输入帧；源/包合计48次CPU/OAM/VRAM状态对照，无差异、无绘制修改完整原生状态、无WebGL错误。21个同状态画面对照点/入口，暂停同一帧重复绘制稳定。第六/八关新效果与无天气基准比较，受保护平台/边缘/机关/原生精灵/HUD像素变化为0。既有第五关天气使用旧遮罩，不据此宣称整关所有效果都已逐像素验收。

初次测试发现旧普通天气有少量光点越过新保护边缘，已将保留的普通天气一并放入硬遮罩后再合成，随后源/包复检通过。实际新EXE以隔离profile检查加载100%、设置、正常加命、挑战固定三命和存档继续点通过；未读取或覆盖用户原存档。旧包708个原游戏文件逐项哈希一致，ROM/预载/音乐配置/战役存储模块不变。

对照截图已目视检查，第五关不再露出零碎雪山；第六关可见管线放电，第八关有局部墙面明暗和闪电。美术/恐怖氛围是否达到用户预期仍待判断。保留此前人物扫描线分片、局部地图/机关接缝、第三关Boss/落石和跳跃误死未完全解决的事实；本次不宣称全部贴图错误已清零。路线只覆盖这三关前段，不是三个Boss战或八关连续通关。没有新版安卓包、荣耀WIN真机或全关完整实战。

## 复现与交付

tools/audit-scenes-v061.cjs：源/包八关入口、指定原生输入路线与绘制只读/保护遮罩检查。tools/package-scenes-v061.py：从保留的v060包复制v061、哈希检查、ZIP/CRC验证。tools/record-scenes-v061.cjs：当前包相同原生输入帧的修改前后视觉开关对照；不是冻结截图冒充实录。tools/compose-scenes-v061.py：30秒无旁白同状态对照片。截图、状态/曲目事件、报告均在verification-v061，包在dist/ContraHD-PC-v061；所有旧包/视频/素材/存档保留，不发布。

## 高清重制不可变原则（每份交接继续保留）
'''+principles
(Q/'HANDOFF.md').write_text(body,encoding='utf8')
p=R/'video/foliage-study-v061/HANDOFF.md';s=p.read_text('utf8');mark='2026-11-29 用户最新决定：树梢/树叶摆动试样取消，不加入正式游戏，不再推进此试样。旧源码和视频仅作历史资料保留。当前工作见verification-v061/HANDOFF.md。\n\n'
if not s.startswith(mark):p.write_text(mark+s,encoding='utf8')
p=R/'pc-app/foliage-preview-v061.js';s=p.read_text('utf8');mark='/* Cancelled by user 2026-11-29. Historical study only; do not ship or enable. */\n'
if not s.startswith(mark):p.write_text(mark+s,encoding='utf8')
entry='2026-11-29 v061：用户取消树梢摆动，正式包不含试样。第五关撤掉分块透出的独立雪山远景，使用统一原高清雪原；第六关加强管线接头闪灯/电弧/火花，第八关加强背景呼吸明暗、红黑薄雾、滴液与局部闪电。源/包八关三命入口、48次原生状态抽查、只读/暂停/保护遮罩及新EXE设置存读档通过；既有人物分片/第三关/接缝等未全修，不是八关通关，无安卓真机。旧包/视频/素材/存档保留，完整原则和边界见verification-v061/HANDOFF.md。\n\n'
p=R/'AGENTS.md';s=p.read_text('utf8')
if entry not in s:p.write_text(entry+s,encoding='utf8')
print('Wrote v061 full-principles handoff and cancelled-study status.',flush=True)
