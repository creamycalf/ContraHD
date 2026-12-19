# 魂1 v0.151 音乐修复与正式包 · 交接 · 2026-12-19（Claude）

设计：DESIGN_v151_音乐修复与正式包_Claude_2026-12-19.md

## 结果
v0.150 安卓包标题和关卡音乐全部不响，**不要发布 v0.150**。v0.151 已修复并重打双端。

| 文件（dist/） | 大小 | SHA-256 |
|---|---|---|
| ContraHD-Setup-v0.151.exe | 1,042,716,534 | 1c858c2642359906e25977eb4b8d5cca7a07840756b4bcee4fa9ccb92bd3fc71 |
| ContraHD-Android-v0.151.apk | 901,807,348 | 73e481dcea194a9bb163f857e787d59d2fd086d9f40e9c0159ab5711e8eeecf8 |

校验文件 `dist/SHA256SUMS-v0.151.txt`。安卓为正式包名 io.github.creamycalf.contrahd，versionCode 151，证书与 146、150 一致，可覆盖升级。

## 改动
- `mobile/web/music-v060.js`、`mobile/web/snow-scene-v080.js`：安卓专用版本，从 v0.149 包取回入库。**不要用 pc-app 的同名文件覆盖。**
- `tools/package_release.py` 取代 `tools/package150.py`：安卓优先取 `mobile/web/` 同名文件，审计按平台比对，并检查音乐文件齐全。
- `tools/check-music.cjs` 新增，打包后必跑。
- `pc-app/preview.html`、`pc-shell/main.cjs`、`README.md` 版本号，`docs/NEXT.md` 加一行说明，`docs/RELEASE_v151.md` 发布说明。玩法、画面、音乐素材未改。

## 构建与检查
1. `py tools/package_release.py prepare`（设 PYTHONUTF8=1）
2. JDK 21、Gradle 9.5.0：`gradle --offline --no-daemon -p build-cache/android151 assembleRelease`
3. `py tools/package_release.py pc`，再 `py tools/package_release.py audit`
4. `node tools/check-music.cjs phone build-cache/mobile151/assets/www` 和 `node tools/check-music.cjs pc build-cache/pc151/resources/app/game`

## 已验证
- 换回 v0.150 的音乐脚本能重现：标题和关卡没有任何播放指令，新检查报失败。
- v0.151 安卓资源：标题、八关都向原生播放器发出正确曲目。脚本、样式与真机验证过的 v0.149 逐个比对，只有首页版本号不同。
- v0.151 电脑资源：标题、八关实测有声音输出。电脑版程序用独立存档隐藏运行，标题和第 1、3、8 关有声。
- 电脑版自校验、双端脚本审计、安卓签名通过。

## 未验证
- v0.151 没有在真机上安装试听。电脑版没有走可见的安装向导。
- 首领、过关、失败、结局音乐没有逐一播放。安卓脚本与 v0.149 相同。
- 未提交、未推送、未上传，由 Codex 执行。
