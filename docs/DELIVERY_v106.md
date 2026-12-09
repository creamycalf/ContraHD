# 五星反馈修订：禁止交付，七项未通过

2026-12-09最新门槛见SEVEN_GATES.json、PERF_v107.md和NEXT.md。以下旧v106包及旧检查早于本轮用户反馈，只是历史记录，不能证明这轮可交付。当前七项均未完整验收，禁止再生成Release或可交付包；三种动态必须完成，性能48组及内部exe十分钟必须全部过。

---

# v106-Release交付验收

2026-12-09。v106-Release可交付PC版已出，强制验收通过。

|强制项目|结果|证据|
|---|---|---|
|八关从练习菜单实际按键到Boss|通过，八关独立选关，不宣称连续八关通关；实际核心状态恢复0|verification-current/v106-acceptance-final/report.json，逐帧按键文件|
|16:9与21:9每关三图|48张逐张自审通过，无暂停菜单；第5关补最终屏Boss，第6关出口门保留整幅门体及内部凹槽、去外围旧底|V106_VISUAL_REVIEW.json|
|八关各120秒性能|通过，均无>100ms/暂停/停帧，GL0|PERF_V106_FINAL.json、PERF_v104.md|
|树/河/瀑布各10秒原尺寸和局部|通过；五个文件均10.000秒；展示静态回退，不宣称新动效完成|video/v106-environment/report.json|
|碰撞、敌人出现、五武器、死亡复活|通过；原生配对诊断及真实按键死亡后正常活动记录|V106_GAMEPLAY_REGRESSION.json|
|Boss击破、保存及读档|第2关实际击破进入第3关；独立自身保存→刷新→继续，11个关键字段、生命/身份/设置相符|verification-current/v106-save-boss/report.json|
|自动比例、手动16:9/16:10|10组比例和前景透明度检查通过；绘制不改核心RAM|DEVICE_ASPECT_COMPOSITE_CHECK.json|
|实际exe|八关两比例16处通过，无加载错误、GL0、绘制不改RAM|verification-current/v106-exe/report.json|
|压缩包CRC/SHA|1209条目CRC通过，752305305字节；1056项源码/素材核对通过，旧v100～v104 ZIP哈希未变|PC_V106_ARCHIVE_CHECK.json|

## 最终性能

同PC源码的Edge合成器1280×720，实际requestAnimationFrame与普通控制器输入，关闭CPU剖析采样；不是人工推进帧。八关整轮修后测量，并对仅影响第6关出口门的最终补丁另补第6关120秒。原始失败轮次保留。

|关|绘制均值ms|呈现间隔>33ms|最长呈现ms|
|---|---:|---:|---:|
|1|4.410|1|42.1|
|2|6.519|1|38.0|
|3|4.237|2|38.3|
|4|6.825|0|32.0|
|5|5.960|1|38.7|
|6|5.026|0|28.6|
|7|5.961|0|28.6|
|8|6.472|0|28.0|

## 画面记录

截图目录：verification-current/v106-acceptance-final。每关stageN-early/middle/boss-16x9.png及21x9.png；位置、来源及SHA见V106_VISUAL_REVIEW.json。

|关|16:9开局/中段/Boss|21:9开局/中段/Boss|
|---|---|---|
|1|[early](../verification-current/v106-acceptance-final/stage1-early-16x9.png) · [middle](../verification-current/v106-acceptance-final/stage1-middle-16x9.png) · [boss](../verification-current/v106-acceptance-final/stage1-boss-16x9.png)|[early](../verification-current/v106-acceptance-final/stage1-early-21x9.png) · [middle](../verification-current/v106-acceptance-final/stage1-middle-21x9.png) · [boss](../verification-current/v106-acceptance-final/stage1-boss-21x9.png)|
|2|[early](../verification-current/v106-acceptance-final/stage2-early-16x9.png) · [middle](../verification-current/v106-acceptance-final/stage2-middle-16x9.png) · [boss](../verification-current/v106-acceptance-final/stage2-boss-16x9.png)|[early](../verification-current/v106-acceptance-final/stage2-early-21x9.png) · [middle](../verification-current/v106-acceptance-final/stage2-middle-21x9.png) · [boss](../verification-current/v106-acceptance-final/stage2-boss-21x9.png)|
|3|[early](../verification-current/v106-acceptance-final/stage3-early-16x9.png) · [middle](../verification-current/v106-acceptance-final/stage3-middle-16x9.png) · [boss](../verification-current/v106-acceptance-final/stage3-boss-16x9.png)|[early](../verification-current/v106-acceptance-final/stage3-early-21x9.png) · [middle](../verification-current/v106-acceptance-final/stage3-middle-21x9.png) · [boss](../verification-current/v106-acceptance-final/stage3-boss-21x9.png)|
|4|[early](../verification-current/v106-acceptance-final/stage4-early-16x9.png) · [middle](../verification-current/v106-acceptance-final/stage4-middle-16x9.png) · [boss](../verification-current/v106-acceptance-final/stage4-boss-16x9.png)|[early](../verification-current/v106-acceptance-final/stage4-early-21x9.png) · [middle](../verification-current/v106-acceptance-final/stage4-middle-21x9.png) · [boss](../verification-current/v106-acceptance-final/stage4-boss-21x9.png)|
|5|[early](../verification-current/v106-acceptance-final/stage5-early-16x9.png) · [middle](../verification-current/v106-acceptance-final/stage5-middle-16x9.png) · [boss](../verification-current/v106-acceptance-final/stage5-boss-16x9.png)|[early](../verification-current/v106-acceptance-final/stage5-early-21x9.png) · [middle](../verification-current/v106-acceptance-final/stage5-middle-21x9.png) · [boss](../verification-current/v106-acceptance-final/stage5-boss-21x9.png)|
|6|[early](../verification-current/v106-acceptance-final/stage6-early-16x9.png) · [middle](../verification-current/v106-acceptance-final/stage6-middle-16x9.png) · [boss](../verification-current/v106-acceptance-final/stage6-boss-16x9.png)|[early](../verification-current/v106-acceptance-final/stage6-early-21x9.png) · [middle](../verification-current/v106-acceptance-final/stage6-middle-21x9.png) · [boss](../verification-current/v106-acceptance-final/stage6-boss-21x9.png)|
|7|[early](../verification-current/v106-acceptance-final/stage7-early-16x9.png) · [middle](../verification-current/v106-acceptance-final/stage7-middle-16x9.png) · [boss](../verification-current/v106-acceptance-final/stage7-boss-16x9.png)|[early](../verification-current/v106-acceptance-final/stage7-early-21x9.png) · [middle](../verification-current/v106-acceptance-final/stage7-middle-21x9.png) · [boss](../verification-current/v106-acceptance-final/stage7-boss-21x9.png)|
|8|[early](../verification-current/v106-acceptance-final/stage8-early-16x9.png) · [middle](../verification-current/v106-acceptance-final/stage8-middle-16x9.png) · [boss](../verification-current/v106-acceptance-final/stage8-boss-16x9.png)|[early](../verification-current/v106-acceptance-final/stage8-early-21x9.png) · [middle](../verification-current/v106-acceptance-final/stage8-middle-21x9.png) · [boss](../verification-current/v106-acceptance-final/stage8-boss-21x9.png)|

## 静态回退与视频

未做/保持原样：第1关新树冠刚性摆动、第1关河流波光白沫、第3关瀑布滚动水流/白沫/水雾未接入。两轮树冠素材带光晕被拒绝；按任务允许的回退采用静态原画，不装扭曲取样或噪声水膜。第2/4关原生电网动态保留。

[树与河原尺寸](../video/v106-environment/stage1-tree-river-10s.mp4) · [树局部](../video/v106-environment/stage1-tree-zoom-10s.mp4) · [河局部](../video/v106-environment/stage1-river-zoom-10s.mp4) · [瀑布原尺寸](../video/v106-environment/stage3-waterfall-10s.mp4) · [瀑布局部](../video/v106-environment/stage3-waterfall-zoom-10s.mp4)。

第1/8关整关统一原画稿，零散A图停用；第2～7关整屏新画稿保留。第2/4关两侧为厚墙舱壁，第3关为随镜头纵向滚动的连续峡谷，覆盖21:9，更宽外缘渐暗。中央活动/判定沿用原版。

旧v100～v104包、旧玩家档保留。v106独立存档目录ContraHD-PC-v106-Release。APK暂停，不推送远端。

## 交付物

[运行ContraHD.exe](../dist/ContraHD-PC-v106-Release/ContraHD.exe) · [完整ZIP](../dist/ContraHD-PC-v106-Release-20261209.zip) · [包内先读我](../dist/ContraHD-PC-v106-Release/先读我.txt)。解压完整目录后运行，不单独移动exe。

ZIP SHA256：a999a20e13cbb0d7f653a788dbc7470551ed5d0b26d9f48367eb82e808a275ce。

源码/素材核对：PC_V106_SOURCE_CHECK.json。三个沿用v104的打包元数据仅移除生成提示字段或把音乐路径映射到随包m4a，已逐字段验证转换，音乐文件与旧包相同；不是跳过差异。其余对应文件逐字节哈希一致。打包与检查脚本不提交ROM、生产图或可执行文件。
