# 安卓 v0.141 候选
只使用 dist/ContraHD-Android-v0.141.apk。v0.140 为中间产物，中文路径问题已在 v0.141 修正。沿用正式签名。v139 的 8130 个资源路径全部保留，变更 campaign-whole-v020、states-v072、snow-scene-v080 和现有 fx-claude。tools/prepare141.py 从 v139 准备 build-cache/verified140/assets，Gradle 工程 build-cache/android140。验包已逐字节核对资源。源码后续仅整理两个脚本新增行的换行符。

连续通关时嘴部按区上传，取消破损格覆盖，进洞保持暗拱。verification-current 下 v117-mob134phonestretchfinal141-dev 有 328 条采样，WebGL 报错 0。boss141.jpg 为四个关键画面。旧手机方块未在桌面复现。
Claude 特效文件按原样带入，跳过两个被替代的雪景层。perfm.cjs 420 档、CPU=2 各 12 秒，bench-apk140 为 v139 基线，checked-verified140 为 v141。1、3、5 关超过 50ms 帧 124/10/42 降到 49/8/25。首关最长 584.4ms。图像加画布估算仍超 1GB。未真机验证，未发布。
