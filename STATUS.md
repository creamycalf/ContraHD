# 当前状态
更新：2026-12-03
八关基础高清：已安装。保留PC v075 / 手机v076 / 试玩v081；当前目标手机分辨率及宽屏。
技术接入不等于用户美术认可。玩法、生命例外、旧档/包/密钥/署名约束见AGENTS。

## 队列
| 卡 | 状态 | 文件/范围 |
|---|---|---|
| 0 收尾提交 | 候选 | 原现场HEAD761508f未提交；本轮将候选源码保存，验证限制见BLOCKERS |
| 1 文档 | 已安装 | AGENTS、STATUS、docs/ENTRY_FILES.md、docs/archive/MOVES.json |
| 2 敌人宽屏 | 候选 | pc-app/world-actors-v094.js、world-spawn-v094.js；未接默认入口；实战失败、AI对照9/352差异 |
| 3 射程淡出 | 未开始 | pc-app/live-projectiles-v092.js |
| 4 2/3/4关 | 候选 | pc-app/projection-sides.js；24组显示检查通过，默认关闭；见REVIEW_QUEUE |
| 5 Boss/单双人回归 | 未开始 | pc-app/world-space-v088.js |
| 6 雪地遮罩重做 | 候选 | tools/art-gate.py已安装；雪面/冰岩/雪沿/独立树与流程验证未开始 |
| 7 分辨率审计 | 未开始 | 1440p门槛尚未实测 |
| 8 打包 | 未开始 | 须用户确认 |

## 逐关（已安装表示源码接入，非验收）
| 关 | 地形 | 背景 | 装饰 | 敌人 | Boss | 动态 | 宽屏 |
|---|---|---|---|---|---|---|---|
| 1 丛林 | 已安装 T1 | 已安装 B1 | 已安装 B1 | 已安装 E | 已安装 S | 已安装 D | 候选 W |
| 2 基地 | 已安装 T | 已安装 B | 已安装 B | 已安装 E | 已安装 S | 已安装 D | 未开始 W |
| 3 瀑布 | 已安装 T | 已安装 B | 已安装 B | 已安装 E | 已安装 S | 已安装 D3 | 未开始 W |
| 4 基地 | 已安装 T | 已安装 B | 已安装 B | 已安装 E | 已安装 S | 已安装 D | 未开始 W |
| 5 雪原 | 已安装 T5；重做未开始 | 已安装 B5 | 已安装 B5；独立树未开始 | 已安装 E | 已安装 S | 已安装 D | 候选 W |
| 6 能源 | 已安装 T | 已安装 B | 已安装 B | 已安装 E | 已安装 S | 已安装 D | 候选 W |
| 7 机库 | 已安装 T | 已安装 B | 已安装 B | 已安装 E | 已安装 S | 已安装 D | 候选 W |
| 8 异形 | 已安装 T | 已安装 B | 已安装 B | 已安装 E | 已安装 S | 已安装 D | 候选 W |

## 文件索引
- T：pc-app/campaign-whole-v020.js、repairs-v065.js；art/v068-repair（原版碰撞/材质遮罩）。
- T1/B1：pc-app/unified-preview-v038.js；art/v038-unified。
- T5/B5：pc-app/snow-scene-v080.js、whole-snow-v084.js、whole-snow-v086.js；art/v084-whole-snow。
- B：pc-app/scene-materials-v040.js、scene-integration-v062.js、campaign-whole-v020.js。
- E：pc-app/campaign-actors-v020.js、native-actors.js、live-enemies-v093.js；art/v018-worlds。
- S：pc-app/states-v072.js、mechanical-v071.js、visual-v075.js。
- D：pc-app/campaign-atmosphere-v043.js、environment-v025.js、atmosphere-v041.js。
- D3：pc-app/waterfall-v042.js、corrections-v045.js，后续重点审查水流。
- W：pc-app/unified-wide-v088.js、world-space-v088.js、live-world-v092.js、live-world-v093.js。
- art/v085-snow-refinement/refined-00～10：候选；最大落脚偏差23px，否定直接安装。

## 验证范围
第1步只整理文档，未重跑游戏，不宣称新宽屏完整通关/美术验收/真机验证。
默认固定入口pc-app/preview.html（继承v093），fullWorldSimulation=false。1440p密度、alpha、无缝平铺、落脚偏差待第6/7步实测。
