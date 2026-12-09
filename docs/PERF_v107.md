# 五星第7项性能矩阵：未通过

本轮不使用旧v106数据放行。三模式stretch/wide/original×1280×720及1920×1080×八关，共48组，每组实际菜单启动、普通控制器输入120秒。动态及子弹最终接入后必须重新执行。呈现>33ms≤3，无>100ms，无停帧；入口、过场、Boss爆炸、死亡复活另记，不用稳态数据覆盖。

测量工具现支持CONTRA_PERF_MODE、CONTRA_PERF_WIDTH、CONTRA_PERF_HEIGHT、CONTRA_PERF_MENU=1；记录明确区分浏览器入口与实际exe。Exe十分钟连续玩与内存/显存趋势仍未完成，当前不存在可放行矩阵。

已有失败证据：perf-v106-stretch、perf-v106-stretch-gpu、perf-v106-stretch-layout、perf-v106-stretch-hash。新显示像素采样/人物映射修改后尚无完整合格结果，禁止标通过。
