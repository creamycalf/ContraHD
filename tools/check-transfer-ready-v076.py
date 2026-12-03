from pathlib import Path
import hashlib,json,plistlib,re,zipfile,shutil,urllib.request,tarfile,io
R=Path(__file__).resolve().parents[1];Q=R/'verification-v076-mobile'
def sha(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
G=R/'dist/ContraHD-PC-v075-99Lives/resources/app/game'
(R/'private').mkdir(exist_ok=True);shutil.copy2(G.parent/'private/local-game.nes',R/'private/local-game.nes')
assert hashlib.sha1((R/'private/local-game.nes').read_bytes()).hexdigest()=='376836361f404c815d404e1d5903d5d11f4eff0e'
checked=[];overrides=[]
for row in json.loads((R/'mobile/runtime-files-v076.json').read_text('utf8')):
 p=R/row['path'];p=R/'pc-app/preview-v075.html' if row['path']=='pc-app/index.html' else p
 if not p.is_file() or sha(p)!=row['sha256']:
  source=G/row['path'];assert source.is_file() and sha(source)==row['sha256'];dst=R/'mobile/runtime-overrides-v075'/row['path'];dst.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(source,dst);overrides.append(row['path'])
 checked.append(row['path'])
P=R/'mobile/ios-v076';info=plistlib.loads((P/'Source/Info.plist').read_bytes());assert info['UISupportedInterfaceOrientations']==['UIInterfaceOrientationLandscapeLeft','UIInterfaceOrientationLandscapeRight']
s=(P/'ContraHD.xcodeproj/project.pbxproj').read_text('utf8');definitions=re.findall(r'^([A-F0-9]{24}) =',s,re.M);refs=re.findall(r'\b[A-F0-9]{24}\b',s);assert len(set(definitions))==len(definitions) and set(refs)==set(definitions)
for file in ['AppDelegate.swift','SceneDelegate.swift','GameViewController.swift','LocalAssetsHandler.swift']:assert (P/'Source'/file).is_file()
files=json.loads((Q/'asset-manifest.json').read_text('utf8'))['files']
for row in files:assert sha(P/'Resources/www'/row['path'])==row['sha256'],row['path']
icons=json.loads((P/'Resources/Assets.xcassets/AppIcon.appiconset/Contents.json').read_text('utf8'))
for row in icons['images']:assert (P/'Resources/Assets.xcassets/AppIcon.appiconset'/row['filename']).is_file()
with zipfile.ZipFile(R/'dist/ContraHD-iOS-v076-Project.zip') as z:assert z.testzip() is None
babel=R/'tools/vendor/BABEL-LICENSE.txt'
if not babel.exists():
 meta=json.loads((R/'tools/vendor/babel-source.json').read_text('utf8'));data=urllib.request.urlopen(meta['dist']['tarball'],timeout=30).read();assert hashlib.sha1(data).hexdigest()==meta['dist']['shasum']
 with tarfile.open(fileobj=io.BytesIO(data),mode='r:gz') as tar:babel.write_bytes(tar.extractfile('package/LICENSE').read())
report={'portableRuntimeSourcesVerified':len(checked),'originalProductOverrides':overrides,'ROMsha1':hashlib.sha1((R/'private/local-game.nes').read_bytes()).hexdigest(),'ios':{'plistRead':True,'pbxUniqueObjects':len(definitions),'allReferencesResolve':True,'resourceHashesMatch':len(files),'zipCRC':True,'macOSCompiled':False,'signedIPA':False,'physicalDeviceTested':False},'babelLicenseCopied':True}
(Q/'transfer-readiness.json').write_text(json.dumps(report,indent=2),encoding='utf8');print(json.dumps(report),flush=True)
