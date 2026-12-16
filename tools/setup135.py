from pathlib import Path
import shutil,json,zipfile,subprocess,hashlib,struct,os
R=Path(__file__).resolve().parents[1]
B=R/'build-cache/pc135'
S=R/'dist/ContraHD-PC-v134-R1-Review'
A=B/'resources/app'
G=A/'game'
for name in ['locales','resources/app']:
 (B/name).mkdir(exist_ok=True,parents=True)
shutil.copytree(S/'locales',B/'locales',dirs_exist_ok=True)
for f in S.iterdir():
 if f.is_file() and f.suffix not in ['.txt','.md','.json'] or f.name=='vk_swiftshader_icd.json':shutil.copy2(f,B)
for name in ['campaign-store-v059.cjs','preload.cjs','music-settings-v055.cjs']:shutil.copy2(S/'resources/app'/name,A)
(A/'package.json').write_text(json.dumps(dict(name='contrahd',version='0.135.0',main='main.cjs')))
for name in ['art','playtest','pc-app']:
 src=R/'build-cache/public135/www'/name if name!='pc-app' else R/name
 shutil.copytree(src,G/name,dirs_exist_ok=True,ignore=shutil.ignore_patterns('*.m4a','*.nes','*.log'))
html=(R/'pc-app/preview.html').read_text('utf8').replace('<head>','<head><script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;window.CONTRA_PC_FULL_ATLAS=true;</script>',1)
(G/'pc-app/index.html').write_text(html,'utf8')
s=(S/'resources/app/main.cjs').read_text('utf8')
s=s[:s.index('const rom=')]+"""app.setPath('userData',path.join(app.getPath('appData'),'ContraHD'));
const rom=path.join(app.getPath('userData'),'game.nes');
const diagnostic=false,artSmoke=false,campaignCheck=false,wideSmoke=false;
let win,server;
require('./music-settings-v055.cjs')(app,ipcMain);
require('./campaign-store-v059.cjs')(app,ipcMain);
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
"""+s[s.index('const mime='):]
s=s[:s.index(' if(wideSmoke){')]+ '});\n'+s[s.index("ipcMain.handle('fullscreen'"):]
s=s.replace('v134 音量与显示 修复验证','0.135').replace(' const port=await startServer();',""" const {dialog}=require('electron');
 const valid=p=>fs.existsSync(p)&&fs.statSync(p).size<1048576&&require('crypto').createHash('sha1').update(fs.readFileSync(p)).digest('hex')==='376836361f404c815d404e1d5903d5d11f4eff0e';
 while(!valid(rom)){
  const result=await dialog.showOpenDialog({title:'选择自备日版游戏文件，仅保存在本机',filters:[{name:'NES',extensions:['nes']}],properties:['openFile']});
  if(result.canceled)return app.quit();
  if(!valid(result.filePaths[0])){dialog.showErrorBox('游戏文件不匹配','请选择匹配的日版游戏文件。');continue;}
  fs.mkdirSync(path.dirname(rom),{recursive:true});fs.copyFileSync(result.filePaths[0],rom);
 }
 const port=await startServer();""")
(A/'main.cjs').write_text(s,'utf8')
subprocess.run(['node','--check',str(A/'main.cjs')],check=True)
stub=R/'build-cache/installer135.exe'
csc=Path(os.environ['WINDIR'])/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
subprocess.run([str(csc),'/nologo','/target:winexe','/platform:x64','/codepage:65001','/r:System.IO.Compression.dll','/r:System.IO.Compression.FileSystem.dll','/out:'+str(stub),str(R/'tools/Setup135.cs')],check=True)
z=stub.with_suffix('.zip')
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED,compresslevel=1) as a:
 for p in B.rglob('*'):
  if p.is_file():
   assert p.suffix.lower() not in ['.nes','.p12','.pass','.keystore','.sav']
   a.write(p,p.relative_to(B))
out=R/'dist/ContraHD-Setup-v0.135.exe'
with out.open('xb') as dest,z.open('rb') as src:
 dest.write(stub.read_bytes());h=hashlib.sha256()
 while data:=src.read(1048576):h.update(data);dest.write(data)
 dest.write(struct.pack('<Q',z.stat().st_size)+h.digest())
print(out)