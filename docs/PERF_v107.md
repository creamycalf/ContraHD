# 五星第7项性能矩阵：未通过

本轮不使用旧v106数据放行。三模式stretch/wide/original×1280×720及1920×1080×八关，共48组，每组实际菜单启动、普通控制器输入120秒。动态及子弹最终接入后必须重新执行。呈现>33ms≤3，无>100ms，无停帧；入口、过场、Boss爆炸、死亡复活另记，不用稳态数据覆盖。

测量工具现支持CONTRA_PERF_MODE、CONTRA_PERF_WIDTH、CONTRA_PERF_HEIGHT、CONTRA_PERF_MENU=1；记录明确区分浏览器入口与实际exe。Exe十分钟连续玩与内存/显存趋势仍未完成，当前不存在可放行矩阵。

已有失败证据：perf-v106-stretch、perf-v106-stretch-gpu、perf-v106-stretch-layout、perf-v106-stretch-hash。新显示像素采样/人物映射修改后尚无完整合格结果，禁止标通过。

2026-12-09 1080p拉伸第4关真实菜单120秒：绘制均值13.379ms，呈现26次>33ms，最长88.6ms，无>100ms；失败。原始报告seven-perf-stretch-1080-stage4。其后复用人物CHR哈希的79个原生采样逐哈希相同，尚待性能重测。

2026-12-09 关闭旧v044默认覆盖、复用已验证CHR哈希后，1080p拉伸第4关真实菜单120秒仍失败：绘制均值11.071ms，呈现13次>33ms、最长93.6ms，无>100ms；原始seven-perf-stretch-1080-no-detail。当前继续检查逐像素精灵保护的查询表优化，不能拿本轮当通过。

精灵保护查表后1080p第4关120秒：27次>33ms、1次>100ms，最长100.3ms，失败，已撤回查表；79点元数据相同不能代替性能达标。证据seven-perf-stretch-1080-owner-lut。
