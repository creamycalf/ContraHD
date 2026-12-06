# 美术审看总览
更新：2026-12-05

新美术默认关闭。以下对比来自现有v075渲染路径、844×475手机16:9视口的同帧截图，每关截6组、展示3组；在电脑隔离浏览器采集，并非手机硬件验收。整关缩略图来自离线画稿。固定物摧毁/Boss三状态、指定接缝和平台边缘覆盖仍待补。

| 关卡 | 状态 | 整关画稿 | v075 / 新版 | 待办 |
|---|---|---|---|---|
| 7 | 候选：整屏画稿完成，未安装 | ![整关缩略图](../verification-current/review-summary/stage-7-overview.jpg) | [对比1](../verification-current/review-summary/stage-7-runtime-1.jpg) · [对比2](../verification-current/review-summary/stage-7-runtime-2.jpg) · [对比3](../verification-current/review-summary/stage-7-runtime-3.jpg) | 上部管线部分保留原图；3000帧原图与新图同样仅露头手，既有v075路径可复现，非新图独有；根因仍待查 |
| 6 | 候选：整屏画稿完成，未安装 | ![整关缩略图](../verification-current/review-summary/stage-6-overview.jpg) | [对比1](../verification-current/review-summary/stage-6-runtime-1.jpg) · [对比2](../verification-current/review-summary/stage-6-runtime-2.jpg) · [对比3](../verification-current/review-summary/stage-6-runtime-3.jpg) | 3变体已拼独立候选；15接缝诊断全过、跨行主线偏差0.5原生像素；完整轮廓/固定物待验 |
| 3 | 候选：整屏画稿完成，未安装 | ![整关缩略图](../verification-current/review-summary/stage-3-overview.jpg) | [对比1](../verification-current/review-summary/stage-3-runtime-1.jpg) · [对比2](../verification-current/review-summary/stage-3-runtime-2.jpg) · [对比3](../verification-current/review-summary/stage-3-runtime-3.jpg) | Boss背衬暗洞保留；水流动态待统一接入 |
| 2 | 候选：整屏画稿完成，未安装 | ![整关缩略图](../verification-current/review-summary/stage-2-overview.jpg) | [对比1](../verification-current/review-summary/stage-2-runtime-1.jpg) · [对比2](../verification-current/review-summary/stage-2-runtime-2.jpg) · [对比3](../verification-current/review-summary/stage-2-runtime-3.jpg) | 六视图画稿齐；门墙及枪炮独立状态层保留 |
| 4 | 候选：整屏画稿完成，未安装 | ![整关缩略图](../verification-current/review-summary/stage-4-overview.jpg) | [对比1](../verification-current/review-summary/stage-4-runtime-1.jpg) · [对比2](../verification-current/review-summary/stage-4-runtime-2.jpg) · [对比3](../verification-current/review-summary/stage-4-runtime-3.jpg) | 六视图画稿齐；门墙及枪炮独立状态层保留 |
| 5 | 候选：整屏画稿完成，未安装 | ![整关缩略图](../verification-current/review-summary/stage-5-overview.jpg) | [对比1](../verification-current/review-summary/stage-5-runtime-1.jpg) · [对比2](../verification-current/review-summary/stage-5-runtime-2.jpg) · [对比3](../verification-current/review-summary/stage-5-runtime-3.jpg) | 24段48图；冰桥条带统一调色时增加自然变化 |
| 8 | 否定：近景3块首轮和1块第二轮未通过，原图保留 | 待生成 | 待检查 | SSIM最高0.8998；轮廓与色差超限，见BLOCKERS |
| 1 | 否定：前两块首轮及首块第二轮未通过 | 待检查 | 待检查 | 保留全关原图及堡垒三状态；第二轮SSIM0.8835仍不足 |

踩坑清单：已核对任务约束；上述画稿尚未完成逐图与运行验收，不能视为踩坑检查通过。沿用原渲染、Boss状态和爆炸修整；不烘焙动态部件。

## Boss状态截图

八关均已补当前批次，依次为完整外观、交战画面、原生对象移除后；交战连爆覆盖和固定物状态完整验收仍待补。

- 第1关：[三状态候选图](../verification-current/state-review/stage-1-boss-states.jpg)
- 第2关：[三状态候选图](../verification-current/state-review/stage-2-boss-states.jpg)
- 第3关：[三状态候选图](../verification-current/state-review/stage-3-boss-states.jpg)
- 第4关：[三状态候选图](../verification-current/state-review/stage-4-boss-states.jpg)
- 第5关：[三状态候选图](../verification-current/state-review/stage-5-boss-states.jpg)
- 第6关：[三状态候选图](../verification-current/state-review/stage-6-boss-states.jpg)
- 第7关：[三状态候选图](../verification-current/state-review/stage-7-boss-states.jpg)
- 第8关：[三状态候选图](../verification-current/state-review/stage-8-boss-states.jpg)
