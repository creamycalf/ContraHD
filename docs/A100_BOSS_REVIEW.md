# 第1、8关Boss局部复查

2026-12-08，现有原生输入回放，未注入位置、血量、破坏状态。局部检查，非第二次八关回归。

| 关 | Boss存在 | 连爆 | 破坏后 |
|---|---|---|---|
| 1 | [3200](../verification-current/a100-boss/stage-1-frame-3200.png) | [3400](../verification-current/a100-boss/stage-1-frame-3400.png) | [3800](../verification-current/a100-boss/stage-1-frame-3800.png) |
| 8 | [3600](../verification-current/a100-boss/stage-8-frame-3600.png) | [3800](../verification-current/a100-boss/stage-8-frame-3800.png) | [4000](../verification-current/a100-boss/stage-8-frame-4000.png) |

已逐图审看：第1关内腔保持旧配套素材，连爆火团完整；第8关心脏消失后背景连续，结尾直升机仍为高清绘制。采样中未见爆炸方孔或笔直截断。Boss完整区域按要求保留原素材；这些图不证明其他6关所有Boss状态。

第8关3300帧近照额外发现顶部暗红矩形。原图开关关闭后仍存在；下颌单元列表为空，禁用下颌绘制无改善；只禁用天气层即消失。原因是scene-integration-v062的大面积红雾/暗雾被原生矩形清底区裁切。移除该关的大范围雾光，保留小孢子、滴落和原生特效。未改AI、原生动作、弹速、碰撞或状态。

[修复前](../verification-current/a100-boss-inspect/before-weather-fix.png) · [修复后同帧](../verification-current/a100-boss-inspect/stage-8-frame-3300.png) · [仅禁用天气的定位图](../verification-current/a100-boss-inspect/noParticles.png)

首次尝试在父类遮罩中收边无效：当前入口由后继类覆盖，不保留这次无效修改。实际修复已在当前绘制路径同帧验证，GL0。普通入口人工八关、宽屏战斗与死亡动画仍待验收。
