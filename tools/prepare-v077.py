"""Additive UI/icon release; retain v075/v076 source and products."""
from pathlib import Path
import argparse,json,shutil,subprocess,sys,struct,ctypes
from PIL import Image
R=Path(__file__).resolve().parents[1]
ap=argparse.ArgumentParser();ap.add_argument('--icon',required=True);args=ap.parse_args()
art=R/'art/v077-app-icon';art.mkdir(parents=True,exist_ok=True)
if Path(args.icon).resolve()!=(art/'source.png').resolve():shutil.copy2(args.icon,art/'source.png')
im=Image.open(art/'source.png').convert('RGB');im.resize((1024,1024),Image.Resampling.LANCZOS).save(art/'icon-1024.png')
im.resize((256,256),Image.Resampling.LANCZOS).save(art/'contrahd.ico',sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])
(art/'provenance.json').write_text(json.dumps({'tool':'built-in image_gen','sourceSize':im.size,'brief':'Contra HD commando with red headband and silver rifle; teal jungle and orange explosion; no text; square adaptive safe composition','outputs':['icon-1024.png','contrahd.ico']},ensure_ascii=False,indent=2),encoding='utf8')
ending=(R/'pc-app/ending-v048.js').read_text('utf8').replace('魔杰','魔杰【大的魔杰座】')
(R/'pc-app/ending-v077.js').write_text(ending,encoding='utf8')
html=(R/'pc-app/preview-v075.html').read_text('utf8').replace('ending-v048.js','ending-v077.js').replace('魔杰','魔杰【大的魔杰座】')
def inject(html):
 return html.replace('</head>','<link rel="icon" href="../art/v077-app-icon/icon-1024.png"><link rel="stylesheet" href="viewport-v077.css"></head>').replace('</body>','<script src="interface-v077.js"></script></body>')
(R/'pc-app/preview-v077.html').write_text(inject(html),encoding='utf8')
subprocess.run([sys.executable,str(R/'tools/build-pc-v075-portable.py'),'--out','dist/ContraHD-PC-v077'],check=True)
P=R/'dist/ContraHD-PC-v077';G=P/'resources/app/game'
def apply(root):
 for name in ['viewport-v077.css','interface-v077.js','ending-v077.js']:shutil.copy2(R/'pc-app'/name,root/'pc-app'/name)
 shutil.copytree(art,root/'art/v077-app-icon',dirs_exist_ok=True)
apply(G);(G/'pc-app/index.html').write_text(inject(html),encoding='utf8')
main=P/'resources/app/main.cjs';s=main.read_text('utf8').replace("title:'魂斗罗 HD · PC 开发预览'","icon:path.join(root,'art/v077-app-icon/icon-1024.png'),title:'魂斗罗 HD'");s=s.replace('if(!diagnostic){let closing=false;','if(!diagnostic)win.maximize();\n if(!diagnostic){let closing=false;');main.write_text(s,encoding='utf8')
meta=P/'resources/app/package.json';j=json.loads(meta.read_text());j['version']='0.77.0';meta.write_text(json.dumps(j),encoding='utf8')
# Embed icon in the Windows executable as well as the BrowserWindow/taskbar.
ico=(art/'contrahd.ico').read_bytes();count=struct.unpack_from('<H',ico,4)[0];group=bytearray(ico[:6]);kernel=ctypes.WinDLL('kernel32',use_last_error=True)
kernel.BeginUpdateResourceW.argtypes=[ctypes.c_wchar_p,ctypes.c_bool];kernel.BeginUpdateResourceW.restype=ctypes.c_void_p
kernel.UpdateResourceW.argtypes=[ctypes.c_void_p,ctypes.c_void_p,ctypes.c_void_p,ctypes.c_ushort,ctypes.c_void_p,ctypes.c_uint];kernel.EndUpdateResourceW.argtypes=[ctypes.c_void_p,ctypes.c_bool]
handle=kernel.BeginUpdateResourceW(str(P/'ContraHD.exe'),False);assert handle
for n in range(count):
 entry=ico[6+n*16:22+n*16];size,offset=struct.unpack_from('<II',entry,8);data=ico[offset:offset+size];buf=ctypes.create_string_buffer(data);assert kernel.UpdateResourceW(handle,3,n+1,1033,buf,len(data));group.extend(entry[:12]+struct.pack('<H',n+1))
buf=ctypes.create_string_buffer(bytes(group));assert kernel.UpdateResourceW(handle,14,1,1033,buf,len(group));assert kernel.EndUpdateResourceW(handle,False)
subprocess.run([sys.executable,str(R/'tools/prepare-mobile-v076.py')],check=True)
T=R/'build-cache/mobile-v076-assets/www';apply(T)
index=T/'pc-app/index.html';s=index.read_text('utf8').replace('ending-v048.js','ending-v077.js').replace('魔杰','魔杰【大的魔杰座】');index.write_text(inject(s),encoding='utf8')
# The native mobile lifecycle continues calling mobilePause/mobileBack.
subprocess.run(['node',str(R/'tools/transform-mobile-v076.cjs')],check=True)
subprocess.run([sys.executable,str(R/'tools/prepare-android-v076.py')],check=True)
A=R/'mobile/android-v077';shutil.copytree(R/'mobile/android-v076',A,ignore=shutil.ignore_patterns('build','.gradle','local.properties'),dirs_exist_ok=True)
grad=A/'app/build.gradle';grad.write_text(grad.read_text('utf8').replace('versionCode 76','versionCode 77').replace("0.76-mobile","0.77-mobile").replace("applicationId 'local.contrahd.playtest'","applicationId 'local.contrahd.playtest.v077'"),encoding='utf8')
manifest=A/'app/src/main/AndroidManifest.xml';manifest.write_text(manifest.read_text('utf8').replace('@drawable/ic_launcher','@mipmap/ic_launcher'),encoding='utf8')
res=A/'app/src/main/res'
for folder,size in [('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)]:
 d=res/('mipmap-'+folder);d.mkdir(parents=True,exist_ok=True);im.resize((size,size),Image.Resampling.LANCZOS).save(d/'ic_launcher.png')
d=res/'drawable';d.mkdir(exist_ok=True);im.resize((432,432),Image.Resampling.LANCZOS).save(d/'icon_art.png')
d=res/'mipmap-anydpi-v26';d.mkdir(exist_ok=True);(d/'ic_launcher.xml').write_text('<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@android:color/black"/><foreground android:drawable="@drawable/icon_art"/></adaptive-icon>',encoding='utf8')
I=R/'mobile/ios-v077';shutil.copytree(R/'mobile/ios-v076',I,ignore=shutil.ignore_patterns('www'),dirs_exist_ok=True);shutil.copytree(T,I/'Resources/www',dirs_exist_ok=True)
pbx=I/'ContraHD.xcodeproj/project.pbxproj';pbx.write_text(pbx.read_text('utf8').replace('CURRENT_PROJECT_VERSION = 76','CURRENT_PROJECT_VERSION = 77').replace('MARKETING_VERSION = 0.76','MARKETING_VERSION = 0.77'),encoding='utf8')
icons=I/'Resources/Assets.xcassets/AppIcon.appiconset';j=json.loads((icons/'Contents.json').read_text('utf8'))
for entry in j['images']:
 size=round(float(entry['size'].split('x')[0])*float(entry['scale'].rstrip('x')));im.resize((size,size),Image.Resampling.LANCZOS).save(icons/entry['filename'])
(P/'README.txt').write_text('魂斗罗HD v077。运行 ContraHD.exe，保留整个目录。默认铺满窗口，设置可保持原始比例。Esc / Enter 暂停，暂停面板提供继续、设置、保存与返回菜单。PC延续99命测试规则，手机普通3命；原有存档路径保持。\n',encoding='utf8')
print('Prepared PC, Android and iOS v077',flush=True)
