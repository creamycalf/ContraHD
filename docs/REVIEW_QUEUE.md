# 待查看效果
状态：候选

★★ 2026-12-04第二次调整：金属、雪地遮罩、瀑布岩石、异形、丛林材质覆盖效果已被用户否定。下方相关图仅保留历史，不再待批准或继续迭代；所有开关默认关闭。后续以v075原图保构图超分与同帧手机对比为准。
## 第4步 基地/瀑布侧边装饰
运行npm run dev，设置勾选“基地与瀑布侧边装饰（候选）”；默认关闭。
第2/4关金属侧框，第3关青色岩壁线条侧框。24组模式切换检查通过，中央原比例图像不变。
- 第2关：../verification-current/projection/stage-2.png
- 第3关：../verification-current/projection/stage-3.png
- 第4关：../verification-current/projection/stage-4.png
报告：../verification-current/projection/report.json。截图来自真实种子和120帧控制器回放，非完整通关；尚无用户美术认可。

## 第3卡 原版屏宽射程与淡出
状态：候选。npm run dev，设置勾选“原版屏宽射程与淡出（候选）”；默认关闭，仅横向宽屏有效。
- 截图：../verification-current/projectile-range/stage-1-range.png
- 报告：../verification-current/projectile-range/browser-report.json；数值检查report.json
截图来自固定入口真实第1关种子及1500帧输入回放，已核对扩展区实际渐隐绘制。仅采样画面，未完成五武器实战、完整通关或用户美术认可；中央回退姿态仍待查。

## 第6卡 雪地遮罩材质
状态：候选。设置“雪原遮罩材质与独立树（候选）”默认关闭。候选素材四种材质、四棵树，内置image_gen生成；原稿和完整提示词在art/snow-mask-candidate/provenance.json。
- 对比图：../verification-current/snow-mask/art-gate/comparison.png
- 16:9实机截图：../verification-current/snow-mask/stage-5-candidate.png
- 精简预览：../verification-current/snow-mask/review.jpg
- 流程报告：../verification-current/snow-mask/browser-report.json
地形密度6，ROM遮罩alpha差异0；原比例8143帧过关。截图仍有树不见与角色叠层缺口，已记BLOCKERS，不建议启用为默认效果。雪地旧背景未替换；用户美术认可未开始。

雪地后续：最终合成覆盖问题已定位，当前截图可见独立树。角色叠层仍有缺口。第3关瀑布动态证据：../verification-current/details-audit/waterfall.png；仅1200帧种子静核绘制采样。

## 第7卡 瀑布岩石遮罩材质
状态：候选。设置“瀑布岩石遮罩材质（候选）”默认关闭，四候选内置image_gen原稿与提示词见art/waterfall-rock-candidate/provenance.json。
- 四候选：../verification-current/waterfall-rock/art-gate/comparison.png
- 实机原比例居中截图：../verification-current/waterfall-rock/stage-3-candidate.png
- 报告：../verification-current/waterfall-rock/browser-report.json
密度9.796875，平铺检查通过。第3关5489帧原比例过关；画面差异246037像素全部在ROM地形遮罩内、遮罩外差异0。用户颜色/美术认可未开始，原背景仍低密度。

## 第7卡 能源/机库金属材质
状态：候选。设置“能源与机库金属材质（候选）”默认关闭，四候选原稿与提示词在art/metal-material-candidate/provenance.json。
- 四候选：../verification-current/metal-material/art-gate/comparison.png
- 第6关：../verification-current/metal-material-stage-6/review.jpg
- 第7关：../verification-current/metal-material-stage-7/review.jpg
密度9.796875、平铺检查通过。第6关5953帧、第7关6611帧原比例过关；遮罩外差异0。宽屏截图仍受既有角色叠层/裁切缺口影响，不能视为宽屏回归通过。

## 第7卡 异形地形材质
状态：候选。2026-12-04。设置“异形地形材质（候选）”默认关闭，四候选原稿与提示词在art/organic-material-candidate/provenance.json。
- 四候选：../verification-current/organic-material/art-gate/comparison.png
- 实机截图：../verification-current/organic-material-stage-8/review.jpg
- 报告：../verification-current/organic-material-stage-8/browser-report.json
密度9.796875、平铺通过；第8关6306帧原比例过关，77814个改变像素均在ROM地形遮罩内，外部差异0。用户美术认可未开始，背景和宽屏叠层问题仍保留。

## 第7卡 丛林岩石材质
状态：候选。2026-12-04。设置“丛林岩石遮罩材质（候选）”默认关闭，四候选与提示词见art/jungle-material-candidate。
- 四候选：../verification-current/jungle-material/art-gate/comparison.png
- 实机：../verification-current/jungle-material-stage-1/review.jpg
第1关4560帧原比例过关；44435个改变像素全部在地形遮罩内。远景与新材质同槽无缩放打包，未增加采样器需求；Boss前原生损坏区域保留旧效果。背景密度仍未修复。

## 第7卡 主角向上瞄准裁片
状态：候选。2026-12-04。设置“主角高清姿态（候选）”默认关闭，只替换原生形状键对应的index4。
- 四候选：../verification-current/player-density/art-gate/comparison.png（上排枪口触边已否定）
- 实战截图：../verification-current/player-density/review.jpg
- 报告：../verification-current/player-density/browser-report.json
新裁片密度12.844，原14×45目标与OAM键不变。第5关8143帧过关，真实路线采到27帧该姿态；只读/开关恢复/GPU通过。第1关有优先角色池，未采到此裁片；普通站立UP+FIRE不是同一动作帧，不当作该姿态验收证据。人物外观与锚点仍待用户审看。

主角index5：四候选图 ../verification-current/player-density/index-5/art-gate/comparison.png；密度12.818，实际路线112帧出现。与index4同开关默认关闭，报告见index-5/browser-report.json。

主角index8：四候选 ../verification-current/player-density/index-8/art-gate/comparison.png；实机 ../verification-current/player-density/index-8/review.jpg；密度16.286，真实路线185帧出现，默认关闭。

主角index9跑步斜上瞄准：四候选 ../verification-current/player-density/index-9/art-gate/comparison.png；密度16.794，实际回放出现次数与完整报告在index-9/browser-report.json。默认关闭，同“主角高清姿态（候选）”开关。

主角index14：四候选 ../verification-current/player-density/index-14/art-gate/comparison.png；密度16.143、真实107帧出现，默认关闭。完整报告index-14/browser-report.json。

## 基地背向主角base-player/0
状态：候选。2026-12-04。同“主角高清姿态（候选）”开关，默认关闭。
- 四候选：../verification-current/base-density/base-0/art-gate/comparison.png
- 第2关实机：../verification-current/base-density-stage-2/review.jpg
- 第4关实机：../verification-current/base-density-stage-4/review.jpg
密度12.844；实际出现1338/1701帧，两原比例路线过关。外观/脚底与枪口锚点仍待用户审看。

基地base-player/1：四候选 ../verification-current/base-density/base-1/art-gate/comparison.png；密度15.1，真实第2/4关73/149帧，默认关闭。逐关报告base-1/stage-2/report.json与stage-4/report.json。

基地base-player/2：四候选 ../verification-current/base-density/base-2/art-gate/comparison.png；新增姿态实机base-2/stage-2/review.jpg与stage-4/review.jpg。密度14.439，真实72/137帧，默认关闭。

基地base-player/3：四候选 ../verification-current/base-density/base-3/art-gate/comparison.png；新增姿态实机base-3/stage-2/review.jpg及stage-4/review.jpg；密度13.75、真实68/124帧，默认关闭。

基地base-player/4：四候选 ../verification-current/base-density/base-4/art-gate/comparison.png；实机base-4/stage-2/review.jpg与stage-4/review.jpg。密度17.75，真实17/78帧，默认关闭。

基地base-player/7：四候选 ../verification-current/base-density/base-7/art-gate/comparison.png；下排2张彩色轮廓光否定，当前选上排左图。密度13.947、真实235/376帧，实机base-7/stage-2/review.jpg与stage-4/review.jpg，默认关闭。

基地base-player/8：四候选 ../verification-current/base-density/base-8/art-gate/comparison.png；实机base-8/stage-2/review.jpg与stage-4/review.jpg。密度14，真实439/703帧，默认关闭。

第1关优先主角池23/17：分别复用main14/main4，key/同图集格/目标尺寸一致证据art/actor-density-candidate/priority-reuse.json。路线23实际19帧并过关，普通输入17实际159帧。截图 ../verification-current/base-density-stage-1/player-route.png 与player-up.png，默认关闭。

## 红色士兵soldiers-0/8
状态：候选。2026-12-04。当前统一开关名“高清角色姿态（候选）”，默认关闭。
- 四候选：../verification-current/enemy-density/enemy-0/art-gate/comparison.png
- 第1关：../verification-current/enemy-density-stage-1/review.jpg
- 第5关：../verification-current/enemy-density-stage-5/review.jpg
密度15.625，原16×32/原生部件/调色板/时钟保持；两关真实112/123敌人帧次并过关。图像外观与锚点视觉认可未开始。

基地胶囊base-hall-0/9：四候选 ../verification-current/enemy-density/enemy-1/art-gate/comparison.png；实机enemy-1/stage-2/review.jpg与stage-4/review.jpg。密度17.545、真实196/415帧次，两关逐帧2KB RAM摘要与原生一致；默认关闭。

基地绿兵base-hall-0/2：四候选 ../verification-current/enemy-density/enemy-2/art-gate/comparison.png；实机enemy-2/stage-2/review.jpg与stage-4/review.jpg。密度19.8、真实224/166帧次，两关RAM摘要原生一致，默认关闭。

角色片段soldiers-0/15收尾：../verification-current/enemy-density/enemy-3/art-gate/comparison.png；实机enemy-3/stage-1/review.jpg。原8×7，真实224帧，RAM摘要原生一致；默认关闭。

## ★★★ 第三次调整：八关v075 A/B分类总览（2026-12-04）
状态：候选。总览：../verification-current/v075-ab-overview/overview.jpg；分类与截图来源：classification.json。
实际v075入口，八关普通行进画面，手机16:9保原比例；第2关960帧避开黑场，其余1200帧。没有用Boss房替代普通关卡。
A：第1关丛林、第8关异形——已有整幅精绘体积，保构图超分。
B：第2/4关基地、第3关瀑布、第5关雪原、第6关能源、第7关机库——仍有明显规则图块/重复结构，保结构重绘升级。此为当前美术判断，用户后续纠正优先。
按第7关B→第6关B直接开工，不等用户回复。旧第7关A试块未安装且已否定。

## 第7关B类保结构重绘·首块手机同帧对照
状态：候选。2026-12-04。固定入口“机库保结构重绘试块（候选）”默认关闭。
- 手机16:9同帧840：[v075 / B局部重绘](../verification-current/structure-redraw/stage-7/platform-round1/mobile-comparison.jpg)
- 四候选：../verification-current/structure-redraw/stage-7/platform-round1/comparison.png
- ROM绿色/拟合紫色结构线：../verification-current/structure-redraw/stage-7/platform-round1/landing-line-overlay.png
- 原稿与完整提示词：art/structure-redraw/stage-7/provenance.json；内置image_gen编辑生成。
选择B0：结构线双向重合0.905/0.925，ROM拟合落脚最大偏差0.625原生像素，局部两平台+底部地面保持。原始纹理峰诊断不作落脚验收。仅首块内部密度6.01；整关重绘、整关调色和真机审看未完成。
固定入口原比例6611帧过关、逐帧RAM摘要原生一致；开关恢复/只读/暂停/GPU通过。手机图是844×475保原比例截图，未宣称宽屏通过。不等审看，继续第7关相邻块。

第7关B两块羽化候选：[手机同帧940对比](../verification-current/structure-redraw/stage-7/platform-pair/mobile-comparison.jpg)。第二块B1经过≤1源像素自动带校正；实际拼接WebP双向结构均≥0.918、ROM拟合最大0.353。仍默认关闭，整关未完成。四候选/带校正见platform-right-round1，完整提示词art/structure-redraw/stage-7/platform-right-provenance.json。

第7关B第三块：否定。两轮四候选和自动校正仍未达双向0.90，未接图集、原图保留。对比见platform-next-round1/comparison.jpg及platform-next-round2/comparison.jpg；继续右侧区块。

第7关B右侧第四块候选：[手机同帧1310对比](../verification-current/structure-redraw/stage-7/platform-end-mobile/mobile-comparison.jpg)。原悬空平台与左右台阶布局保持；B3经16原生像素窄带修正1.567源像素后，结构0.949/0.905、ROM拟合0.625。实际羽化图集3块复核通过；全关仍未完成，默认关闭。提示词platform-end-provenance.json。
