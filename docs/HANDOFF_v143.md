# 安卓 v0.143 候选
tools/prepare143.py 从 v142 提取并更新三份脚本。build-cache/android140 的 assets 指向 mobile143/assets。签名与 v142 相同，8130 个资源逐一核对。未发布。
tools/run143.cjs mob134phonestretchfixed143 读取 v134 壳输入，按 6 或 48 步抽样绘制。verification-current 下 tex143 与 fixed143 两次 report.json 按关卡和帧号对齐 2888 个实战采样，镜头坐标相同。第八关 526 个采样绘制 P95 从 39.7 降至 6.5ms，超 30ms 从 81 到 0。stack143 捕获红色护盾每次读取 1024×960，已改为先按姿态小图换色再合成，复用两张画布。未逐像素验收护盾颜色。
tools/live143.cjs 模拟手机 420 档，按关启动，16 秒。live143 与 after143 记录入场上传，第 3/6/7 关减少两次，8 不变。两轮系统调度差异大，不用于比较总体帧率。复测第六关 242.1ms 长间隔没有同期整图上传。未实机测量 GPU 内部换页。未改时钟、玩法或 Claude 文件。
