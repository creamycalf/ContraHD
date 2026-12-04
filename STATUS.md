# 当前状态
更新：2026-12-04
八关基础高清已安装；保留PC v075 / 手机v076 / 试玩v081。当前做宽屏与1440p素材提升。
默认入口npm run dev → /pc-app/ → preview.html；fullWorldSimulation=false。
当前全天队列：F:/aiworkspace/codexworkspace/rea/FCHD/ContraHD/CODEX_全天任务_魂1_2026-12-03.md。
不因上下文变长停下；读AGENTS、STATUS、NEXT后继续。规则、生命例外、旧档/包/密钥约束见AGENTS。

## 队列
| 卡 | 状态 | 当前结果与证据 |
|---|---|---|
| 0 收尾 | 已安装 | 固定入口与五组检查，docs/CARD-00-CLOSE.md |
| 1 文档 | 已安装 | AGENTS、ENTRY_FILES、archive/MOVES.json |
| 2 宽屏敌人 | 候选 | 352例宽视口9差异；原窗口转换隔离后7差异。1/5/6/7/8原比例逐帧RAM一致且过关，宽屏五关耗尽生命。docs/CARD-02-AI.md、BLOCKERS |
| 3 子弹射程 | 候选 | 256单位/末32渐隐，100组武器检查及1500帧33个渐隐采样通过；实战武器与中央回退仍待审。默认关闭 |
| 4 第2/3/4关 | 候选 | projection-sides.js，24组模式检查通过，默认关闭。REVIEW_QUEUE |
| 5 Boss/单双人 | 未开始 | 完整流程依赖第2卡；world-space-v088.js |
| 6 雪地 | 候选 | 遮罩地形密度6、alpha差异0；第5关原比例8143帧过关。树显示已修复，宽屏角色叠层/背景密度仍不足。默认关闭，CARD-06-SNOW |
| 7 素材审计/替换 | 候选 | 11场景变体尺寸不足；312加载裁片中58不足。五关地形及4个角色裁片已有默认关闭候选，下表列证据 |
| 8 打包 | 未开始 | 必须用户确认；当前验收未齐，不推送或自动打正式包 |

四个旧现场源码已由d209876保存，确认有用后保留；本次接手时git已跟踪文件干净。
第2卡修复与对照：26af872；第6卡：fb016ad；后续提交见git log。没有修改玩法RAM伪造过关。

## 逐关（已安装表示源码接入，非验收）
| 关 | 地形 | 背景 | 装饰 | 敌人 | Boss | 动态 | 宽屏 |
|---|---|---|---|---|---|---|---|
| 1 丛林 | 已安装 T1 | 已安装 B1 | 已安装 B1 | 已安装 E | 已安装 S | 已安装 D | 候选 W |
| 2 基地 | 已安装 T | 已安装 B | 已安装 B | 已安装 E | 已安装 S | 已安装 D | 候选 W |
| 3 瀑布 | 已安装 T | 已安装 B | 已安装 B | 已安装 E | 已安装 S | 已安装 D3 | 候选 W |
| 4 基地 | 已安装 T | 已安装 B | 已安装 B | 已安装 E | 已安装 S | 已安装 D | 候选 W |
| 5 雪原 | 已安装 T5；候选遮罩重做 | 已安装 B5 | 已安装 B5；候选独立树 | 已安装 E | 已安装 S | 已安装 D | 候选 W |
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


## 当前材质候选（均默认关闭）
源码pc-app/rock-material.js、snow-mask.js；素材只存本地，不覆盖正式素材。
| 关 | 源密度 | 原比例输入路线 | 证据目录verification-current/ |
|---|---|---|---|
| 1 丛林 | 9.796875 | 4560帧过关，遮罩外差异0；远景原像素打包，Boss损坏区不替换 | jungle-material-stage-1 |
| 3 瀑布 | 9.796875 | 5489帧过关，遮罩外差异0 | rock-material-stage-3、waterfall-rock |
| 5 雪地 | 6 | 8143帧过关，地形遮罩alpha差异0 | snow-mask |
| 6 能源 | 9.796875 | 5953帧过关，遮罩外差异0 | metal-material-stage-6 |
| 7 机库 | 9.796875 | 6611帧过关，遮罩外差异0 | metal-material-stage-7 |
| 8 异形 | 9.796875 | 6306帧过关，遮罩外差异0 | organic-material-stage-8 |
每类材质4候选，原稿/提示词/裁片位于art/*-material-candidate及art/snow-mask-candidate；REVIEW_QUEUE包含对比与实机图。
纹理平铺、绘制只读、关闭恢复原图、暂停冻结、GPU检查通过；宽屏战斗与用户视觉认可仍未通过。
雪地GPU纹理上限不足时保留旧效果。工具tools/hd-kit来自魂2并作本工程适配；art-gate的needs-evidence不算通过。

## 当前角色候选（默认关闭）
入口actor-density.js，清单art/actor-density-candidate/player-manifest.json；原生姿态键/OAM目标框/动画时钟不变。
| main-player index | 原密度→候选密度 | 第5关真实路线出现帧数 |
|---|---|---|
| 4 向上瞄准 | 5.689→12.844 | 27 |
| 5 向上瞄准 | 5.682→12.818 | 112 |
| 8 斜上瞄准 | 5.857→16.286 | 185 |
| 9 斜上跑步 | 5.971→16.794 | 49 |
| 14 斜下跑步 | 5.914→16.143 | 107 |
五姿态联合8143帧原比例过关、绘制只读、恢复原图/GPU通过。第1关优先playerCampaign不一定使用这些fallback裁片。
尺寸失败58个中17个已有候选，41个待替换；index31两轮图稿保留但真实姿态未采到、未接运行清单；base-player/0已接候选，base-player/1已接候选，base-player/2已接候选，base-player/3已接候选，base-player/4已接候选，下一项base-player/7。CARD-07-ACTORS、player-density/*含逐项证据。

## 分辨率/动态实测
默认11个主场景变体全部低于6：第1关1.306，第2/4关2.064（Boss房5.059），第3关1.510，第5关2，第6关1.306，第7关1.227，第8关1.431。
候选只替换局部地形，不表示旧背景/整个场景已达标。旧232裁片/50失败是旧范围，加入优先主角与combat池后为312/58。
完整报告verification-current/resolution/report.json；失败清单art/actor-density-candidate/all-plan.json，9个旧main-player计划为player-plan.json。
细节图集每材质543×362，采样136×91，密度3.978；远景视差最弱方向仍待审。
第3关第1200帧采到3047水面像素：时间推进变化、同时间冻结、核心只读、GPU检查通过；不等于全程/全设备验收。
设备尺寸分支及瀑布证据verification-current/details-audit；重跑tools/audit-details-browser.cjs、audit-resolution.cjs。
世界执行已有135组碰撞、八份原窗口47877帧及9类挂起继续检查通过；不能抵消第2卡实战与AI差异。

## 保留与接续
八关旧素材文件索引见上表；雪地refined-00～10落脚最大偏移23，否定直接安装。
7048生产素材已从当前Git取消跟踪，本地哈希不变；后续图片/音频仅本地，代码/清单/碰撞数据继续跟踪。ASSETS-LOCAL.md。
所有待看效果记REVIEW_QUEUE、默认关闭；不等待审看停工。两次失败记BLOCKERS，继续不依赖卡。
当前精确下一项见docs/NEXT.md；不读改实际玩家档、不覆盖正式素材/旧包、不暴露凭据。

角色实际使用审计：八关原比例输入路线均过关，只记录裁片使用，不是连续战役或宽屏验收。pose-usage/report.json与failed-player-usage.json；未采到index31/11/21/23，不据加载状态算已显示。

基地背向base-player/0：原密度4.711→12.844；原19×45目标框与CHR/OAM键不变。第2/4关4695/6120帧路线过关，实际出现1338/1701帧；开关恢复、只读、GPU通过，默认关闭。完整证据base-density-stage-2/4。

基地base-player/1：原5.175→候选15.1，原18×40目标不变；第2/4关真实出现73/149帧，两路线过关。默认关闭，源哈希附回放报告。

基地base-player/2：原4.829→候选14.439，原20×41目标不变；第2/4关真实出现72/137帧并过关，默认关闭。

基地base-player/3：原4.625→候选13.75，原16×43目标不变；第2/4关真实68/124帧，两路线过关，默认关闭。

基地base-player/4：原5.281→候选17.75，原24×32目标不变；第2/4关真实17/78帧，过关/只读/开关原生状态不变/恢复原图/GPU通过。base-player/5、6在既有八关路线未出现，保留待测，先做已出现的7、8。

基地base-player/7：四候选中下排彩边否定，选上排左图13.947密度；原19×40框不变。第2/4关235/376帧实际出现，联合路线/只读/回退/GPU通过，默认关闭；下一项base8。

基地base-player/8：原5.474→候选14，原19×39目标不变；第2/4关439/703帧实际出现，联合路线/只读/回退/GPU通过，默认关闭。下一项第1关优先池：stage1-player/23与已生成main14形状键完全相同，可复用同姿态候选后实测。

第1关优先池复用：stage1-player/23与main14、stage1-player/17与main4的形状键/同图集格/目标尺寸完全一致；复用同候选，第1关路线23实际19帧并过关，普通UP+FIRE输入17实际159帧。其他未采到复用项不接入。优先数组恢复与原生只读检查通过，默认关闭。

敌人使用审计：八条独立原比例路线过关，统计实体2～25的实际匹配裁片（不是宽屏/连续战役验收）。最高低密度项soldiers-0/8跨五关813敌人帧次；敌人替换计划art/actor-density-candidate/enemy-plan.json，证据enemy-pose-usage/report.json。

敌人士兵soldiers-0/8：原5.8125→候选15.625，原16×32部件/目标框保持。第1/5关112/123敌人帧次实际出现，两原比例路线过关、只读/回退/GPU通过。开关改名“高清角色姿态（候选）”，默认关闭，下一项base-hall-0/9。

基地胶囊base-hall-0/9：原5.818→候选17.545，原24×11/部件键/时钟保持。第2/4关196/415敌人帧次实际出现，两路线过关且逐帧2KB RAM摘要与原生核心一致；回退/只读/GPU通过，默认关闭。

基地绿兵base-hall-0/2：原5.933→候选19.8，原15×24/部件键不变；第2/4关224/166敌人帧次，两路线过关且逐帧2KB RAM摘要原生一致，回退/只读/GPU通过。默认关闭。
