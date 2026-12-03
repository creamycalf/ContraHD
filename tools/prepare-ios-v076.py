"""Generate a dependency-free Xcode project; sync FINAL transformed web resources.
Windows can prepare/static-check it. Only macOS/Xcode can compile and sign it.
"""
from pathlib import Path
import hashlib,json,plistlib,shutil,zipfile
R=Path(__file__).resolve().parents[1];P=R/'mobile/ios-v076';S=P/'Source';S.mkdir(parents=True,exist_ok=True)
def put(p,s):p.parent.mkdir(parents=True,exist_ok=True);p.write_text(s,encoding='utf8')
info={'CFBundleDevelopmentRegion':'zh_CN','CFBundleDisplayName':'魂斗罗HD','CFBundleExecutable':'$(EXECUTABLE_NAME)','CFBundleIdentifier':'$(PRODUCT_BUNDLE_IDENTIFIER)','CFBundleInfoDictionaryVersion':'6.0','CFBundleName':'$(PRODUCT_NAME)','CFBundlePackageType':'APPL','CFBundleShortVersionString':'$(MARKETING_VERSION)','CFBundleVersion':'$(CURRENT_PROJECT_VERSION)','LSRequiresIPhoneOS':True,'UIApplicationSceneManifest':{'UIApplicationSupportsMultipleScenes':False,'UISceneConfigurations':{}},'UILaunchScreen':{},'UIRequiresFullScreen':True,'UIViewControllerBasedStatusBarAppearance':True,'UISupportedInterfaceOrientations':['UIInterfaceOrientationLandscapeLeft','UIInterfaceOrientationLandscapeRight'],'UISupportedInterfaceOrientations~ipad':['UIInterfaceOrientationLandscapeLeft','UIInterfaceOrientationLandscapeRight']}
(S/'Info.plist').write_bytes(plistlib.dumps(info))
# Reuse the exact two-colour Android launcher design; no new game artwork.
icons=P/'Resources/Assets.xcassets/AppIcon.appiconset';icons.mkdir(parents=True,exist_ok=True)
from PIL import Image,ImageDraw
base=Image.new('RGB',(1080,1080),'#0B171D');draw=ImageDraw.Draw(base)
draw.polygon([(240,230),(840,230),(840,360),(400,360),(400,720),(840,720),(840,850),(240,850)],fill='#D66932')
draw.polygon([(490,460),(580,460),(580,540),(710,540),(710,460),(800,460),(800,710),(710,710),(710,620),(580,620),(580,710),(490,710)],fill='#E5C68D')
entries=[]
for idiom,size,scale in [('iphone',20,2),('iphone',20,3),('iphone',29,2),('iphone',29,3),('iphone',40,2),('iphone',40,3),('iphone',60,2),('iphone',60,3),('ipad',20,1),('ipad',20,2),('ipad',29,1),('ipad',29,2),('ipad',40,1),('ipad',40,2),('ipad',76,1),('ipad',76,2),('ipad',83.5,2),('ios-marketing',1024,1)]:
 name=f'icon-{size}-{scale}.png';px=int(size*scale);base.resize((px,px),Image.Resampling.LANCZOS).save(icons/name);entries.append({'idiom':idiom,'size':f'{size}x{size}','scale':f'{scale}x','filename':name})
put(icons/'Contents.json',json.dumps({'images':entries,'info':{'version':1,'author':'xcode'}},indent=2));put(icons.parent/'Contents.json',json.dumps({'info':{'version':1,'author':'xcode'}}))
uid=lambda n:hashlib.sha1(n.encode()).hexdigest()[:24].upper()
objects=[]
def obj(name,body):objects.append(f'{uid(name)} = {{ {body} }};');return uid(name)
swift=['AppDelegate.swift','SceneDelegate.swift','GameViewController.swift','LocalAssetsHandler.swift']
src=[]
for f in swift:
 ref=obj(f,'isa = PBXFileReference; lastKnownFileType = sourcecode.swift; path = Source/'+f+'; sourceTree = "<group>";')
 src.append(obj('build'+f,f'isa = PBXBuildFile; fileRef = {ref};'))
refs=[];res=[]
for name,typ in [('www','folder'),('Assets.xcassets','folder.assetcatalog')]:
 ref=obj(name,f'isa = PBXFileReference; lastKnownFileType = {typ}; path = Resources/{name}; sourceTree = "<group>";');refs.append(ref);res.append(obj('build'+name,f'isa = PBXBuildFile; fileRef = {ref};'))
appref=obj('appref','isa = PBXFileReference; explicitFileType = wrapper.application; path = ContraHD.app; sourceTree = BUILT_PRODUCTS_DIR;')
products=obj('products',f'isa = PBXGroup; children = ({appref},); name = Products; sourceTree = "<group>";')
group=obj('group',f'isa = PBXGroup; children = ({",".join([uid(f) for f in swift]+refs+[products])},); sourceTree = "<group>";')
sources=obj('sources',f'isa = PBXSourcesBuildPhase; buildActionMask = 2147483647; files = ({",".join(src)},); runOnlyForDeploymentPostprocessing = 0;')
resources=obj('resources',f'isa = PBXResourcesBuildPhase; buildActionMask = 2147483647; files = ({",".join(res)},); runOnlyForDeploymentPostprocessing = 0;')
frameworks=obj('frameworks','isa = PBXFrameworksBuildPhase; buildActionMask = 2147483647; files = (); runOnlyForDeploymentPostprocessing = 0;')
for mode in ['Debug','Release']:
 obj('p'+mode,f'isa = XCBuildConfiguration; name = {mode}; buildSettings = {{ SDKROOT = iphoneos; IPHONEOS_DEPLOYMENT_TARGET = 15.0; CLANG_ENABLE_MODULES = YES; SWIFT_VERSION = 5.0; }};')
 obj('t'+mode,f'isa = XCBuildConfiguration; name = {mode}; buildSettings = {{ ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon; CODE_SIGN_STYLE = Automatic; CURRENT_PROJECT_VERSION = 76; GENERATE_INFOPLIST_FILE = NO; INFOPLIST_FILE = Source/Info.plist; MARKETING_VERSION = 0.76; PRODUCT_BUNDLE_IDENTIFIER = local.contrahd.ios; PRODUCT_NAME = "$(TARGET_NAME)"; TARGETED_DEVICE_FAMILY = "1,2"; SUPPORTED_PLATFORMS = "iphoneos iphonesimulator"; SWIFT_OPTIMIZATION_LEVEL = {"-Onone" if mode=="Debug" else "-O"}; SWIFT_EMIT_LOC_STRINGS = YES; LD_RUNPATH_SEARCH_PATHS = "$(inherited) @executable_path/Frameworks"; }};')
for prefix in ['p','t']:obj(prefix+'list',f'isa = XCConfigurationList; buildConfigurations = ({uid(prefix+"Debug")},{uid(prefix+"Release")},); defaultConfigurationIsVisible = 0; defaultConfigurationName = Release;')
target=obj('target',f'isa = PBXNativeTarget; buildConfigurationList = {uid("tlist")}; buildPhases = ({sources},{frameworks},{resources},); buildRules = (); dependencies = (); name = ContraHD; productName = ContraHD; productReference = {appref}; productType = "com.apple.product-type.application";')
project=obj('project',f'isa = PBXProject; attributes = {{ LastUpgradeCheck = 1600; }}; buildConfigurationList = {uid("plist")}; compatibilityVersion = "Xcode 14.0"; developmentRegion = zh_CN; hasScannedForEncodings = 0; knownRegions = (zh_CN,en,Base,); mainGroup = {group}; productRefGroup = {products}; projectDirPath = ""; projectRoot = ""; targets = ({target},);')
put(P/'ContraHD.xcodeproj/project.pbxproj','// !$*UTF8*$!\n{ archiveVersion = 1; classes = {}; objectVersion = 56; objects = {\n'+'\n'.join(objects)+f'\n}}; rootObject = {project}; }}\n')
put(P/'ContraHD.xcodeproj/xcshareddata/xcschemes/ContraHD.xcscheme',f'''<?xml version="1.0" encoding="UTF-8"?><Scheme LastUpgradeVersion="1600" version="1.3"><BuildAction parallelizeBuildables="YES" buildImplicitDependencies="YES"><BuildActionEntries><BuildActionEntry buildForTesting="YES" buildForRunning="YES" buildForProfiling="YES" buildForArchiving="YES" buildForAnalyzing="YES"><BuildableReference BuildableIdentifier="primary" BlueprintIdentifier="{target}" BuildableName="ContraHD.app" BlueprintName="ContraHD" ReferencedContainer="container:ContraHD.xcodeproj"/></BuildActionEntry></BuildActionEntries></BuildAction><LaunchAction buildConfiguration="Debug" selectedDebuggerIdentifier="Xcode.DebuggerFoundation.Debugger.LLDB" selectedLauncherIdentifier="Xcode.IDEFoundation.Launcher.LLDB" launchStyle="0" useCustomWorkingDirectory="NO" ignoresPersistentStateOnLaunch="NO" debugDocumentVersioning="YES" allowLocationSimulation="YES"><BuildableProductRunnable runnableDebuggingMode="0"><BuildableReference BuildableIdentifier="primary" BlueprintIdentifier="{target}" BuildableName="ContraHD.app" BlueprintName="ContraHD" ReferencedContainer="container:ContraHD.xcodeproj"/></BuildableProductRunnable></LaunchAction><ProfileAction buildConfiguration="Release" shouldUseLaunchSchemeArgsEnv="YES" savedToolIdentifier="" useCustomWorkingDirectory="NO" debugDocumentVersioning="YES"/><AnalyzeAction buildConfiguration="Debug"/><ArchiveAction buildConfiguration="Release" revealArchiveInOrganizer="YES"/></Scheme>''')
shutil.copytree(R/'build-cache/mobile-v076-assets/www',P/'Resources/www',dirs_exist_ok=True)
put(P/'README.md','''# iOS 0.76 离线工程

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
''')
z=R/'dist/ContraHD-iOS-v076-Project.zip'
with zipfile.ZipFile(z,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=3,allowZip64=True) as archive:
 for f in P.rglob('*'):
  if f.is_file():archive.write(f,Path('ContraHD-iOS-v076')/f.relative_to(P))
with zipfile.ZipFile(z) as archive:assert archive.testzip() is None
print(z,z.stat().st_size,flush=True)
