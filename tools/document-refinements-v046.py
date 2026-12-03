from pathlib import Path
import json,shutil,hashlib
R=Path(__file__).resolve().parents[1];Q=R/'verification-v046';P=R/'dist/ContraHD-PC-v046'
principles=(R/'verification-v045/HANDOFF.md').read_text(encoding='utf8').split('## 高清重制不可变原则（每份交接继续保留）',1)[1]
body='''# v046 第三关 Boss 重设计、环境氛围与启动优化

用户明确本轮反馈来自电脑版 v045；最后补充第三关 Boss 需要重新设计，不能只做金属调色。本版为 PC 开发测试迭代，旧包、视频、素材、存档全部保留。

## 实际改动

第三关 Boss 重新生成写实方向材质，增加装甲分层、接口套环、磨损钢板、凹槽与接触阴影。只在原 Boss 注册轮廓内接入新画稿，保留原版头部、触角接口、四个核心孔、动作、弱点与破坏状态。深色钢甲继续使用旧轮廓遮罩，避免被铜色颜色键误删；减轻原生索引调色造成的黄绿染色，跳过 Boss 身上的通用岩石纹理。原版淡入淡出仍保留，机关变帧／抹除仍按原 CHR 状态。关节 121／122／123 使用已有高清原帧的金属处理，未另设动作。原始生成图中其他关卡元素有细微变化，运行时不采用这些区域。

素材通过内置 imagegen 编辑生成，原件 1160×1355；非 AutoDoubao。完整提示词、模式、原件路径、SHA256 与选用范围见 art/v046-guardian/production.json 和 prompt.txt。原始文件逐字节复制，旧 v045 图保留。游戏内原 ROM 布局绘制截图见 capture-fixture-layout-stage-3-page-8.png；这张为明确标注的绘制测试，不能当作实际通关或完整 Boss 战实录。用户尚未验收新美术。

第六／七关新增世界坐标固定的小灯具、局部接触电弧、断续故障灯和掉落电火花；第八关增强冷紫雾光、漂浮孢子与局部放电。仅后景局部闪动，没有全屏闪白或独立危险机关。平台、危险物、人物、HUD 使用原生遮罩保护；八关效果开关和暂停时钟继续生效。第七关叉子／侧刺仍严格由原版状态驱动。

第一关加强原水域的流动水丝、泡沫，增加 46 条大小／远近不同的飘叶轨迹。没有让树体或整张地图扭曲。第三关继续使用 v045 初始化时建立的整关水域遮罩，入镜即采用统一游戏时钟。

第八关修正机关被完整抹除后，未变空白格仍恢复完整画稿的问题；完整头部消失后，颈部 105 不再误选完整头部画稿造成残角。仍存在的原生颈部像素保留为淡残痕，不改判定；干净底图原件无需重生。局部／完整擦除绘制场景的过期完整部件像素为 0，不能据此宣称每一种实战状态都已验证或全关美术无接缝。

启动瓶颈是同一套复杂水体／光照函数在最多 11 个拼接采样分支内重复展开，导致着色器编译约 34 秒。改为固定源采样融合后只计算一次光照；源图 UV 不随时间位移。单独同机源页面测试总启动约 8.8～9.2 秒，之前约 41～49 秒，编译降至约 2.5 秒；并非所有设备承诺值。拼接区的光照近似与旧版存在细小差异，不宣称旧光照逐像素一致或真 PBR／真实流体。

6 个大型 JSON 做等值紧凑副本，50,565,783 字节减至 8,806,893 字节；全部解析值逐项保留，原 JSON 保留，缺失时回退原资源。单实例图片解码复用。追赶多个原生帧时只在末尾呈现一次，保留全部原生运算帧和输入，不丢帧、不改跳跃或伤害。3 原生步／1 次绘制对照通过。

## 石头、跳跃与验证边界

原生输入回放确认活动落石可被射击扣血；另从真实路线第 430 帧分支，仅用方向输入得到 12 个无其他敌人近身的落石死亡案例：样例无敌／复活保护均 0，石头激活碰撞 14，人物进入死亡状态。另有 15 次扣血记录，尚未拿到完整击碎路线。先前混有士兵的接触测试不能作为落石致死证据。等待摇晃阶段碰撞值 143，与活动阶段有区别；仅作较暗视觉提示，不强制改成可攻击／可致死。

用户原反馈中的具体“打不碎／砸不死”场景尚无同帧存档；本轮没有修改 ROM 的石头 HP、判定或死亡规则。不能以扣血与落石致死样本声称每一颗石头的完整击碎已经验证。跳过去仍死的具体情况也没有复现；显示追赶优化减少重复渲染开销，但不是已证实的跳跃死亡修复。窄雪台／部分崖边的原画落脚对齐仍是旧版已知限制。

八关短路线逐帧比较 960 原生帧；既有长路线 23,495 帧／268 个定点比较；另有八关入口 768 帧比较、7,600 帧原生过场检查。RAM／OAM／VRAM 对照、绘制只读、GL、重复绘制与开关、暂停检查分开记录。环境遮罩外越界绘制像素为 0。原生单独遍历 84,855 帧仅作行为排查，不能冒充 HD 配对帧数或八关全通。

报告保存在 verification-v046。源页面、缺可选资源、紧凑 JSON 回退、打包页面鼠标点击与实际 exe 诊断分开记录；实际 exe 诊断使用隔离用户目录，检查八关进入、声音、状态恢复、存读档。最终通过情况以对应 JSON 为准。长路线复用了旧检查脚本，其 build 字符串含 v045，但实际目标是 preview-v046.html；不可把继承的标签当成旧包测试。只有既有第一／二关路线完整通关，其他关为部分探索或隔离绘制场景。

本版是电脑版，不含新安卓包或荣耀 WIN 真机验证。第八关眼柱重复、头部／下颌材质衔接、部分窄台接缝仍需继续；没有宣称全八关通关、美术验收或贴图错误清零。旧 90 秒八关横版女声视频保持原样，未重新导出。

## 高清重制不可变原则（每份交接继续保留）
'''+principles
(Q/'HANDOFF.md').write_text(body,encoding='utf8');shutil.copy2(Q/'HANDOFF.md',P/'交接说明.md')
shutil.copy2(Q/'capture-fixture-layout-stage-3-page-8.png',P/'第三关Boss材质预览-布局测试.png')
readme='''魂斗罗 HD PC v046 开发测试版

解压整个文件夹，运行 ContraHD.exe；不要只取 exe。
开始战役／关卡练习均从 99 条总生命开始；旧存档保留原生命。
本版重做第三关 Boss 材质，增加 6～8 关后景电光／孢子、第一关飘叶水流，优化首次启动与追帧绘制。环境动态、天气、材质可在菜单分别关闭。

操作：方向键移动／瞄准，Z 射击，X 跳跃，Enter 原版暂停，Esc 菜单；支持标准手柄。
第三关石头已确认扣血和真实落石致死样本，完整击碎路线和用户所说的跳跃误死未复现；不宣称全部修好。第三关完整 Boss 战、雪地窄台、八关所有破坏状态仍需实测。详见交接说明.md。
本包为 PC 开发测试，非安卓；旧包和旧视频保留。
'''
(P/'先读我.txt').write_text(readme,encoding='utf8')
reports={}
for name in ['checks','features','routes','visual','rock','ui','fallback','metadata-fallback','package']:
 p=Q/(name+'-report.json')
 if p.exists():reports[name]=json.loads(p.read_text(encoding='utf8'))
exe=Q/'executable/pc-verification.json'
if exe.exists():reports['executable']=json.loads(exe.read_text(encoding='utf8'))
(P/'修正版检查.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2),encoding='utf8')
root=R/'HANDOFF.md';marker='# v046 第三关 Boss 重设计、环境氛围与启动优化'
if marker not in root.read_text(encoding='utf8'):
 with root.open('a',encoding='utf8') as f:f.write('\n\n'+body)
agents=R/'AGENTS.md';text=agents.read_text(encoding='utf8');note='2026-11-27 v046：用户确认电脑版 v045 反馈；重做第三关 Boss 原轮廓内的写实装甲材质，增加 6～8 关局部灯具漏电／孢子、第一关水流与飘叶；修正第八关完整擦除后残留画稿。着色器光照单次求值和紧凑等值 JSON／解码复用优化启动，追赶多帧只呈现一次但保留全部原生帧。原生落石扣血／孤立落石死亡有记录，完整击碎与用户跳跃误死未复现，不可宣称全修好。新 PC v046；完整原则、素材来源、测试和已知限制见 verification-v046/HANDOFF.md，每份交接保留全部原则和 99 命唯一例外。无新安卓／真机／全八关通关／用户美术验收，旧包视频存档保留。\n\n'
if note not in text:agents.write_text(text.split('\n',1)[0]+'\n\n'+note+text.split('\n',1)[1].lstrip('\n'),encoding='utf8')
launcher=R/'launch-playtest.cmd';text=launcher.read_text(encoding='utf8');head='if exist "dist\\ContraHD-PC-v045\\ContraHD.exe" ('
if 'ContraHD-PC-v046' not in text:launcher.write_text(text.replace(head,'if exist "dist\\ContraHD-PC-v046\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v046\\ContraHD.exe"\n) else '+head,1),encoding='utf8')
(R/'launch-refinements-v046.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v046\\ContraHD.exe"\n',encoding='utf8')
print('Wrote v046 handoff, full principles, readme, reports and default launcher.')
