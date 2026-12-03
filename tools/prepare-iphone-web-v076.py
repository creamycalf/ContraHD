from pathlib import Path
import shutil,subprocess,json,zipfile,hashlib
R=Path(__file__).resolve().parents[1];P=R/'dist/ContraHD-iPhone-Web-v076';P.mkdir(exist_ok=True);Q=R/'verification-v076-mobile'
shutil.copytree(R/'build-cache/mobile-v076-assets/www',P/'www',dirs_exist_ok=True)
subprocess.run([r'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe','/nologo','/optimize+','/target:exe','/out:'+str(P/'ContraHD-LocalServer.exe'),str(R/'mobile/web/LocalServer-v076.cs')],check=True)
shutil.copy2(R/'mobile/ios-v076/Resources/Assets.xcassets/AppIcon.appiconset/icon-1024-1.png',P/'www/apple-touch-icon.png')
index=P/'www/pc-app/index.html';s=index.read_text('utf8').replace('</head>','<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="魂斗罗HD"><link rel="apple-touch-icon" href="../apple-touch-icon.png"></head>');index.write_text(s,encoding='utf8')
(P/'先读我.txt').write_text('''魂斗罗HD v076：Windows + iPhone 局域网游玩

1. 完整解压本文件夹，双击 ContraHD-LocalServer.exe，保持窗口打开。
2. 电脑和iPhone连同一个Wi-Fi。Windows如询问网络权限，允许专用网络访问。
3. 在iPhone Safari输入窗口PHONE行显示的 http://电脑IP:8766/pc-app/ 地址，横过手机游玩。
4. 开始游戏→选蓝/红主角→出发。普通3命、原版加命、秘籍30命，挑战固定3命；八关默认开放。初次触屏后开启声音。
5. Safari分享菜单可添加到主屏幕；这仍是局域网网页，需要电脑开着、同Wi-Fi，不能当作离线安装IPA。后台会暂停，回来点继续。

存档保存在当前Safari/主屏幕应用的该地址本地，IP或端口变了、清除网站数据后可能看不到原存档；可在路由器为电脑固定局域网IP。Safari与主屏幕入口可能是不同存储容器，不要假定共享。
没有自动修改防火墙或外网发布。打不开时确认专用网络防火墙允许此程序、未启用访客Wi-Fi隔离，先在电脑浏览器打开PC test地址；必要时把窗口PHONE地址发给同网手机手动输入。端口占用可在命令行运行 ContraHD-LocalServer.exe 8767，并使用对应端口。

Windows10/11自带.NET Framework4.x运行环境通常可直接打开；服务器源码LocalServer-v076.cs在交接project/mobile/web中。不依赖安装Python或Node，不发送游戏数据到外部服务器。当前只完成Windows本地HTTP/资源测试及Chromium触控检查，未连接iPhone实测。原生iOS工程另附，IPA仍需Mac/Xcode或macOS构建服务编译与账号签名。
''',encoding='utf8')
z=P.with_suffix('.zip')
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED,compresslevel=3,allowZip64=True) as a:
 for f in P.rglob('*'):
  if f.is_file():a.write(f,Path(P.name)/f.relative_to(P))
with zipfile.ZipFile(z) as a:assert a.testzip() is None
with z.open('rb') as f:digest=hashlib.file_digest(f,'sha256').hexdigest()
(Q/'iphone-web-release.json').write_text(json.dumps({'file':z.name,'bytes':z.stat().st_size,'sha256':digest,'server':'Windows .NET Framework TCP HTTP read-only','port':8766,'physicalIPhoneTested':False,'requiresPCOnSameLAN':True,'nativeIPA':False},indent=2),encoding='utf8');print(z,z.stat().st_size,flush=True)
