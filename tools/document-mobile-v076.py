from pathlib import Path
import json,hashlib
R=Path(__file__).resolve().parents[1];Q=R/'verification-v076-mobile';D=R/'docs/TRANSFER-v076'
read=lambda n:json.loads((Q/n).read_text('utf8'))
release=read('android-release.json');browser=read('browser/report.json');parity=read('native-transpile-parity.json');ready=read('transfer-readiness.json')
assert browser['passed'] and parity['passed']
text=f'''# 验证记录 v076（2026-12-01）

当前交付：PC075原成品保持；Android076本地APK；iOS076自包含工程。当前没有任何外部发布。

| 验证项目 | 结果与范围 |
| --- | --- |
| Android编译 | assembleRelease + lintRelease成功；AGP8.13.0/Gradle8.13/JDK21/compile36/build-tools35.0.0 |
| 签名/清单 | apksigner verify通过，版本76/0.76-mobile，中文名魂斗罗HD，min26/target35 |
| APK资源 | {release['assetFilesVerified']}份字节一致，8份gzip解压后与已打包JSON一致，ZIP CRC通过 |
| 触控与前端 | {len(browser['cases'])}项断言通过；CDP实际多点触控，不是调用按钮逻辑代替触屏；控制台错误0 |
| 页面操作 | 标题→角色→红主角普通3命；八方向、三指移动/射击/跳跃；取消释放、改键后触控映射、暂停/存档/继续、重载、30命秘籍且挑战仍3命 |
| 尺寸 | 844×390、640×360横屏和390×844竖屏布局采样；不等于所有设备分辨率 |
| 音频 | 16个AAC文件全部在Chromium成功解码，新旧音乐切换并保存；不是iOS解码验收 |
| 核心转译一致性 | 八关各400帧，共3200成对原生帧；每帧RAM/OAM/寄存器一致，每20帧原生画面一致，共160画面采样；未改HP/AI |
| 便携源码基线 | 702份PC运行资源可从完整源码与1份原成品清单覆盖项精确重建 |
| iOS静态检查 | Info.plist可读，26个PBX对象无重复且引用均存在，725份www资源hash与手机快照相同，工程ZIP CRC通过 |
| Android真机 | 未连接设备、未进行安装运行/触摸/性能实测 |
| iOS编译/签名/真机 | 当前Windows无Xcode；均未进行，无IPA |

APK：{release['bytes']}字节，SHA256 `{release['sha256']}`。

当前Android签名证书SHA256：`98264f5fe7a55c44e8901156fa7ca5b96d1c694e0048d79469e0512b2ec853ae`。只交付公钥指纹，不含私钥。

证据：`verification-v076-mobile/browser/report.json`、同目录截图、`native-transpile-parity.json`、`android-release.json`、`apk-signature.txt`、`apk-badging.txt`、`transfer-readiness.json`。源码打包后追加的隔离迁移测试见`portable-rebuild.json`，交接整体校验见`transfer-file-check.json`。只有这些报告实际存在并通过时才称相应项目完成。

PC075既有验证见verification-v075/HANDOFF.md：第五～七关原生路线20707输入帧、每关170处绘制状态抽样、EXE13项前端/生命/存档检查，以及580.8秒1080p60原声成功路线视频。第三至八关美术历史问题未据此清零，用户最终听感与实机验收独立。

资料依据：[Android离线网页载入](https://developer.android.com/develop/ui/views/layout/webapps/load-local-content)、[Apple自定义资源scheme](https://developer.apple.com/documentation/webkit/wkurlschemehandler)、[Apple设备签名步骤](https://developer.apple.com/documentation/xcode/running-your-app-on-simulated-or-physical-devices)。
'''
(D/'07-验证记录.md').write_text(text,encoding='utf8')
web=Q/'iphone-web-server-test.json'
if web.exists():
 w=json.loads(web.read_text('utf8'));assert w['passed']
 with (D/'07-验证记录.md').open('a',encoding='utf8') as f:f.write('\n## Windows+iPhone 局域网版\n\n用户确认手机普通3命、保留30命秘籍，且只有Windows和iPhone。额外交付ContraHD-iPhone-Web-v076.zip，含完整www和.NET只读局域网服务器。Windows本地启动后，725份HTTP资源响应与源文件一致，HEAD、路径穿越拒绝、POST拒绝检查通过，测试结束关闭服务器。没有连接iPhone；尚未在Safari实测，不是IPA或离线PWA。手机需与电脑同Wi-Fi并保持服务器开启，未自动改防火墙或外网发布。见iphone-web-server-test.json、iphone-web-release.json。\n')
header='''# 手机版与跨电脑交接 v076（2026-12-01）

本次新增Android076离线包与iOS076完整Xcode工程，整理全量源码/全部美术/音乐素材、当前PC075及视频、中文项目/技术/迁移/问题/AI接手文档。主入口 docs/TRANSFER-v076/00-先读我.md。Android已编译/lint/签名/资源核验，Chromium触控检查与八关3200帧转译一致性通过；无手机真机测试。iOS只有工程生成、静态结构和资源校验，未在Mac编译/签名，无IPA。

PC075普通99命测试、既有存档身份不变；手机默认普通3命，原版分数加命，耗尽从当前关续；挑战固定3命、耗尽从第一关；秘籍新开普通30命；八关默认开放但不伪造cleared。手机存档键contra-hd-mobile-campaign-v076，触控动作跟随改键，菜单/失焦/后台释放并暂停保存。实际战斗/AI/碰撞/伤害/原生动画时钟不改。

源art全量保留；mobile/runtime-files-v076.json用于精确运行重建。只有art/v032-combat/production-manifest.json源目录与成品有差异，原成品副本单独保存在mobile/runtime-overrides-v075，不能覆盖/删除源码原件。旧父类仍有依赖，不能按版本旧就删。复制不含玩家实际档、浏览器账号、签名私钥。所有历史原件留在原电脑。

后续必须先读verification-v075/HANDOFF.md及下方不可变原则，区分原生对照、画面抽查、听感、用户验收、真机实测，不冒称历史问题全部解决。iOS下一步是在Mac/Xcode先编译模拟器再签名真机，重点查本地scheme读取、WebGL、AAC、触控/后台存档和内存。具体报告见docs/TRANSFER-v076/07-验证记录.md。

'''
header+='用户已确认手机普通3命、保留30命秘籍；只有Windows+iPhone，因此另附Windows一键启动的iPhone局域网网页版，Safari同Wi-Fi游玩，电脑必须保持开启；原生IPA仍未编译签名。\n\n'
old=(R/'verification-v075/HANDOFF.md').read_text('utf8');principles=old[old.index('## 高清重制不可变原则'):]
(Q/'HANDOFF.md').write_text(header+principles,encoding='utf8')
for name in ['AGENTS.md','HANDOFF.md','README.md']:
 p=R/name;s=p.read_text('utf8')
 if not s.startswith('# 手机版与跨电脑交接 v076'):p.write_text(header+'---\n\n以下为历史记录，当前入口以上方v076为准。\n\n'+s,encoding='utf8')
print('Documents ready',len(browser['cases']),'touch assertions',flush=True)
