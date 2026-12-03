from pathlib import Path
import shutil,json,hashlib,sys,zipfile,time
R=Path(__file__).resolve().parents[1];Q=R/'verification-v075';OLD=R/'dist/ContraHD-PC-v073-99Lives';P=R/'dist/ContraHD-PC-v075-99Lives';G=P/'resources/app/game'
files=['visual-v075.js','game-modern-v075.js','preview-v075.html']
def sha(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
if '--finalize' not in sys.argv:
 if not P.exists():shutil.copytree(OLD,P)
 for n in files:shutil.copy2(R/'pc-app'/n,G/'pc-app'/n)
 shutil.copy2(G/'pc-app/preview-v075.html',G/'pc-app/index.html')
 p=P/'resources/app/package.json';j=json.loads(p.read_text('utf8'));j['version']='0.75.0';p.write_text(json.dumps(j,indent=2),encoding='utf8')
 allowed={'resources/app/package.json','resources/app/game/pc-app/index.html','HANDOFF.md','交接说明.md','README.txt','先读我.txt'};count=0
 for p in OLD.rglob('*'):
  if p.is_file() and p.relative_to(OLD).as_posix() not in allowed:assert sha(p)==sha(P/p.relative_to(OLD)),p;count+=1
 (Q/'package.json').write_text(json.dumps({'preservedFiles':count,'sourceFiles':{n:sha(R/'pc-app'/n) for n in files},'previousZipSHA256':sha(OLD.with_suffix('.zip')),'saveProfile':'ContraHD-99Life-Test-v064'},indent=2),encoding='utf8')
 print('PREPARED',P,count,flush=True)
else:
 for mode in ['source','package']:
  j=json.loads((Q/f'{mode}-report.json').read_text('utf8'));assert not j['paintWrites'] and not j['glErrors'] and not j['consoleErrors'];assert all(j[f'cpuMatched{s}'] for s in [5,6,7])
 assert json.loads((Q/'executable-final/pc-verification.json').read_text('utf8'))['passed']
 meta=json.loads((Q/'package.json').read_text('utf8'));assert meta['previousZipSHA256']==sha(OLD.with_suffix('.zip'))
 for n,v in meta['sourceFiles'].items():assert v==sha(R/'pc-app'/n)==sha(G/'pc-app'/n)
 for n in ['HANDOFF.md','交接说明.md']:shutil.copy2(Q/'HANDOFF.md',P/n)
 for n in ['README.txt','先读我.txt']:(P/n).write_text('魂斗罗 HD PC v075\n运行 ContraHD.exe。\n第六关机械Boss钢甲提亮；第七关刺墙破坏后露出通道，清除残余尖刺。第五关Boss保留原版瞬移/隐去时段。\n测试版八关全开，普通默认99命，标题秘籍可开30命，挑战固定3命；设置中可自定义按键。\n原版游戏逻辑、音乐和存档身份保留。\n',encoding='utf8')
 archive=P.with_suffix('.zip');assert not archive.exists();last=time.monotonic()
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
  for i,p in enumerate(p for p in P.rglob('*') if p.is_file()):
   z.write(p,p.relative_to(P.parent).as_posix())
   if time.monotonic()-last>20:print('ZIP',i,flush=True);last=time.monotonic()
 with zipfile.ZipFile(archive) as z:assert z.testzip() is None
 (Q/'release.json').write_text(json.dumps({'file':str(archive),'bytes':archive.stat().st_size,'sha256':sha(archive),'crcPassed':True},indent=2),encoding='utf8');print('RELEASE',archive,flush=True)
