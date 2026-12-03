# 待查看效果
状态：候选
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
