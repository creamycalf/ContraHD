# 第一关 r6/r9 试玩接入（2026-12-12）

已安装到现有“新版美术（试玩，可切回原版）”开关。运行 npm run dev，打开 /pc-app/，在设置中开启新版美术后进入第一关。

从 r6 生成原稿直接按分段锚点校准，关底环境使用 r9，四行图集3840×3840、切为四张≤2048贴图。此尺寸是运行采样网格，源图细节密度不一，不宣称已达到4.5倍清晰度验收。原图、正式素材及已有未提交修改保留。

机关邻域采用原有清除机关底板与完整图，避免画稿自带箱体和原生机关重复。堡垒从世界x3200起保留原有完好/清除/摧毁配套图；r9堡垒材质尚未配齐三态，不作为已接入。

实菜单、普通按键到Boss，零状态恢复；16:9/21:9开头、桥、中段、关底截图见 verification-current/stage1-r6-final。检查只覆盖贴图选择、GL错误与旧美术恢复；不是通关、手机真机或性能验收。截图仍见部分树冠附近的矩形背景及新旧关底交界，保留为试玩候选待继续修正，不视为美术验收通过，不出正式包。

工具：tools/prepare-stage1-r6-runtime.py；tools/check-stage1-r6.cjs。后续先修树冠背景交界，再做堡垒三态统一。

# 待用户看 · 第1关关底草地与 Boss

[调整后画稿](../art/stage1-layered-redraw/boss-grass-r9/candidate.png) · [调整前画稿](../art/stage1-layered-redraw/boss-grass-r9/source-before.png)

草台和地面草带的荧光黄绿已减弱，两个代表区域平均亮度分别约降16%和17%。Boss 的长锈痕和大片掉漆已收敛，接缝与格栅仍有积垢，深蓝漆面和红色弱点清晰。画稿为1448×1086，天空也有少量生成色差，待审后再校准关底素材的轮廓和落脚线。

整关 r6 拼图已保存在本地，仍待几何校准及实机三处截图。关底本次只交美术样片。

# 待用户看：雪地进关与连续操作样片

[实际菜单进关10秒视频](../video/loading-compositor-current/entry-current-10s.mp4) · [游戏截图](../video/loading-compositor-current/stage5-current.png)。普通控制器输入，未恢复或注入原生状态；加载期三次合成预热的原生帧保持663不变。视频仅看效果，性能使用另一轮无录制的120秒测量。

加载页维持近乎不透明但允许合成器预热下层画面，并在加载完成后才允许性能工具开始计时。此前仅等booting=false可能在初始存档/最后预热未结束时提前开始；原48格保留为历史，不据此更新为当前通过。

雪地720p真宽屏新入口120秒：4次>33ms、最长59.8ms、无>100ms，**仍未达≤3的标准**。报告loading-ready-stage5-wide/report.json；不反复整轮复测碰运气，不出Release。美术保真高清仍受阻，用户原图未被替换。

# 待用户看：基地顶边色带来源核对

[第2关顶边对比与放大](../verification-current/rooms-hud-seam/stage2-comparison.jpg) · [第4关顶边](../verification-current/rooms-hud-seam/stage4-comparison.jpg) · [原始基地画稿顶边](../verification-current/rooms-hud-seam/source-art-top.png)。第2关绿色斜纹直接来自原始金属屋顶画稿，不是丛林旧图块。尝试扩展HUD背景回退未改变该条纹，代码已撤回，不保留无效修改；不把画稿已有纹理误报为修好的接缝。

# 待用户看：基地纵深入场与瀑布关士兵入场

[第2关纵深跑出的敌人](../verification-current/enemy-entry-depth/stage2-stretch.png) · [第4关纵深跑出的敌人](../verification-current/enemy-entry-depth/stage4-stretch.png) · [第3关顶部入场](../verification-current/enemy-entry-stage3-soldier-pair/stage3-stretch.png) · [24个原生帧后进入画内](../verification-current/enemy-entry-stage3-soldier-pair/stage3-stretch-later.png)。第3关只重播此前从实际菜单记录的控制器按键，没有恢复或注入游戏状态；已排除落石和道具误选。

第2/4关截图反映原版纵深入口，不是水平屏边验收；第3关入场时位于物理屏幕顶边，画外部分自然不可见，进入画内后完整。当前仅是这些位置和姿态的画面复核，不当八关全程连续性已过。

# 待用户看：第7、8关敌人入场重新取景

[第7关左边入场士兵](../verification-current/enemy-entry-filtered/stage7-wide.png) · [同帧拉伸](../verification-current/enemy-entry-filtered/stage7-stretch.png) · [第8关跨原窗口的异形](../verification-current/enemy-entry-filtered/stage8-wide.png) · [同帧拉伸](../verification-current/enemy-entry-filtered/stage8-stretch.png)。这次按原生姿态来源筛选士兵/异形，实际菜单、普通按键、不注入对象状态。第8关怪物原窗口坐标x236、宽24，已跨256边界；真宽屏图里完整显示，并非道具冒充。

两关图已自审，入场对象可辨认，未见旧窗口切半；不是所有姿态/连续全程通过。记录在enemy-entry-filtered/report.json，图片均仅保留本地。

# 待用户看：真宽屏固定物件画布复用

[同一暂停画面的修前/修后](../verification-current/group-canvas-same-frame/compare-1100.jpg) · [另一个时刻](../verification-current/group-canvas-same-frame/compare-900.jpg)。实际练习菜单与普通按键到雪地；只复用固定物件离屏画布，不改外观或游戏状态。只做两帧针对性复核，不跑全量字节证明。

20秒诊断中该路径新建画布由116次降为1次；雪地720p真宽屏120秒仍6次>33ms，最长127.5ms，**性能未通过**。另发现爆炸绘制仍反复建画布，属于用户禁止改动的动效实现，未修改。原图局部增强仍改变石面和草叶形状，approved-r5候选不采用，保留指定原图。

## 原图保真高清状态

两次原图增强都返回1330×1182（原图1254×1115），未达到要求的2倍/4K，并改动了草叶和岩石细部；均不合格、不接入。保留用户原图为唯一画法依据，停止在同一生成路线反复改画冒充超分。

# 当前美术依据：用户上传原图，保留画法只做高清增强

用户明确要求恢复之前更清楚、更亮的画法；以[本次用户指定原图](../art/stage1-layered-redraw/approved-r4/user-approved-source.png)为准，保留原质感、明暗、色调和构图，只提升高清细节。segments-r2塑料稿与segments-r3偏暗粗糙方向均停止采用，下面相关候选仅作历史。当前先做原图高清增强样片，不接入游戏。

## 性能与敌人入场复核进度

[48格性能表](PERF_EVENING_MATRIX.md)：三模式×720p/1080p×八关各120秒已完成，33格通过、15格未过。未把失败格删掉或缩短测试；exe十分钟正在独立内部副本中测试。

[八关当前复核画面](../verification-current/evening-enemy-entry/contact.jpg)：实际练习菜单和普通按键，保留拉伸/真宽屏各一张。**不能算八关敌人入场验收通过**：第2/3/4关没有捕获屏边入场，第7/8关选中的边缘对象包括道具，并非士兵。第1/5/6关的敌人边缘候选已出；还要逐张看跨原窗口是否完整，不拿对象坐标检测替代视觉验收。

# 待用户看：重新生成的粗粝材质方向

![新版开头材质样片](../art/stage1-layered-redraw/segments-r3/segment01-material.png)

用户否定的segments-r2整套停止采用。新版首段增加风化灰岩的裂隙/颗粒与自然草叶，降低塑料般高反光；这是材质样片，尚未完成碰撞校准、去冠分层和全关重画，未放大接入。

# 用户已否定：七段夜景稿塑料感严重，停止采用

整套segments-r2画稿作废保留，不接入、不放大。用户要求恢复之前的质感并重新生成；下一轮先重画开头的材质方向，采用粗粝哑光灰岩、自然草叶、低反光夜景，消除光滑塑料轮廓和重复亮边。下方旧候选仅作历史记录，不能再作为待批准成果。

# 待用户看：第1关七段夜景初稿与当前子弹（2026-12-10 晚）

![整关候选缩略长图](../art/stage1-layered-redraw/segments-r2/complete-native-candidate.png)

七段按两屏核心、左右64原生像素重叠生成，原始图和各段原版布局均保留；这是3328×240原生候选，未接入、未做高清放大。**尚不满足批准接入条件**：第二座桥衔接不完整，部分平台顶边未校准到≤1像素，树冠支点自动提名需核对。开头/桥/关底新图游戏截图尚未齐，不拿旧图或离线裁图替代。

[无树冠底板](../art/stage1-layered-redraw/segments-r2/baseplate-stitched-candidate.png) · [逐棵树冠及支点清单](../art/stage1-layered-redraw/segments-r2/layers.json) · [水面遮罩候选](../art/stage1-layered-redraw/segments-r2/water-mask-native-candidate.png)。底板+清单内101棵RGBA树冠叠回完整候选，像素差异0；这是素材合成检查，不代表平台或水面位置已通过。水面遮罩取原版范围，新画稿仍须校准。

![当前八关默认弹](../verification-current/evening-current-shots/contact.jpg)

以上为本轮Claude入口的实际练习菜单默认武器截图，15像素亮核心/描边/光晕保持，八关复拍无脚本错误。供用户看清晰度，不替代五武器命中验证。

第3关完整图面预热：1080p拉伸两分钟由5次>33ms/最长110.1ms，变为2次/76.3ms，无>100ms，该格通过；[定位表](PERF_EVENING_20261210.md)。48格正在串行测试，exe尚未测。打包三份Claude资源已纳入，未改preview.html、fx-claude.js、art/fx-claude及其他动效实现。关底沿用默认拉伸，样片保留。

---

## 待用户看：第1关底板首轮否定稿（2026-12-10）

[查看生成原稿](../art/stage1-layered-redraw/baseplate-rejected-r1.png)。第二次调用已返回图片，但尺寸1476×1065且带大面积上下白边，原生3328×240目标未达；地形/落脚线未校准。保留为否定稿，不接入、不放大、不请求以它批准高清。逐棵透明树冠、支点、水面遮罩及叠回一致验证尚未完成。旧画稿展开仅作构图参考，也未经碰撞线验证。

# 待用户看：新分工后的画面复核（2026-12-10）

最高依据：任务文件末尾“2026-12-10 新分工”和“2026-12-10 动效范围定稿”。第1/3/5/6关环境动效程序全部由审查方负责；Codex不再修改相关实现。入口已关闭两种已接树冠候选，河流、瀑布保持原状。下方历史动效样片均不代表当前启用或用户认可。

- 子弹：[第1关](../verification-current/division-handoff-shots/stage1-stretch.png)，[第5关](../verification-current/division-handoff-shots/stage5-stretch.png)，[八关复拍记录](../verification-current/division-handoff-shots/report.json)。本轮复拍，默认弹沿用15像素版本；不是五武器或全程验收。
- 拉伸：[八关三比例已有对比](../verification-current/seven-scene-fill21/stretch-contact.jpg)。历史候选，仍待运动、脚底和命中复核。
- 被切：[雪地炮手已有修后图](../verification-current/seven-snow-complete-r2/after-140.png)。历史局部结果，全程连续性未通过。
- 第1关重画：[3328×240整关布局参考](../art/stage1-layered-redraw/layout-guide-native.png)。这是从旧画稿展开的布局参考，**不是新画稿**。生图工具连接失败，本轮没有生成新底板、透明树冠或水面遮罩；没有放大或接入。

第1关分层交付要求：同尺寸无前景树冠底板、每棵树冠RGBA及世界位置/树干顶端支点、水面黑白遮罩；整图由这些层合成，交付时仅对这一素材合成做逐像素核对。先确认原生整关构图，再做高清。六项修复尚未全部完成，不出Release。

---

## 待用户看：第3关加载后进入12秒（2026-12-10）

已在加载遮挡期间准备整关画稿、三个Boss状态的GPU纹理、原底图、瀑布256×2160遮罩与1024×1536水流贴图，初始存档也在解锁输入前写完。加载准备期间原生帧645不变，GL0，四张画稿纹理缓存保留复用。下方是实际练习菜单进入后正常按键，不是种子截图。

![第三关实际菜单入关12秒](../video/stage3-preload-after-r2/entry-12s.mp4)

**卡顿尚未解决**：两次短录浏览器观察仍有163.2ms/204.9ms长间隔；不能当exe性能通过。预热并未证明根因已消失，失败保留并记BLOCKERS，停止同一处重复测。新增缓存退出关卡会释放；最终显存/内存趋势仍需测。

## 待用户看：清晰首块树冠10秒素材样片（2026-12-10）

只取清晰r0-c0原图的RGB，完整叶冠刚性摆动，草地/平台不动。先给看运动方向，未接游戏入口；不是全关高清恢复，也不是实战动态验收。透明提取生成稿改变了尺寸位置，未采用；v1高光破洞失败保留，v2修正局部alpha。右侧暗叶边缘仍需在游戏中核对。

![第一块完整素材10秒](../video/clear-first-crown-v2/full-10s.mp4)

![树冠局部10秒](../video/clear-first-crown-v2/zoom-10s.mp4)

## 待用户看：默认子弹加大一档（2026-12-10）

默认圆弹主体在720p由约10.5像素增到15像素，亮核心、暗描边与淡辉光；八关已从实际菜单淡入后点射重拍，补掉原r3空图。这里只先给看效果，不重复跑全量一致性。原生速度、射程和判定未改，原范围淡出仍保留。

![第1关15像素默认弹](../verification-current/seven-default-shot-15px/stage1-stretch.png)

![八关默认弹可见效果](../verification-current/seven-default-shot-15px/eight-stage-visible.jpg)

## 待用户看：第1关变糊、偏橙的来源与效果对比（2026-12-10）

当前第1关直接回退到v038的1254×1254整张旧图，4320候选没有加载。12-08 17:11的897bf71加入整关回退；12-09 16:48的8d1eca6把旧细节层关闭，其中去暖色和灰岩处理也一起关闭，所以偏橙。拉伸把原256窗口铺满，比真宽屏更暴露原图分辨率不足。

下面是同一历史输入1400帧、世界1302位置的四种拉伸效果；不是实战验收。左上当前，右上只还原灰岩色调，左下旧纹理观感参考（未采用），右下4320候选。右下该位置只是插值放大，不能当新增高清细节。原4320候选只有r0-c0、r2-c3、r3-c1三个局部有新增细节，不能把整关说成都已高清。

![第1关可见对比](../verification-current/stage1-clarity-visible-r2/visible-comparison.jpg)

[只还原灰岩色调：整屏](../verification-current/stage1-clarity-visible-r2/mineral-only-stretch.png) · [旧清楚观感参考：同模式](../verification-current/stage1-clarity-visible-r2/legacy-detail-stretch.png) · [真宽屏旧观感](../verification-current/stage1-clarity-visible-r2/legacy-detail-wide.png)。以上先供看效果，未据此放行任何七项门槛，未开旧整关树冠候选，未出Release。

## 2026-12-10 瀑布八高度检查（未整项通过）

实际菜单按键路线originY1920至434，未注入/恢复状态。八点绘制只读、前景人物不变、连续暂停重绘一致；首点离开相位后返回PNG有差异，两轮均保留失败，未据此放行。已改水流/河流按30Hz缓存相位绘制，126组隔离文件遮罩与相位分档回归通过。下面八幅已审，水体覆盖连续；全关到Boss和首点差异仍待处理。

![瀑布八高度](../verification-current/seven-waterfall-menu-height/height-contact.jpg)

## 2026-12-10 色差六位置复核

真实菜单同按键前后仅切换旧/新零通道调色，六位置RAM相同、绘制只读/GL0。已审：第1关深绿竖条消失；三处桥水画面未见原窗口硬色缝，但桥已不同程度自然破坏，尚不能替代用户完整桥身的精确对照。雪地旧窗口处、异形关开场当前均无旧色块；这两处调色值本来就相同，不把它们归因于零通道修正。第8开场画稿位置与历史perf-v105-probe4/stage8.png对应，时刻不同。八关全程审查仍未齐，色差门槛未放行。

![六位置局部前后比较](../verification-current/seven-feedback-colors-menu/contact.jpg)

## 2026-12-10 第6关实际菜单到Boss（真宽屏输入）

真宽屏按键影片重播到Boss，零实战状态恢复；原生99总生命开局，结束79总生命。图为到达位置冻结后切场景拉伸，同一帧16:9/21:9各三图，已审，没有把此结果算作默认拉伸整条路线。第5关两种模式旧影片重播失败，停止重试。

![第6关三个位置](../verification-current/seven-menu-success-replay-wide/stage6-contact.jpg)

## 2026-12-10 默认子弹八关补拍

从真实练习菜单进入，等待淡入后松开/按下射击，捕获原生默认弹；三模式24图均绘制只读/GL0。已审下面八关拉伸图，亮核心在各关底色可辨。另修长条弹被尺寸条件漏掉、加强层不跟范围淡出的缺陷；9例隔离呈现回归通过，不算五武器实际获取/命中通过。

![八关默认子弹](../verification-current/seven-default-shot-pulses/contact.jpg)

## 2026-12-10 雪地炮手切半局部修复

原因：跨原256窗口的同一炮手，用窗口内部分OAM和窗口外整姿态分两遍画，裁掉炮架。改为已知完整姿态跨边界时仅由世界层整组画一次；不改AI或状态。六时刻同菜单同按键RAM相同，绘制只读/GL0，逐图已审。原比例/拉伸路径不启用该世界替换。其余对象、全关路线仍待验收。

![左修前右修后，六相邻时刻](../verification-current/seven-snow-complete/edge-contact.jpg)

## 2026-12-10 比例范围复核（局部通过，非交付）

全8关16:9/16:10/21:9三模式72次实际菜单开场采样，冻结绘制不改原生状态，GL0。已逐张审24张拉伸图，三比例铺满；32:9只在21:9内容外渐暗。人物尺寸保持，仍需全程运动/贴墙/命中验收。

![八关三比例拉伸](../verification-current/seven-scene-fill21/stretch-contact.jpg)

雪地炮手复审发现旧窗口边缘仍切身体，此前NEXT“完整”判断撤回，七项门槛维持未通过。

# 关底深绿矩形：零通道调色修正

实际元数据确认该区为整幅原画前景（cat5），不是旧图块回退；当前/参考NES调色板的蓝色都为0，旧归一化却输出蓝色系数0，把整块高清森林的蓝色清掉。已改为“参考通道无能量时保持中性1”，不改原生调色板、AI、碰撞或破坏时序。

[同帧修前](../verification-current/seven-palette-channels/intact-3211-before.png) · [修后](../verification-current/seven-palette-channels/intact-3211-after.png) · [自然损伤后](../verification-current/seven-palette-channels/damaged-3391-after.png) · [CPU一致/只读检查](../verification-current/seven-palette-channels/report.json) · [真实练习菜单修后](../verification-current/seven-fortress-zero-channel/fortress-current.png)。这处深绿竖条已消除；其余三处用户位置和全8关仍须自审，不把局部修复当作色差整项通过。

第2/4关已从实际练习菜单按键到关底，各补16:9/21:9三处图及真实飞弹，见seven-live-base-current；第3关在进度1788的安全跳跃窗口停滞，已按无进展规则停止该路线并继续5/7/6。未出Release。
# 原画树冠第一段已接入候选（七项仍未全过）

[实际运行10秒原尺寸](../video/seven-live-canopy-v4/canopy-full-10s.mp4) · [局部放大10秒](../video/seven-live-canopy-v4/canopy-zoom-10s-r2.mp4) · [三模式检查](../verification-current/seven-live-canopy-r2/report-corrected.json)。从真实练习菜单用记录按键到第一段树林，零实战恢复；随后实际运行660原生帧，GL0、未暂停。视频均10.000秒。

使用内置image_gen从原画提取原有整冠组，保存为art/v106-development/generated/palm-original-crowns-alpha-v4.png；底板与树冠放在人物后面，整组刚性转动，4.8秒周期、叶尖上限2原生像素。三模式暂停/相位重画/人物层不变检查通过；草地、岩石不做UV取样位移。提示与原始生成路径见art/v106-development/canopy-rigid-sample-v4.json。

**目前仅覆盖世界x1362～1558的第一段高树冠**，不算整关树冠或动态整项通过。其它树林、河流/瀑布全程视觉检查和最终48格性能还要继续。内部exe资源清单与运行指纹现在包含动效PNG/JSON，防止只更新代码却漏带动效，或更换素材后沿用旧性能证据。
# 机械部件保持原形的候选修复

雪地车体（车身/轮子/炮管同锚点）、UFO组合、异形心脏及其附件、32px活动机关，已改为原尺寸整组平移；背景仍拉伸。透明层左右各补128原生像素空间，避免先在256窗口裁半再映射到画面中间；拉伸分支同时取消不用的GPU→2D整幅回读。

[15个几何边缘用例和15个原生路线显示采样](../verification-current/seven-mechanism-projection/report.json)通过尺寸/只读/GL检查，[车体与心脏局部图](../verification-current/seven-mechanism-projection/contact.jpg)已自审。UFO本次选中状态处于原生淡出，完整可见姿态仍需补拍；未作为八关脚底/命中/电网或用户雪地截图4同位置验收。
# 七项修订继续，尚未达到交付门槛

第1关天空顶部重复树叶条已定位：原生HUD首16行没有场景记录，被错误送入旧活动图块图集。横向关改为连续原画，HUD仍独立绘制；第1/5/6/7/8关均从真实练习菜单进入，同帧修前/修后GPU背景、最终画面见[五关总览](../verification-current/seven-hud-sky-menu/contact.jpg)及[只读/GL检查](../verification-current/seven-hud-sky-menu/report.json)。该局部通过，不等于全部色差或八关通过。

河流/瀑布126组隔离模块检查：三模式、全地图不同裁窗，文件遮罩外绘制0、相同冻结相位差异0，有水处相位变化可见。读取画布固定软件读回，避免反复getImageData触发GPU转CPU造成低alpha舍入差异；不是全关实战或自动美术认可。见[报告](../verification-current/seven-water-boundaries/report.json)。[河流10秒](../video/seven-river-full-mask-sample/stage1-tree-river-10s.mp4)、[局部](../video/seven-river-full-mask-sample/stage1-river-zoom-10s.mp4)及[瀑布10秒](../video/seven-waterfall-full-mask-sample/stage3-waterfall-10s.mp4)、[局部](../video/seven-waterfall-full-mask-sample/stage3-waterfall-zoom-10s.mp4)均是开场候选样片，树冠仍未安装，动态整项未过。

性能仍失败：fb1cedd小范围哈希复用后，1080p拉伸第4关120秒，绘制均值9.726ms且无>33ms绘制，但呈现21次>33ms，最长77.8ms。没有新Release。接下来检查每帧无效二值哈希生成、实际exe分辨率及呈现停顿。
# 树冠刚性摆动一屏样片（尚未接入）

[原尺寸10秒](../video/seven-canopy-sample/canopy-full-10s.mp4) · [局部10秒](../video/seven-canopy-sample/canopy-zoom-10s.mp4) · [静态构图](../verification-current/seven-canopy-sample/phase-0.png) · [边界保护检查](../verification-current/seven-canopy-sample/report.json)。调用者提供帧相位的离线美术样片，不是实战或已安装证明。

完整透明树冠整块旋转，周期3.8～5.7秒、叶尖上限2原生像素；相同相位重绘一致，变化未越出允许背景区，平台/岩石区变化0。自审仍有锐度和偏黄色差，保持候选，未接游戏、未过七项门槛。新底图及树冠由内置image_gen生成，保留原稿，路径及最终提示见art/v106-development/canopy-rigid-sample.json与canopy-alpha-review.json。

# 五星修订候选样片（七项未过，禁止Release）

- 人物整块锚点＋兼容绘制路径已修，八关48同帧图重拍；仍需逐关脚底/命中/部件自审。
- [雪地六位置前后对照](../verification-current/seven-snow-edge/report.json)：真实菜单、相同按键，核心状态相同；采样士兵完整，尚未精确复现用户切半帧，不算第3项全过。
- [首屏左瀑布原尺寸10秒](../video/seven-waterfall-sample/stage3-waterfall-10s.mp4) · [局部10秒](../video/seven-waterfall-sample/stage3-waterfall-zoom-10s.mp4) · [遮罩叠图](../verification-current/canopy-alpha-review/water-mask-overlay.jpg)。只是首处文件遮罩＋双速水流＋落点白沫候选，全关/水雾尚缺。
- [完整树冠实际透明叠图](../verification-current/canopy-alpha-review/canopy-on-night.jpg)：内置image_gen生成与去背景编辑，保存art/v106-development/generated/palm-crown-alpha-v2.png，提示及审查见art/v106-development/canopy-alpha-review.json；尚未安装或录摆动样片。
- 性能1080p拉伸第4关120秒仍失败，26次>33ms、最长88.6ms；三模式/两分辨率/八关矩阵及exe十分钟未过，不能交付。

# 五星七项：当前禁止Release

2026-12-09 以任务末尾五星和补第7项为准，七项均未自验收通过。旧包早于这轮反馈，不计可交付。本轮交付必须完成三种动态，不能再用静态回退通过；性能必须三模式×两档分辨率×八关各120秒，并通过内部exe十分钟内存/显存检查。门槛见SEVEN_GATES.json；打包程序已拒绝用历史报告放行。

# 当前修订验收未通过

GPU直显已接，但拉伸性能仍未达标（第4关最近120秒25次呈现>33ms）；状态等价检查第8关末尾384字节差异正在查，撤下新哈希缓存后差异相同，需核对该采样是否已跨关。不能使用下面旧Release记录代替本轮验收。当前不打新包。

# 第1关关底：原画部件延伸方向草稿（未接入）

只做第1关一屏，使用当前v038关底原画墙板同比例拼接，草地到原边界结束，外侧是封闭墙；仍是背景草稿，尚未达到同帧实机验收，重复墙板及细节需继续改，不能据此称补图完成。

[16:9延伸草稿](../verification-current/stage1-end-sample/extension-v2-16x9.png) · [同背景拉伸](../verification-current/stage1-end-sample/stretch-v2-16x9.png) · [21:9延伸草稿](../verification-current/stage1-end-sample/extension-v2-21x9.png) · [同背景拉伸](../verification-current/stage1-end-sample/stretch-v2-21x9.png)。原始生成稿及否决首轮保留。

# 2026-12-09 四星顺序：拉伸样片，修订未交付

新增用户反馈仍未验收，下面旧Release记录仅作历史，不能代表本轮已过。

全八关三选一已接候选：默认场景拉伸，保留真宽屏、原比例；人物形状不拉伸，横向映射位置，背景最大拉伸限制及外侧渐暗已接。48张同帧两比例比较、脚本错误0、GL0、绘制不改核心状态。仍需脚底/命中/所有特效和运动专项自审，不能把此检查称为完整验收。

|关|16:9 原比例 / 拉伸 / 真宽屏|21:9 原比例 / 拉伸 / 真宽屏|
|---|---|---|
|1|[原比例](../verification-current/scene-stretch/stage1-16x9-original.png) · [拉伸](../verification-current/scene-stretch/stage1-16x9-stretch.png) · [真宽屏](../verification-current/scene-stretch/stage1-16x9-wide.png)|[原比例](../verification-current/scene-stretch/stage1-21x9-original.png) · [拉伸](../verification-current/scene-stretch/stage1-21x9-stretch.png) · [真宽屏](../verification-current/scene-stretch/stage1-21x9-wide.png)|
|2|[原比例](../verification-current/scene-stretch/stage2-16x9-original.png) · [拉伸](../verification-current/scene-stretch/stage2-16x9-stretch.png) · [真宽屏](../verification-current/scene-stretch/stage2-16x9-wide.png)|[原比例](../verification-current/scene-stretch/stage2-21x9-original.png) · [拉伸](../verification-current/scene-stretch/stage2-21x9-stretch.png) · [真宽屏](../verification-current/scene-stretch/stage2-21x9-wide.png)|
|3|[原比例](../verification-current/scene-stretch/stage3-16x9-original.png) · [拉伸](../verification-current/scene-stretch/stage3-16x9-stretch.png) · [真宽屏](../verification-current/scene-stretch/stage3-16x9-wide.png)|[原比例](../verification-current/scene-stretch/stage3-21x9-original.png) · [拉伸](../verification-current/scene-stretch/stage3-21x9-stretch.png) · [真宽屏](../verification-current/scene-stretch/stage3-21x9-wide.png)|
|4|[原比例](../verification-current/scene-stretch/stage4-16x9-original.png) · [拉伸](../verification-current/scene-stretch/stage4-16x9-stretch.png) · [真宽屏](../verification-current/scene-stretch/stage4-16x9-wide.png)|[原比例](../verification-current/scene-stretch/stage4-21x9-original.png) · [拉伸](../verification-current/scene-stretch/stage4-21x9-stretch.png) · [真宽屏](../verification-current/scene-stretch/stage4-21x9-wide.png)|
|5|[原比例](../verification-current/scene-stretch/stage5-16x9-original.png) · [拉伸](../verification-current/scene-stretch/stage5-16x9-stretch.png) · [真宽屏](../verification-current/scene-stretch/stage5-16x9-wide.png)|[原比例](../verification-current/scene-stretch/stage5-21x9-original.png) · [拉伸](../verification-current/scene-stretch/stage5-21x9-stretch.png) · [真宽屏](../verification-current/scene-stretch/stage5-21x9-wide.png)|
|6|[原比例](../verification-current/scene-stretch/stage6-16x9-original.png) · [拉伸](../verification-current/scene-stretch/stage6-16x9-stretch.png) · [真宽屏](../verification-current/scene-stretch/stage6-16x9-wide.png)|[原比例](../verification-current/scene-stretch/stage6-21x9-original.png) · [拉伸](../verification-current/scene-stretch/stage6-21x9-stretch.png) · [真宽屏](../verification-current/scene-stretch/stage6-21x9-wide.png)|
|7|[原比例](../verification-current/scene-stretch/stage7-16x9-original.png) · [拉伸](../verification-current/scene-stretch/stage7-16x9-stretch.png) · [真宽屏](../verification-current/scene-stretch/stage7-16x9-wide.png)|[原比例](../verification-current/scene-stretch/stage7-21x9-original.png) · [拉伸](../verification-current/scene-stretch/stage7-21x9-stretch.png) · [真宽屏](../verification-current/scene-stretch/stage7-21x9-wide.png)|
|8|[原比例](../verification-current/scene-stretch/stage8-16x9-original.png) · [拉伸](../verification-current/scene-stretch/stage8-16x9-stretch.png) · [真宽屏](../verification-current/scene-stretch/stage8-16x9-wide.png)|[原比例](../verification-current/scene-stretch/stage8-21x9-original.png) · [拉伸](../verification-current/scene-stretch/stage8-21x9-stretch.png) · [真宽屏](../verification-current/scene-stretch/stage8-21x9-wide.png)|

[第1关拉伸20秒](../video/scene-stretch-comparison/stage1-stretch-20s.mp4) · [第1关真宽屏20秒](../video/scene-stretch-comparison/stage1-wide-20s.mp4) · [第5关拉伸20秒](../video/scene-stretch-comparison/stage5-stretch-20s.mp4) · [第5关真宽屏20秒](../video/scene-stretch-comparison/stage5-wide-20s.mp4)。实际原生时钟和普通按键、分别开局，非完全同步录像；人物/跳跃/卷轴的观感供比较。

第1关关底第一轮原画部件拼接已自审否决（重复墙板、底部接缝），未接入，继续只做该关一屏。精灵裁切/消失、桥水分界、关底色块、子弹可见度、至少一项合格动态及修后性能仍在队列，尚未通过。

---

# v106-Release可交付PC版

2026-12-09：[运行exe](../dist/ContraHD-PC-v106-Release/ContraHD.exe) · [完整ZIP](../dist/ContraHD-PC-v106-Release-20261209.zip) · [交付验收](DELIVERY_v106.md)。旧包和玩家档保留，APK暂停，不推送。

- [x] A 八关各120秒：呈现>33ms为1/1/2/0/1/0/0/0，无>100ms、暂停、停帧，GL0；最终第6关门体补丁另补120秒也通过。
- [x] B 48张游戏图逐张自审：第1/8关整关原画稿，不混零散A图；第8关蓝矩形、第5关卡车蓝底、第6关门周围旧底已修。第6关保留整幅门体和内腔，不用碎片拼门。
- [x] C 第2/4关厚墙舱壁、第3关整段峡谷已接入，三种比例检查通过；中央原版活动范围不改。
- [x] D 按任务允许的回退执行：新树冠/河流/瀑布动态未做，保持静态原画；不装光晕、扭曲或噪声膜。三类原尺寸/局部视频均10秒；第2/4关原生电网保留。
- [x] E 八关真实练习菜单按键到Boss，实际状态恢复0；碰撞/敌人/五武器/死生回归、第2关Boss击破、自身存读档通过；自动比例和手动16:9/16:10保留。

[48图索引及SHA](V106_VISUAL_REVIEW.json) · [八关路线记录](../verification-current/v106-acceptance-final/report.json) · [玩法回归](V106_GAMEPLAY_REGRESSION.json) · [最终性能](PERF_V106_FINAL.json) · [实际exe16处](../verification-current/v106-exe/report.json) · [存包CRC/SHA](PC_V106_ARCHIVE_CHECK.json)。这些是八关独立选关验收，不宣称连续八关通关。

第8关蓝块[修前](../verification-current/v106-blue-square/before.png)/[修后](../verification-current/v106-blue-square/after.png)；第5关卡车及第6关门体最终图见交付文档逐关索引。

# 美术审看总览

## v104-PC自适应宽屏与贴图分割修复

[运行ContraHD.exe](../dist/ContraHD-PC-v104-Adaptive-Test/ContraHD.exe) · [独立PC测试ZIP](../dist/ContraHD-PC-v104-Adaptive-Test-20261208.zip)。独立存档，旧v100～v103保留，手机继续暂停。

### 机关残片与画面分割

机关属性更新会影响相邻地形调色板；静态邻格ID/CHR未变时继续显示画稿，修复枪上下原版像素块。连续背景单独绘制，机关、人物、特效、HUD导出明确透明前景，替换旧背景差分叠加，修复背景竖向分割。原生伤害/碰撞/AI/动作时序不改，树叶、电网、瀑布保留。

[1950帧机关周围修复后](../verification-current/device-aspect/1280x720-auto.png) · [2250帧背景分割修复后](../verification-current/wide-composite/2250-normal.png)。实际原生输入1200～3300帧15个画面逐段检查；1950帧1024个受属性影响的静态邻格无原像素回退。透明前景采样967536像素完全透明、4212像素完全不透明，避免重叠整张旧背景。

### 按设备实际比例适配

“自动”现在跟随实际可用区域比例，保留手动16:9/16:10。人物/地形等比，宽屏增加视野；窄屏居中保留原画面，基地/瀑布主体仍原比例。画稿分页预取随视野宽度扩大。

[超宽屏采样](../verification-current/device-aspect/3840x1080-auto.png) · [3:2采样](../verification-current/device-aspect/1536x1024-auto.png) · [竖屏采样](../verification-current/device-aspect/720x1280-auto.png)。10个窗口/锁定组合通过，包括16:9、16:10、21:9附近、32:9、3:2、4:3、9:16；调整比例前后核心状态一致，GL0。[比例与分层检查](DEVICE_ASPECT_COMPOSITE_CHECK.json)。

回归：[五横向关两比例各1800帧、八关原比例各600帧RAM对照](WIDE_V104_CONTINUITY_CHECK.json)通过，未检出旧边界异常退场/固定枪漂移；[树叶/电网/瀑布10处动效检查](ENVIRONMENT_V104_CHECK.json)通过，暂停/关闭动效/落脚保护/只读均通过；[实际exe四关两比例8处检查](PC_V104_ADAPTIVE_SMOKE.json)通过。[存包检查](PC_V104_ARCHIVE_CHECK.json)。仍非完整宽屏八关连续实战验收，既有首发全覆盖/完好Boss状态限制保留。

ZIP为760741474字节，1204条目CRC通过，271个源码与素材文件匹配，旧v100～v103压缩包哈希未变。

## v103-PC树叶、电网与瀑布

[运行ContraHD.exe](../dist/ContraHD-PC-v103-Environment-Test/ContraHD.exe) · [独立PC测试ZIP](../dist/ContraHD-PC-v103-Environment-Test-20261208.zip)。支持16:9/16:10，独立存档；旧v102/v101/v100包保留，手机版继续暂停。

第1关恢复当前画稿叶片的局部摆动，不启用先前有切口的树冠贴片；第2、4关按原生CHR恢复电网，原生断电时不显示；第3关水流遮罩按当前画稿水色生成，修正240行原生页到256行画稿页的坐标转换，覆盖顶部水体，保护落脚边缘与机关，降低水膜不透明度以保留画稿细节。暂停冻结，伤害与碰撞不变。

| 项目 | 16:9采样 | 16:10采样 |
|---|---|---|
| 第1关树叶 | [画面](../verification-current/environment-restored/stage1-1400-16x9.png) | [画面](../verification-current/environment-restored/stage1-1400-16x10.png) |
| 第2关电网 | [通电](../verification-current/environment-restored/stage2-850-16x9.png) | [通电](../verification-current/environment-restored/stage2-850-16x10.png) |
| 第4关电网 | [通电](../verification-current/environment-restored/stage4-1200-16x9.png) | [通电](../verification-current/environment-restored/stage4-1200-16x10.png) |
| 第3关瀑布 | [中段](../verification-current/environment-restored/stage3-2000-16x9.png) | [中段](../verification-current/environment-restored/stage3-2000-16x10.png) |

[动效检查](ENVIRONMENT_RESTORE_CHECK.json)：10处原生输入采样，树叶两处有局部变化；电网通电时36段、原生断电采样0段；瀑布四个高度均有动效，受保护落脚带内水流遮罩0。相同时间重复绘制、关闭动效的时间变化均无像素差，绘制前后核心状态一致、GL0。静态截图仅显示构图，不能作为动效证明，像素时序检查见报告。

[实际exe检查](PC_V103_ENVIRONMENT_SMOKE.json)：普通新战役及3个真实关卡初始状态的原生输入诊断，四关两比例共8处通过；[存包检查](PC_V103_ARCHIVE_CHECK.json)。这些是呈现修复采样，不代表连续八关实战验收，v102已知实战/首发覆盖限制仍保留。

ZIP为760748072字节，1204条目CRC通过，271个源码与素材文件匹配，旧v100/v101/v102压缩包哈希未变。

## v102-PC连续宽屏测试版

[运行ContraHD.exe](../dist/ContraHD-PC-v102-World-Test/ContraHD.exe) · [独立测试ZIP](../dist/ContraHD-PC-v102-World-Test-20261208.zip)。自动16:9/16:10，设置可锁定，独立存档；旧v100/v101保留。

本次修复共用视野边界：环境遮罩扩到完整宽度，机关在人物前景之前绘制，桥梁跨原256像素边缘保持完整；固定入口接上原生世界敌人生成/活动/退场路径。16:10使用自身活动宽度。另修固定枪世界坐标漂移，以及宽屏敌人在旧8位坐标边缘提前回绕的问题。原生动作、伤害、弹速、碰撞保持，首次开火启用原版距离许可。

[五关实际画面总览](../verification-current/wide-continuity/review.jpg) · [修复前桥梁截断](../verification-current/a102/stage-1-frame-650-new.png) · [修复后同650帧桥梁](../verification-current/wide-continuity/stage1-16x9-650.png)。这些是原始路线输入的诊断采样，非全流程通关证明。

验证：第1/5/6/7/8关两比例各1800帧，10组均无检出的旧边界异常退场、固定枪漂移或缺失机关/角色素材，绘制只读、GL0；八关原比例各600帧逐帧2KB RAM与原生核心一致。第7关1576帧退场经原生执行轨迹确认是死亡清理，保留记录。第1/7/8关真实中途存档恢复后120帧CPU及世界状态一致。实际exe普通新战役360帧后，两比例渲染/默认新图/活动路径检查通过。

[连续性检查](WIDE_CONTINUITY_CHECK.json) · [恢复检查](WIDE_WORLD_RESUME_CHECK.json) · [实际exe检查](PC_V102_WORLD_SMOKE.json) · [存包检查](PC_V102_ARCHIVE_CHECK.json)。完整宽屏八关人工实战和首发路线覆盖仍未通过验收；旧3命输入首发仅覆盖3/6枪，不以启动、采样或99命诊断冒充通关。

追加验证：[352项原生敌人执行坐标对照](WIDE_V102_NATIVE_ACTOR_CHECK.json)全部通过。ZIP为760730827字节、1203条目CRC通过，270个源码与素材文件一致，旧v100/v101压缩包哈希未变。

## v101-PC宽屏测试版

[运行ContraHD.exe](../dist/ContraHD-PC-v101-Widescreen-Test/ContraHD.exe) · [独立测试ZIP，约726MiB](../dist/ContraHD-PC-v101-Widescreen-Test-20261208.zip)。同一版本自动适配16:9/16:10，设置→宽屏比例可手动锁定，F11全屏。横向关扩展视野，人物/地形等比；基地与瀑布主体保留原比例并显示侧边装饰。沿用v100全部新图及能源Boss4姿态，独立存档，旧包保留。

实际exe预览：[16:9](../verification-current/pc101-wide-final/stage1-16x9.png) · [16:10](../verification-current/pc101-wide-final/stage1-16x10.png)。8种窗口/锁定组合、7个其他关入口布局、比例偏好保存通过；切换比例时原生核心状态不变，exe新图/宽屏/GL0通过。269个源码及素材文件匹配，ZIP CRC通过，旧v100压缩包哈希未变。[布局检查](WIDESCREEN_ASPECT_CHECK.json) · [exe检查](PC_V101_WIDESCREEN_SMOKE.json) · [存包检查](PC_V101_ARCHIVE_CHECK.json)。

此次为显示适配，不重开AI修改；此前普通入口及宽屏连续八关实战未验收的限制继续保留，不能用比例检查冒充通关。

## v100-PC当前检查

手机按21:30要求暂停。用户否定的第1关r0-c2/c3原跨行稿未接入；裁到单行后重做一轮仍改变山/岛/水线，SSIM0.533/0.720，按要求保留原图。此前“原图/重做”左右对照不是相邻块拼接，已停止用它充当拼接证据。

[第1行真实图集坐标合成：当前保留状态](../verification-current/a100-seams/stage1-row0-actual-retained.png) · [源坐标与重叠范围](../verification-current/a100-seams/stage1-row0-source-coordinates.png)

第1行当前只有原已采用r0-c0为新图，其余保留旧图。v099旧包不变。v100-PC已另存：第1关3块、第8关4块A图；其余未通过的块及Boss区域保留原图。

[v100-PC候选：运行ContraHD.exe](../dist/ContraHD-PC-v100-NewArt-Test/ContraHD.exe)，独立存档；手机暂停。

[v100-PC独立测试ZIP，约793MiB](../dist/ContraHD-PC-v100-NewArt-Test-20261208.zip)已存包，1203条目CRC通过，关键文件哈希匹配。[存包记录](PC_V100_ARCHIVE_CHECK.json)。旧v099及旧包保留。

2026-12-08：PC中第1/8关新增区域4个宽屏同帧采样均选中新图、分页开启、GL0。实际相邻整行：[第1关第3行](../verification-current/a100-seams/stage1-row2-accepted.png) · [第1关第4行](../verification-current/a100-seams/stage1-row3-accepted.png) · [第8关首行](../verification-current/a100-seams/stage8-row0-accepted.png)。

**验收仍为候选。** 普通99命新战役套用旧输入在第1关失败（损失6命，未前进至第2关）；旧路线录制起点与普通入口不同。另一次使用旧路线最初的原生状态、仅初始化一次后连续输入，真实运行到第8关结尾，3命开局、0死亡、中途0次状态恢复。该项是PC连续渲染诊断，不是普通入口人工通关，也不是宽屏战斗通关。每关保存5图；切关时部分截图保持上一关高清画面，不能当本关Boss状态证据。[连续记录](PC_V100_CONTINUOUS_RENDER_CHECK.json) · [普通入口失败记录](PC_V100_PUBLIC_ENTRY_CHECK.json)。

| 关 | 用图 | 连续PC捕获（每组5张） |
|---|---|---|
| 1 | 3块A新图，其余及Boss旧图 | [5图](../verification-current/pc100-seed-campaign/stage-1-contact.jpg) |
| 2 | 整屏新画稿候选，Boss原状态素材 | [5图](../verification-current/pc100-seed-campaign/stage-2-contact.jpg) |
| 3 | 整屏新画稿候选，Boss原状态素材 | [5图](../verification-current/pc100-seed-campaign/stage-3-contact.jpg) |
| 4 | 整屏新画稿候选，Boss原状态素材 | [5图](../verification-current/pc100-seed-campaign/stage-4-contact.jpg) |
| 5 | 整屏新画稿候选，Boss原状态素材 | [5图](../verification-current/pc100-seed-campaign/stage-5-contact.jpg) |
| 6 | 整屏新画稿候选，Boss4姿态高清 | [原连续5图](../verification-current/pc100-seed-campaign/stage-6-contact.jpg) · [高清Boss补图](../verification-current/trial-energy-boss/energy-boss-0-5.png) |
| 7 | 整屏新画稿候选，Boss原状态素材 | [5图](../verification-current/pc100-seed-campaign/stage-7-contact.jpg) |
| 8 | 4块A新图，其余及Boss旧图 | [5图](../verification-current/pc100-seed-campaign/stage-8-contact.jpg) |

缩略图已逐组审看：采样内未见新接缝、黑矩形或切关原版像素；仍缺完整Boss三状态、死亡动画及全部步行敌人视觉验收，不能据此写“都没问题”。

步行动作专项：第1/2/4/5/6/7/8关各前3000帧抽样，士兵9姿态、基地通道4姿态，映射脚底相对原生轮廓偏差0；自动规则未检出“移动超过12像素且连续32帧同姿态”的案例。仅覆盖抽样及映射，未代替全部敌人的逐帧视觉检查。[记录](WALKING_POSES_V100_CHECK.json)。

第1/8关Boss局部近照已补：[Boss存在、连爆、破坏后及结尾](A100_BOSS_REVIEW.md)。第8关顶部额外查出天气雾光形成暗红方块，已移除大片雾光；[修复后同帧](../verification-current/a100-boss-inspect/stage-8-frame-3300.png)。尚未证明其他6关完整Boss状态。

修复已同步v100-PC：267个脚本/样式/切片/角色素材文件哈希一致，exe第1/8关入口新图默认开、GL0。[包核对](PC_V100_PACKAGE_CHECK.json)。普通99命入口另外真实触发一次死亡，99降98；已审看[死亡](../verification-current/pc100-death/death-observed-2416.png)、[翻转](../verification-current/pc100-death/after-24-2440.png)、[复生](../verification-current/pc100-death/after-120-2536.png)，未见回退像素画面。[7图记录](PUBLIC_DEATH_V100_CHECK.json)。仅第1关，非全部死亡场景。

其余六关Boss局部补查：[2](../verification-current/a100-other-boss/stage-2-contact.jpg) · [3](../verification-current/a100-other-boss/stage-3-contact.jpg) · [4](../verification-current/a100-other-boss/stage-4-contact.jpg) · [5](../verification-current/a100-other-boss/stage-5-contact.jpg) · [6](../verification-current/a100-other-boss/stage-6-contact.jpg) · [7](../verification-current/a100-other-boss/stage-7-contact.jpg)。每组5图为原生破坏前、进入连爆、连爆中及退出阶段，均已审看；未见火团方孔/笔直截断。部分“破坏前”已受损，不能冒充全Boss完好状态。第6关Boss仍显示低清旧图，下一项接入此前通过的4姿态；其他Boss不重画。[原生阶段记录](OTHER_BOSS_V100_CHECK.json)。

后续修整：能源Boss四个高清姿态已随新版美术预览开启，不再要求单独勾角色候选。原生输入及自然等待观察到全部4姿态，开关组合/恢复原图像素/CPU状态只读/GL0通过。[新版开火姿态](../verification-current/trial-energy-boss/energy-boss-0-5.png) · [验证](TRIAL_ENERGY_BOSS_CHECK.json)。上面的连续战役和Boss旧图保留为修整前记录。

固定物已补[第1关两类固定枪的真实摧毁证据](FIXED_A100_REVIEW.md)：各5图，原生HP实际归零，火团与破坏后底图已审看。此前带血离屏的槽转换不算摧毁。此项不代表全八关固定物通过。

角色清晰度按当前4.5标准已无尺寸缺口：新版美术开启、完整角色候选关闭时，实际解码312个裁片全部通过，最低4.625。旧“58项不足”来自已废弃的6门槛；不继续按旧门槛生图。[新鲜尺寸审计](ACTOR_1080P_CURRENT_CHECK.json)。尺寸通过仍不等于全部姿态的视觉验收。

普通入口后续验证：按出生位移只调整前35帧方向输入，仍未过第1关、损失7命，已按两次失败规则结束此支线。[真实失败记录](PC_V100_PUBLIC_ALIGNMENT_CHECK.json)。需要专用普通入口控制路线或人工实玩；未将旧输入失败断言为游戏本身不能通关。手机继续暂停，v100-PC保持候选。

## v099测试版交付

[PC测试版：运行ContraHD.exe](../dist/ContraHD-PC-v099-NewArt-Test/ContraHD.exe) · [安卓v099并存测试包，约569 MiB](../dist/ContraHD-NewArt-v099-SideBySide-Test.apk)

PC先生成并通过打包exe的第1/8关检查，独立测试存档。安卓包名local.contrahd.arttrial、版本99、证书与v098一致，可直接覆盖v098保留其进度；继续与v076并存，不卸载v076。第1关首块、第8关两块已接上，其余与Boss保留旧素材。第2关金属外圈和第7关灰方块修整已包含；水流保留，树叶不加载，首次开火候选默认关闭。

包内源码/57张切片核对、v2验签、PC exe启动及第1/2/7/8关触屏浏览器采样通过，0缺文件/脚本错/GL错；旧v098哈希未变。尚未手机硬件和连续八关实战验收。[第2关修整后](../verification-current/mobile-art-v099/stage-2.png) · [第7关修整后](../verification-current/mobile-art-v099/stage-7.png)。完整记录：ANDROID_ART_TRIAL_V099、PC_V099_SMOKE、MOBILE_ART_V099_CHECK。

## 过程与历史记录
下午收尾：第1/8关已解除遗留整关硬回退，实际接入第1关首块和第8关两块已通过A局部，其余区域和Boss状态保留旧图。9处宽屏/跨页/Boss采样实际选中新图，分页上限4033×3240，GL0；原图开关恢复逐像素一致。是局部提升，不是整关重画。[九组同帧对照](../verification-current/a099/a099-contact.jpg)。PC和安卓v099均已交付，旧v098保留。

第2关六视图绿色菱形外圈已局部改为蓝灰金属机械边框，中央走廊和原生物件保留。第7关入口灰方块定位为旧天气层悬空灯具与被裁切光晕，已移除这组装饰，原黑色太空与原生机关保留。[修整后第7关背景/天气](../verification-current/entry-block099/weather.png)。已包含在PC和安卓v099。
更新：2026-12-07

v098试玩中第2～7关新美术默认开启，可切回原版，第1/8关回退原图。下表记录离线候选与原图对比；截图来自现有v075渲染路径、844×475手机16:9视口，每关截6组、展示3组；在电脑隔离浏览器采集，并非手机硬件验收。整关缩略图来自离线画稿。固定物摧毁/Boss连爆、指定接缝和平台边缘完整覆盖仍待补。

| 关卡 | 状态 | 整关画稿 | v075 / 新版 | 待办 |
|---|---|---|---|---|
| 7 | 已接入v099试玩：整屏画稿完成，待真机审看 | ![整关缩略图](../verification-current/review-summary/stage-7-overview.jpg) | [对比1](../verification-current/review-summary/stage-7-runtime-1.jpg) · [对比2](../verification-current/review-summary/stage-7-runtime-2.jpg) · [对比3](../verification-current/review-summary/stage-7-runtime-3.jpg) | 上部管线部分保留原图；3000帧为原生20px蜷身跳姿态；扫描线完整、跳过裁切逐像素无变化，未证实新图遮挡 |
| 6 | 已接入v099试玩：整屏画稿完成，待真机审看 | ![整关缩略图](../verification-current/review-summary/stage-6-overview.jpg) | [对比1](../verification-current/review-summary/stage-6-runtime-1.jpg) · [对比2](../verification-current/review-summary/stage-6-runtime-2.jpg) · [对比3](../verification-current/review-summary/stage-6-runtime-3.jpg) | 3变体已拼独立候选；15接缝诊断全过、跨行主线偏差0.5原生像素；完整轮廓/固定物待验 |
| 3 | 已接入v099试玩：整屏画稿完成，待真机审看 | ![整关缩略图](../verification-current/review-summary/stage-3-overview.jpg) | [对比1](../verification-current/review-summary/stage-3-runtime-1.jpg) · [对比2](../verification-current/review-summary/stage-3-runtime-2.jpg) · [对比3](../verification-current/review-summary/stage-3-runtime-3.jpg) | Boss背衬暗洞保留；水流动态待统一接入 |
| 2 | 已接入v099试玩：整屏画稿完成，待真机审看 | ![整关缩略图](../verification-current/review-summary/stage-2-overview.jpg) | [对比1](../verification-current/review-summary/stage-2-runtime-1.jpg) · [对比2](../verification-current/review-summary/stage-2-runtime-2.jpg) · [对比3](../verification-current/review-summary/stage-2-runtime-3.jpg) | 六视图画稿齐；门墙及枪炮独立状态层保留 |
| 4 | 已接入v099试玩：整屏画稿完成，待真机审看 | ![整关缩略图](../verification-current/review-summary/stage-4-overview.jpg) | [对比1](../verification-current/review-summary/stage-4-runtime-1.jpg) · [对比2](../verification-current/review-summary/stage-4-runtime-2.jpg) · [对比3](../verification-current/review-summary/stage-4-runtime-3.jpg) | 六视图画稿齐；门墙及枪炮独立状态层保留 |
| 5 | 已接入v099试玩：整屏画稿完成，待真机审看 | ![整关缩略图](../verification-current/review-summary/stage-5-overview.jpg) | [对比1](../verification-current/review-summary/stage-5-runtime-1.jpg) · [对比2](../verification-current/review-summary/stage-5-runtime-2.jpg) · [对比3](../verification-current/review-summary/stage-5-runtime-3.jpg) | 24段48图；冰桥条带统一调色时增加自然变化 |
| 8 | 候选：2块窄带对齐，其余保留原图 | 局部画稿 | [局部对比1](../verification-current/review-summary/stage-8-aligned-1.jpg) · [局部对比2](../verification-current/review-summary/stage-8-aligned-2.jpg) · [局部对比3](../verification-current/review-summary/stage-8-aligned-3.jpg) | SSIM0.8689/0.8630、落脚偏0.87/0.79；提升较轻，待用户判断 |
| 1 | 候选：首块窄带对齐，Boss区域保留 | 局部画稿 | [局部对比1](../verification-current/review-summary/stage-1-aligned-1.jpg) · [局部对比2](../verification-current/review-summary/stage-1-aligned-2.jpg) · [局部对比3](../verification-current/review-summary/stage-1-aligned-3.jpg) | SSIM0.8833、落脚偏0.80；局部更清楚；其余主要轮廓仍待逐边量化 |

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

## 手机新美术试玩v098

[下载安卓测试包（并行安装，约556 MiB）](../dist/ContraHD-NewArt-v098-SideBySide-Test.apk)

安装：将APK复制到安卓手机，允许文件管理器安装该文件，安装后打开“魂斗罗HD 新美术试玩”。独立包名local.contrahd.arttrial，可与原v076同时保留；**不会继承原版进度，也不要卸载原版**。Android8以上，尚未手机真机验证。

第2～7关新图默认开启；第1/8关接入问题已回退原图。设置中可关闭“新版美术”，首次开火候选默认关闭、可手动试。普通3命，秘籍与挑战沿用既有规则。

离线构建、APK签名v2、包内资源、触屏浏览器启动和第2/5/6/7关采样通过；完整连续死亡/切关、手机性能和完整八关实战未验收。原v076签名未找到，因此本包是独立试玩，不是原版覆盖升级。

试玩接入复测：第2～7关加载和宽屏采样无GL错误；第1/8关回退原图。Boss批次八关有效画面已取得，抽看第2关交战、第3关连爆、第6/8关破坏后未见新增方孔。完整死亡切关与手机实机未验收。

## 试玩后的能源Boss候选

四姿态已补齐完整头盔与脚部，密度6.40～7.12；固定入口“高清角色姿态”开关可看。第6关旧输入＋普通停留已拍到全部四种，双臂发射出现在原生4707帧；开关恢复逐像素一致，核心只读。此批未包含在v098中。

[完整四姿态画稿](../art/actor-density-candidate/energy-boss-padded-batch.png) · [运行画面](../verification-current/energy-padded/energy-boss-0-1.png)

[双臂发射实际画面](../verification-current/energy-padded-idle/energy-boss-0-5.png)

## 水流动态复核

第1关河流与第3关新版瀑布采样已检查，未见颜色变化造成明显漏画/溢出。第3关发现后续状态修整重写了376个保护带水域像素，已在最终上传前清除。复测遮罩外、实体两像素保护带、关闭动态及相同时钟重画差异均为0，画稿采样位移0。仅为两处开发采样，未做全关逐屏或手机性能验收；此修复未包含在v098中。

## 第1关树冠样片

[首版十秒对照](../video/environment-sample/stage-1-rigid-foliage-10s.mp4)：用户反馈“完全看不出来动了”。后调整到2原生像素上限，并增加局部放大对照。

[调整版：整屏＋树冠局部放大，十秒](../video/environment-sample/stage-1-rigid-foliage-visible-10s.mp4)。用户已确认“树叶可以”。叶尖上限2原生像素、周期3秒；关闭/暂停同帧/遮罩外/地面/树干差异0。

**贴图否定，实际场景已恢复静态。** 用户随后截图指出叶片斜直线切口；原多边形切进长叶并带入部分树干，扩完整轮廓和单叶拆分两种修订仍有重叠内缝，停止本方法。摆动效果得到认可不等于拆层贴图通过，以上视频仅作错误留样。三个滚动位置复测静态回退逐像素一致；未修改v098。

## 死亡与切关补查

第5关普通控制器前缀后停留，拍到三次掉命；第2关拍到房间混合视图，第6关按原输入走到第7关。已将画稿请求提前到原生关卡变化时，第7关首个可玩帧6521的新图就绪。四组独立序列0脚本错误/GL0；第1关停留未触发死亡，不计覆盖。仅分段检查，非连续八关通关，也未作手机硬件验收；此修复未包含在v098。

[第5关掉命画面](../verification-current/art-lifecycle/stage-5-frame-1413-life-loss.png) · [第7关首个可玩帧](../verification-current/art-lifecycle/stage-6-frame-6521-routine-change.png)
