# 五星第7项性能矩阵：未通过

本轮不使用旧v106数据放行。三模式stretch/wide/original×1280×720及1920×1080×八关，共48组，每组实际菜单启动、普通控制器输入120秒。动态及子弹最终接入后必须重新执行。呈现>33ms≤3，无>100ms，无停帧；入口、过场、Boss爆炸、死亡复活另记，不用稳态数据覆盖。

测量工具现支持CONTRA_PERF_MODE、CONTRA_PERF_WIDTH、CONTRA_PERF_HEIGHT、CONTRA_PERF_MENU=1；记录明确区分浏览器入口与实际exe。Exe十分钟连续玩与内存/显存趋势仍未完成，当前不存在可放行矩阵。

已有失败证据：perf-v106-stretch、perf-v106-stretch-gpu、perf-v106-stretch-layout、perf-v106-stretch-hash。新显示像素采样/人物映射修改后尚无完整合格结果，禁止标通过。

2026-12-09 1080p拉伸第4关真实菜单120秒：绘制均值13.379ms，呈现26次>33ms，最长88.6ms，无>100ms；失败。原始报告seven-perf-stretch-1080-stage4。其后复用人物CHR哈希的79个原生采样逐哈希相同，尚待性能重测。

2026-12-09 关闭旧v044默认覆盖、复用已验证CHR哈希后，1080p拉伸第4关真实菜单120秒仍失败：绘制均值11.071ms，呈现13次>33ms、最长93.6ms，无>100ms；原始seven-perf-stretch-1080-no-detail。当前继续检查逐像素精灵保护的查询表优化，不能拿本轮当通过。

精灵保护查表后1080p第4关120秒：27次>33ms、1次>100ms，最长100.3ms，失败，已撤回查表；79点元数据相同不能代替性能达标。证据seven-perf-stretch-1080-owner-lut。

2026-12-09 19:04 房间整层缓存实验：1080p拉伸第4关120秒绘制均值7.360ms，但呈现22次>33ms、最长89.2ms，仍失败；20秒剖析与25秒刷新诊断也失败。缓存会跳过父类GL闪光等动态uniform更新，元数据79点一致不足以证明显示等价，因此已撤下入口，不用于交付。证据seven-perf-stretch-1080-room-cache、seven-perf-room-cache-profile、seven-pacing-room-cache。
exe工具已去掉640×360/0.5缩放，改请求分辨率、zoom1并断言innerWidth/Height一致，防止缩小窗口冒充1080p；实际exe复测仍未开始。

2026-12-09 19:07 缩小为元数据CHR哈希复用（campaign-materials、corrections）后，八关79个原生路线采样的meta/worldMeta/environmentData均与逐次重算完全一致，绘制未改core。仅只读显示诊断，不算实战或性能通过。证据seven-metadata-hash-parity。

2026-12-09 19:27 fb1cedd元数据CHR复用后1080p拉伸第4关120秒：绘制均值9.726ms、无>33ms绘制，呈现21次>33ms、最长77.8ms，无>100ms/停帧；仍失败。证据seven-perf-stretch-1080-metadata-hash。不能用绘制时间代替呈现间隔。

2026-12-09 19:35 状态匹配二值哈希改为按实际查询图块计算，避免每帧256个pix.map临时数组；79个八关原生采样与旧版急切生成/匹配算法的meta/worldMeta/environmentData全部逐字节相同，原生core不变。证据seven-lazy-binary-parity；只读渲染诊断，不是性能通过。下一步独立内部exe1080p复测，所有七项仍未过。

2026-12-09 20:03 cdcaf83内部exe真实物理1080p（1280×720 CSS、DPR1.5、zoom1）第4关120秒：绘制均值7.712ms，无>33ms绘制；呈现12次>33ms、最长46.9ms，无>100ms/停帧，仍失败。非全屏，本轮不充当全屏验收。证据seven-perf-exe-stretch-1080-lazy。
后续25秒诊断捕获死亡自动存档在原生frame1008/1488/1968，capture分别17.9/17.7/14.5ms，与约8秒周期超时吻合。正在将structuredClone替换为保持旧快照格式的数组复制；须验证恢复与计时后再定，不提前称性能通过。

2026-12-09 20:34 55e7494快照复制后浏览器1080p第4关120秒仍失败：11次>33ms、最长81.9ms，无>100ms/停帧；capture仍7.4～13ms，证据seven-perf-stretch-1080-fast-snapshot。继续定位到JSNES保存函数Array.from转换大型CPU/PPU数值数组。改为等价索引复制后，八关与55e7494原库完整序列化JSON一致、两个隔离核同输入180帧CPU一致，单次序列化约6～10ms降至1.4～2.3ms。证据seven-indexed-serialization。仅改存档序列化，不改模拟时钟、AI或碰撞。新库文件加入打包复制和运行指纹，后续计时仍待测。

2026-12-09 20:41 4019325内部exe物理1920×1080（CSS1280×720、DPR1.5、zoom1）拉伸第4关真实菜单120秒首次单格通过：呈现2次>33ms、最长41ms、>100ms为0、停帧0；绘制均值6.365ms、最长23.5ms。死亡存档capture约2～4.8ms。证据seven-perf-exe-stretch-1080-indexed。非全屏、未装树冠，不算最终48格、十分钟稳定性或七项总通过；其余七关同档定位测试继续。

2026-12-09 21:43 4019325内部exe拉伸1080p其余七关120秒定位轮：第1/2/3/5/6/7/8关>33ms分别4/1/4/2/2/5/1次，最长49.9/40.6/87.6/53.5/46.9/49.4/42.8ms，全部>100ms=0、停帧=0。含第4关2次，本档五关单格通过，1/3/7仍失败；不是48格验收，机械部件新修后仍需重测。原始seven-perf-exe-stretch-1080-baseline-rest。
