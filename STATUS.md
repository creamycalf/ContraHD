# 当前状态
更新：2026-12-03
八关基础高清：已安装。保留PC v075 / 手机v076 / 试玩v081；当前目标手机分辨率及宽屏。
技术接入不等于用户美术认可。玩法、生命例外、旧档/包/密钥/署名约束见AGENTS。

## 队列
| 卡 | 状态 | 文件/范围 |
|---|---|---|
| 0 收尾提交 | 已安装 | 候选源码已提交；固定入口启动、现有五组npm检查通过，见docs/CARD-00-CLOSE.md |
| 1 文档 | 已安装 | AGENTS、STATUS、docs/ENTRY_FILES.md、docs/archive/MOVES.json |
| 2 敌人宽屏 | 候选 | pc-app/world-actors-v094.js、world-spawn-v094.js；未接默认入口；实战失败、AI对照9/352差异 |
| 3 射程淡出 | 候选 | live-projectiles-v092.js、projectile-range.js；默认关闭；100组检查及1500帧绘制采样通过，未实战验收 |
| 4 2/3/4关 | 候选 | pc-app/projection-sides.js；24组显示检查通过，默认关闭；见REVIEW_QUEUE |
| 5 Boss/单双人回归 | 未开始 | pc-app/world-space-v088.js |
| 6 雪地遮罩重做 | 候选 | tools/art-gate.py已安装；雪面/冰岩/雪沿/独立树与流程验证未开始 |
| 7 分辨率审计 | 候选 | 主场景11变体、232角色裁片已审计；替换和装饰/设备降级审计未开始 |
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

## 1440p首轮实测（密度门槛6）
实际默认入口的解码图像与运行裁片测量；不是用图集整张尺寸代替单姿态密度。
| 关 | 主场景密度（源像素/原版单位） | 状态 |
|---|---|---|
| 1 | 1.306（默认及unified） | 否定 |
| 2 | 2.064；Boss房5.059 | 否定 |
| 3 | 1.510 | 否定 |
| 4 | 2.064；Boss房5.059 | 否定 |
| 5 | 2.000 | 否定 |
| 6 | 1.306 | 否定 |
| 7 | 1.227 | 否定 |
| 8 | 1.431 | 否定 |
11个主场景变体全部低于6；232个已加载角色裁片中50个低于6，182个达到尺寸门槛。
这只审计尺寸密度，不证明原图真实细节、用户认可或落脚配准。装饰、动态纹理及设备降级分支尚未全审。
完整裁片清单与来源：verification-current/resolution/report.json；重跑：pc-runtime/electron.exe tools/audit-resolution.cjs。
素材尚未替换。第3关水流动态和第5关遮罩材质仍须实作及实际流程验证。

## 本聊天世界执行修复候选（2026-12-03）
原生缓存行转换、模拟时碰撞记录、扫描行缓存恢复及快照校验已修复；世界执行仍未接默认入口。
135组碰撞/八份原窗口47877帧/8类挂起调用继续及旧浏览器转换检查通过。
实际候选入口第一关1200帧、第七关2000帧只读/绘制/存读档通过；实战全程与炮台首发尚未验收。
源码与精简证据：docs/CARD-02-REPAIR.md、verification-current/world-repair/report.json。
本次用户明确按全天队列继续：第2/3/4关原比例加侧边装饰，旧跨聊天范围问题不再阻塞该队列。

## 高清素材Git策略（2026-12-03）
已安装：7048个生产素材文件已从当前Git树取消跟踪，本地SHA256全部不变；后续由.gitignore排除。
代码、素材清单和碰撞数据继续跟踪；旧历史未重写、远端未推送。见docs/ASSETS-LOCAL.md。

## 本轮第2卡核验
状态：候选。生成器合法查询恢复校验已修复；9类CPU挂起继续和非法坐标原子拒绝通过。
1/5/6/7/8关原比例逐帧RAM摘要与原生一致并过关；宽屏五关均耗尽生命，未通过。
首发采样仅第1关type4/7有记录（原生6座、宽屏4座），完整距离核验未通过。
证据：verification-current/combat-routes/report.json、verification-current/world-repair/generator-save-report.json。

## 第3卡射程候选
状态：候选。设置中“原版屏宽射程与淡出”默认关闭，仅横向宽屏生效。
256单位最大位移、末32单位渐隐；保留原ROM更早的命中/寿命退场，原比例不应用。
五武器×10方向×源/转换版本共100组通过，相机锚点、挂起恢复和非法快照拒绝通过。
固定入口1500帧回放采到33个渐隐帧，真实扩展绘制和只读检查通过；截图见REVIEW_QUEUE。
八关实战、五武器真实拾取/连发/激光链及中央原版回退姿态仍待审，不能视为第3卡完成。

## 本次第2卡复核
状态：候选。四文件旧改动已在d209876保存并保留。352例宽视口9差异；隔离原窗口转换后7差异，未修复。五关原比例与原生逐帧RAM一致且过关，宽屏五关耗尽生命。已记BLOCKERS，转第6卡。

## 第6卡遮罩候选
状态：候选。pc-app/snow-mask.js默认关闭；art/snow-mask-candidate地形6倍密度、遮罩alpha差异0，独立树9个原版锚点、帧驱动摇摆/飘雪候选。原比例第5关8143帧过关，暂停冻结、开关回退、绘制只读及GPU检查通过。宽屏树与角色显示缺口两次未消除，见BLOCKERS；背景密度及视觉认可仍未通过。魂2工具已复制适配至tools/hd-kit。

## 第7卡扩展实测
状态：候选。细节单材质543×362/136×91=3.978，否定尺寸验收。第3关1200帧3047水面像素时间变化/暂停冻结/只读/GPU检查通过；设备分支见details-audit。雪地树显示已在审计中定位修复，角色叠层仍未通过。第3关岩石新材质四候选生成中。

## 第3关地形材质替换候选
状态：候选。pc-app/rock-material.js默认关闭，四种新岩石材质627×627/64=9.796875。第3关5489帧原比例过关，遮罩外画面差异0、开关回退、暂停冻结、绘制只读、GPU零错误。背景仍旧低密度，不能把局部地形替换当全场景达到1440p。继续能源/机库金属与异形材质候选。

## 第6/7关金属地形候选
状态：候选。pc-app/rock-material.js增加能源/机库金属材质开关，默认关闭。四材质密度9.796875、平铺通过；第6关5953帧、第7关6611帧原比例过关，遮罩外差异0、关闭回退/暂停/只读/GPU通过。宽屏叠层缺口仍在，背景未替换。继续第8关异形材质。
