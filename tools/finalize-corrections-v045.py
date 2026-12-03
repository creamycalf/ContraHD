from pathlib import Path
import json,shutil,hashlib
R=Path(__file__).resolve().parents[1];Q=R/'verification-v045';P=R/'dist/ContraHD-PC-v045'
assert not (Q/'finalized.json').exists(),'Already finalized; preserve the delivery'
names=['checks','features','targets','ui','fallback','package-ui'];reports={n:json.loads((Q/(n+'-report.json')).read_text(encoding='utf8')) for n in names};assert all(r['passed'] for r in reports.values())
exe=json.loads((Q/'executable/pc-verification.json').read_text(encoding='utf8'));assert exe['passed']
check=reports['checks'];assert check['guardianEntrance']['arcs']>0 and check['guardianEntrance']['sourceReadonly']
assert all(r['hdPixels']==256 for r in check['coreVariants'])
principles=(R/'verification-v044/HANDOFF.md').read_text(encoding='utf8').split('## 高清重制不可变原则（每份交接继续保留）',1)[1].split('## 最终结果',1)[0].strip()
text='''# v045 场景状态、瀑布与八关过场修正测试版

用户这轮提出九项问题：第一关 Boss 旁森林方块、原版过场、基地蓝核心质感、瀑布动态覆盖、第三关 Boss 与触角、雪地悬空、无敌反馈、第八关嘴部接缝，以及六至八关氛围。本版是针对这些问题的 PC 开发测试迭代，不宣称所有贴图问题清零或用户已经验收。

## 实际实现

1. 第一关在既有统一画稿中识别堡垒轮廓，补齐完整金属范围的原生未变空隙；破损内腔按真正改变的原生空白图块判断，覆盖旧版 worldX=3200 截断遗漏的区域。森林、平台不当成金属整体调色。擦除状态不恢复实体。
2. 八关原版任务地图过场换为高清任务卡，显示关卡、原生分数、原生剩余生命和八关进度；进入／退出由原版 routine 和 CHR 控制，保留黑场、淡入和原版时长。原第一关日版肖像段保留既有动作与台词替换。本轮并未重拍全部剧情动画。
3. 基地蓝核心增加完整四图块状态的 CHR／调色板变体匹配。要求所有原生像素索引形成一一映射、0 仍对应 0；不按图块编号或近似圆形猜测。沿用已有完整金属核心画稿，破损状态分开。四种调色板与索引置换已作绘制测试；用户截图没有同帧存档，不能将这些测试说成已逐帧复现其具体截图。
4. 第三关整关水域与白色泡沫在资源初始化时一次建立世界遮罩，水丝、碎水和泡沫使用统一游戏时钟；入镜即按同一时刻绘制，去掉顶端按 HUD 整带停住的问题。原始画稿不做随时间扭曲，平台、岸线、原生物件仍保护。
5. 第三关 Boss 使用新生成的青铜／氧化钢材质，仅接入原图左上 Boss 区域，其他两列与关卡其余画稿保留；完整本体的未变负空间不再被分成方孔。关节 121／122／123 沿用各自原版姿态与位置，对高清原帧作铜色材质处理。Boss 原生本体首次入镜触发三段短电光，仍跟随暂停时钟；洞穴空白像素允许电光，危险实体与人物保持保护。完整 Boss 战路线本轮没有打通，材质和登场电光另有明确标注的绘制场景测试。
6. 雪地宽平台按真实碰撞上沿作静态采样校准；整段使用统一偏移，最大 8 原生像素，在附近 36 像素内平滑还原。只处理至少 48 像素且有充分雪面证据的连续平台，避免冰壁高光被误认作落脚面。早期逐列错位和独立灰色雪沿试验已撤销。人物坐标、跳跃、落地逻辑不动。窄台、崖边和部分原画几何仍未逐点解决，不宣称整关所有落脚接缝修好。
7. 单人 B 道具无敌 timer $B0 存在且主角原版帧可见时，从当前高清帧 alpha 派生青色轮廓光；保留原版消失帧、扫描线裁剪和到期时间。原生暂停期间原版自身的属性闪烁仍遵照 ROM。无敌画面检查是明确标注的隔离计时绘制测试，未伪称本轮路线自然吃到 B；双人第二角色没有专项验收。
8. 第八关按原版 89／90／91／92／93 五组图块、CHR、调色板选择牙齿与下颌；动态帧不再沿用闭嘴完整画稿。运行时清除画稿外部黑底、孤立杂点，按原生形状收紧透明轮廓并降低下颌过亮色。未变颈部用连续画稿衔接。大块切掉的下颌得到替换，但头部和下颌画稿材质仍有接缝感；眼柱及其他未复现状态仍要继续打磨。
9. 第六关增加管线漏电、掉落电火花，第七关增加工业电弧，第八关增加孢子、低浓度雾光和冷色放电。第三关增加 Boss 入口短闪电。均在人物之前绘制，排除原生危险与平台；Esc 菜单和 Enter 原版暂停都冻结新增环境时钟。没有给叉子、侧刺、火焰机关另设动作计时。

## 素材与实现边界

`CorrectedCampaignRenderer`、`CompleteCampaignPresentation`、`StateVisibleCampaignActors`、`DreadCampaignParticles` 全部为表现层。游戏文件与 v044 仅四处表现类构造器不同；ROM、模拟核心、控制、伤害、碰撞、主角和敌人原生动作不改。WebGL 保持 8 张纹理采样器。

本轮 imagegen 技能调用内置 image_gen.imagegen，以既有第三关完整画稿编辑。返回原图 1160×1355，原始路径、SHA256 和选用范围在 `art/v045-corrections/production.json`，完整提示词在同目录 prompt.txt；项目原件逐字节复制。当前工具清单没有 AutoDoubao，未使用或宣称使用豆包。整张生成图带有旁区细节变化，因此仅在运行时选择 Boss 的原位置区域，没有整张覆盖关卡。原始文件和旧图都保留。

这仍是 2D 画稿、材质与光照近似；不声称真 3D 网格、完整 PBR、真实流体或所有关卡的次世代完成品。第一／五关远景沿用原授权范围，其他关不加通用远景卡片。

## 验证与已知限制

'''
f,t=reports['features'],reports['targets']
text+=f"八关入口逐帧比较 {f['nativeFrames']} 帧，RAM／OAM／VRAM 不一致 {f['nativeMismatch']}；既有路线回放 {t['nativeFrames']} 帧、{t['pairedCheckpoints']} 个定点比较，RAM／CPU 寄存器／OAM／VRAM 不一致 {t['nativeMismatch']}。重复绘制、关闭恢复、材质保护区、关闭动态后的静止状态、绘制只读与 GL 检查通过。八关原生入口过场另跑 {f['introFrames']} 帧；原版暂停 30 帧冻结环境时钟。\n\n"
text+='''15 组既有真实状态画面、六至八关环境入口，以及从原 ROM 解码布局构成的 Boss／下颌／局部擦除绘制测试分开记录。无敌计时、Boss 登场电光、四种核心调色板变体均明确列为隔离表现测试，不冒充实际通关或自然拾取。源页面、打包页面和可选素材缺失回退通过鼠标点击检查；真实打包 exe 检查八关进入、状态恢复、声音、隔离存读档。旧验收函数内部版本字段仍为 0.10.0；实际 package.json 与页面为 0.45。

未解决清单：第八关头部与下颌材质衔接仍可见；雪地窄台与部分崖边未逐点校正；第三关完整 Boss 战未实际打通；用户图三对应的同帧未获得。原版扫描线容量引起的演员分片必须继续保留，不能补出原版没有显示的人头或身体。本轮不宣称全八关完整通关、安卓安装包、荣耀 WIN 实测、美术验收或贴图错误清零。旧 90 秒横版女声八关视频仍在 dist/video-eight-stage-90s/和AI一起重做童年-90秒横版女声.mp4，未覆盖或重导出。

## 高清重制不可变原则（每份交接继续保留）

'''+principles+'\n\n环境装饰不得通过随时间位移整张画稿来制造动态。原版扫描线裁剪和可见行保持；平台／特效的既有专门例外不扩展到人物本体。技术对照、绘制测试、完整游玩、美术验收和手机真机测试必须分别表述。\n'
(Q/'HANDOFF.md').write_text(text,encoding='utf8');shutil.copy2(Q/'HANDOFF.md',P/'交接说明.md')
delivery=dict(version='v045',passed=True,windowsPC=True,android=False,physicalAndroidTested=False,fullCampaignClear=False,userAccepted=False,visualReview='known seams remain; developer playtest',nativeComparisonFrames=f['nativeFrames']+t['nativeFrames'],pairedCheckpoints=t['pairedCheckpoints'],introFrames=f['introFrames'],coreVariants=check['coreVariants'],guardianEntrance=check['guardianEntrance'],reports={n:r['passed'] for n,r in reports.items()},executablePassed=exe['passed'])
(Q/'delivery.json').write_text(json.dumps(delivery,ensure_ascii=False,indent=2),encoding='utf8');shutil.copy2(Q/'delivery.json',P/'修正版检查.json')
(P/'先读我.txt').write_text('魂斗罗 HD v045 · 场景修正测试版\n\n解压整个文件夹后双击 ContraHD.exe。方向键移动／瞄准，Z 射击，X 跳跃，Enter 原版暂停，Esc 菜单。新战役／练习开始 99 条总生命；旧存档保留原有生命。\n本版重点：完整瀑布动态、八关高清任务过场、Boss 与下颌状态贴合、无敌轮廓、六至八关氛围。菜单可关闭环境与材质。\n第八关头部／下颌材质交界、雪地窄台和部分崖边仍待打磨；原版演员扫描线分片保留。PC 开发测试版，没有新安卓包或荣耀 WIN 真机测试，不宣称全八关通关与美术完成。详细原则与实际测试范围见交接说明.md。\n',encoding='utf8')
root=R/'HANDOFF.md';root.write_text(root.read_text(encoding='utf8')+'\n\n---\n\n'+text,encoding='utf8')
agent=R/'AGENTS.md';old=agent.read_text(encoding='utf8');header='2026-11-26 v045：用户九项画面反馈。新增 corrections-v045.js，修正堡垒负空间／破损区域、整关瀑布遮罩与暂停时钟、八关任务卡、核心 CHR／调色板别名、第三关 Boss 材质与原版关节、无敌轮廓、原生下颌状态及六至八关氛围。雪地仅宽平台静态对齐，最多 8 原生像素，附近平滑复位；不移动人物和碰撞。第八关材质接缝、窄雪台和完整第三关 Boss 战仍待继续，不宣称所有贴图问题清零。完整原则、99 命唯一例外、隔离绘制测试与实际路线边界见 verification-v045/HANDOFF.md；素材原件／提示词在 art/v045-corrections。PC 默认 v045，旧包、视频、素材和存档保留。无安卓或真机测试，无用户美术验收。\n\n';agent.write_text(old.split('\n',1)[0]+'\n\n'+header+old.split('\n',1)[1].lstrip(),encoding='utf8')
launcher=R/'launch-playtest.cmd';s=launcher.read_text(encoding='utf8');needle='if exist "dist\\ContraHD-PC-v044\\ContraHD.exe" (';assert needle in s;s=s.replace(needle,'if exist "dist\\ContraHD-PC-v045\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v045\\ContraHD.exe"\n) else '+needle,1);launcher.write_text(s,encoding='utf8')
(Q/'finalized.json').write_text(json.dumps(delivery,ensure_ascii=False,indent=2),encoding='utf8');print('Finalized v045 with full principles and known limitations')
