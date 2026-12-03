# iOS 0.77 离线工程

本版新增铺满画面、暂停中央菜单、应用图标与“魔杰【大的魔杰座】”署名；详细说明见项目 `verification-v077/HANDOFF.md`。

本包包含全部运行资源，不依赖原电脑路径。Windows 已生成并静态检查；尚未在 macOS 编译、签名或 iPhone 真机验证，不是 IPA。

在 Mac 用 Xcode 打开 ContraHD.xcodeproj，选择 ContraHD scheme。在 Signing & Capabilities 选自己的 Team，改唯一 Bundle Identifier，连接 iPhone，选择设备后 Run。支持最低 iOS 15；横屏，蓝/红角色、八关自由选关、3 命普通闯关、固定 3 命挑战、秘籍 30 命、可切换音乐、触控和自定义外接键盘。普通保留原版分数加命。

先在模拟器编译：
```sh
xcodebuild -project ContraHD.xcodeproj -scheme ContraHD -sdk iphonesimulator -configuration Debug CODE_SIGNING_ALLOWED=NO build
```
设备归档由自己的 Team 签名：
```sh
xcodebuild -project ContraHD.xcodeproj -scheme ContraHD -configuration Release -destination 'generic/platform=iOS' -archivePath build/ContraHD.xcarchive DEVELOPMENT_TEAM=你的TEAM archive
```
然后 Xcode Organizer 导出开发/Ad Hoc/TestFlight 包，具体方式取决于自己的账号和设备。没有共享证书或私钥。清理应用会清除本地存档；后台先暂停和保存，回前台手动继续。音乐在首次触屏后开始。iOS AAC 已附带，原始 OGG 留在交接源码。先验证菜单、多指操作、后台存档、WebGL/图片/音乐解码与八关，再扩展适配；当前没有 iOS 测试通过的声明。

WKURLSchemeHandler 官方资料：https://developer.apple.com/documentation/webkit/wkurlschemehandler
设备签名：https://developer.apple.com/documentation/xcode/running-your-app-on-simulated-or-physical-devices
