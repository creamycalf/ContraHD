from pathlib import Path
import json,shutil
R=Path(__file__).resolve().parents[1];Q=R/'verification-v044';P=R/'dist/ContraHD-PC-v044'
assert not (Q/'finalized.json').exists(),'Already finalized; preserve the delivery'
d=json.loads((Q/'delivery.json').read_text(encoding='utf-8'));assert d['passed'] and not d['visualReviewPending']
text=(Q/'HANDOFF.md').read_text(encoding='utf-8')
text+='''\n## 最终结果\n\n'''+f"八关入口逐帧比较 {d['entryEveryFrameComparisonFrames']} 帧，八关长路线与入口合计 {d['nativeFrames']} 原生输入帧；长路线 {d['pairedCheckpoints']} 个定点状态比较。另有针对旧状态问题的 {d['inspectPreparationFrames']} 帧准备。原生状态不一致、绘制改写、GL 错误、人物／HUD／活动机关保护区像素差、关闭后恢复旧图像素差均为 0。源页面／包资源页面／资源缺失回退通过鼠标点击检查；真实打包 exe 完成八关进入、状态恢复、声音生成及隔离档案存读测试。旧验证函数内版本字段仍写 0.10.0，实际程序版本通过源码、页面标题和 package.json 独立核对为 0.44.0。\n\n"
text+='''本轮人工看过八关入口、第一关 Boss 破坏与机关状态、第三关水域、第七关平台与叉子、第八关嘴部／眼柱画面。第七关已观察到的平台大块错误颜色减少，第八关地面小方块改善；嘴部仍有原画与原生遮罩未对齐的边缘，眼柱和左屏边界残留仍列为已知问题，没有把这种改善写成全关贴图问题清零。新增材质能使岩壁等表面更清晰，但植被原图和部分关卡底图仍偏柔，不能宣称完整次世代成品或用户已接受。\n\n独立启动 `launch-surface-detail-v044.cmd`，默认 `launch-playtest.cmd` 指向 v044，并保留 v043 及更早回退。可用菜单“岩石、金属与冰雪细节”作 v043／v044 同状态对照，天气和环境动态仍可分别关闭。没有新导出宣传视频或安卓安装包，旧版本、旧 90 秒视频、原始图片与存档保留。`review.html` 和 `eight-stage-materials.jpg` 为八关同状态前后检查图，`production.json` 记录内置 imagegen generate 模式和完整提示词。\n'''
text=text.replace('眼柱和左屏边界残留仍列为已知问题','嘴部和眼柱拼接仍列为已知问题')
(Q/'HANDOFF.md').write_text(text,encoding='utf-8')
shutil.copy2(Q/'HANDOFF.md',P/'交接说明.md');shutil.copy2(Q/'delivery.json',P/'修正版检查.json')
(P/'先读我.txt').write_text('魂斗罗 HD v044 · 八关表面细节与环境\n\n双击 ContraHD.exe。方向键移动／瞄准，Z 射击，X 跳跃，Enter 原版暂停，Esc 菜单。新战役／练习开始时 99 条总生命，旧存档保留原生命。\n菜单可关闭岩石／金属／冰雪细节、分关天气、环境动态、丛林与雪原远景。高清资源失败可使用已有画面，不锁住战役入口。\n本版为 PC 开发预览，非完整 3D；第八关嘴部／眼柱、少量屏边状态细节仍待修，原版扫描线演员分片保留。没有新安卓包或荣耀 WIN 真机测试，不宣称八关完整通关或美术验收。\n完整原则、测试和已知问题见交接说明.md。\n',encoding='utf-8')
readme=P/'先读我.txt';readme.write_text(readme.read_text(encoding='utf-8').replace('第八关嘴部／眼柱、少量屏边状态细节仍待修','第八关嘴部／眼柱状态贴合仍待修'),encoding='utf-8')
root=R/'HANDOFF.md';root.write_text(root.read_text(encoding='utf-8')+'\n\n---\n\n'+text,encoding='utf-8')
agent=R/'AGENTS.md';old=agent.read_text(encoding='utf-8');header='2026-11-26 v044：用户认为上轮视频变化不明显，授权继续。新增内置 imagegen 原始 1086×1448 分关材质细节图，固定世界坐标叠加表面细节、近似法线与自然岩壁色调；不位移原画，不更改原版动作、地形、机关或规则。素材放在 full painting 右侧，维持 8 纹理采样器，clean／远景／破损／动态部件采样不改。第七关平台变体与第八关地面 cap 按原生 CHR／调色板／源记录匹配，嘴部用组织轮廓遮罩减少底色卡片；仍有嘴部／眼柱和少量屏边问题，不宣称全图修好或完整次世代成品。交接 verification-v044/HANDOFF.md 含完整不可变原则与 99 命唯一例外，素材提示词在 art/v044-surfaces/production.json。默认 PC v044，旧包／视频／素材／存档保留；无新安卓或真机测试，不冒称八关全部通关或用户美术验收。\n\n'
header=header.replace('仍有嘴部／眼柱和少量屏边问题','仍有嘴部／眼柱贴合问题')
agent.write_text(old.split('\n',1)[0]+'\n\n'+header+old.split('\n',1)[1].lstrip(),encoding='utf-8')
launcher=R/'launch-playtest.cmd';s=launcher.read_text(encoding='utf-8');needle='if exist "dist\\ContraHD-PC-v043\\ContraHD.exe" (';assert needle in s
s=s.replace(needle,'if exist "dist\\ContraHD-PC-v044\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v044\\ContraHD.exe"\n) else '+needle,1);launcher.write_text(s,encoding='utf-8')
print('Finalized v044 handoffs and default launcher')
(Q/'finalized.json').write_text(json.dumps({'version':'v044','defaultLauncher':str(launcher),'principlesRetained':True},ensure_ascii=False,indent=2),encoding='utf-8')
