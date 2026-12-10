# 第3关进关预加载定位

仅浏览器当前源码，实际练习菜单、1920×1080、场景拉伸、每次120秒，不是exe验收。Claude动效实现未改；预加载增加两张完整图面的栅格预热及白沫JSON等待。

|阶段|>33ms帧|最长呈现间隔|>100ms帧|结果|
|---|---:|---:|---:|---|
|修改前|5|110.1ms|1|未通过|
|完整资源预热后|2|76.3ms|0|该格通过|

原始记录：verification-current/evening-stage3-menu-1080/report.json、evening-stage3-fullwarm-1080/report.json。48格矩阵和exe十分钟尚未完成；过场、Boss爆炸和死亡复活不能由这一格替代。
