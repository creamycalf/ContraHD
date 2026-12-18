# v0.144 本地候选
安卓从 v143 提取并更新四份脚本，build-cache/android140 指向 mobile144/assets。8130 个文件与构建目录一致，签名和版本已核对。APK SHA256 为 61b7fe67198e5b66a912ac6dbb04eef847cd804291d838573088ace77fd13d05。
PC 从 v139 生成，仅更新版本和安装器。--verify 返回 0。路径函数接受中文空格，拒绝根目录、相对路径和非空目录。未交互安装。
无头 Edge 模拟移动端。node tools/equal144.cjs 的 40 组遮罩和阴影一致。node tools/route144.cjs 144 paired 交替执行新旧 buildWholeState，八关 3616 次 worldMeta 逐字节一致。verification-current/route144paired-*.json 按 rows 中实战重点段帧号筛 pairs。第 3/5/6/7/8 关平均毫秒分别 1.814→1.599、0.504→0.376、1.086→0.911、0.939→0.770、0.795→0.658。第三关末段，第七关输入 2300 到 4300，其余 2000 到 3200。
独立回放 route143、route143repeat、route144fast 整体绘制 P95 波动，不能确认真机帧率改善。第六关旧版约 240ms 间隔未与存档、整图上传或同等时长 GC 对齐，原因待查。未发布。
