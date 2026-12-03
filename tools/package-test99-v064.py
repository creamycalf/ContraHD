from pathlib import Path
import json,shutil,hashlib,sys,zipfile,time
R=Path(__file__).resolve().parents[1];Q=R/'verification-v064-test99';P=R/'dist/ContraHD-PC-v064-99Lives';OLD=R/'dist/ContraHD-PC-v063'
def sha(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
if '--finalize' not in sys.argv:
 p=R/'pc-app/campaign-v064-test99.js';s=p.read_text('utf8');start=s.index(' window.runVerification=');end=s.index('\n})();',start)
 s=s[:start]+(R/'tools/verify-test99-v064.js').read_text('utf8')+s[end:]
 s=s.replace("localStorage.setItem('contra-hd-campaign-v059'","localStorage.setItem('contra-hd-campaign-v064-test99'").replace("localStorage.getItem('contra-hd-campaign-v059'","localStorage.getItem('contra-hd-campaign-v064-test99'").replace("localStorage.getItem('contra-hd-save')","localStorage.getItem('contra-hd-save-test99-v064')")
 p.write_text(s,encoding='utf8')
 p=R/'pc-app/preview-v064-test99.html';s=p.read_text('utf8').replace('初始三条命，保留原版分数加命。','测试版初始99条命，保留原版分数加命。').replace('新的征程，从第一关出发','99命测试，从第一关出发');p.write_text(s,encoding='utf8')
 assert not P.exists();shutil.copytree(OLD,P)
 pc=P/'resources/app/game/pc-app';shell=P/'resources/app'
 for n in ['preview-v064-test99.html','campaign-v064-test99.js']:shutil.copy2(R/'pc-app'/n,pc/n)
 shutil.copy2(pc/'preview-v064-test99.html',pc/'index.html');shutil.copy2(R/'pc-shell/main-v064-test99.cjs',shell/'main.cjs')
 d=json.loads((shell/'package.json').read_text('utf8'));d['version']='0.64.0';(shell/'package.json').write_text(json.dumps(d,indent=2),encoding='utf8')
 kept=0
 for f in (OLD/'resources/app/game').rglob('*'):
  if f.is_file() and f.relative_to(OLD/'resources/app/game').as_posix()!='pc-app/index.html':assert sha(f)==sha(P/f.relative_to(OLD));kept+=1
 for n in ['private/local-game.nes','preload.cjs','campaign-store-v059.cjs','music-settings-v055.cjs']:assert sha(shell/n)==sha(OLD/'resources/app'/n)
 assert 'ContraHD-99Life-Test-v064'in(shell/'main.cjs').read_text('utf8')
 report=dict(passed=True,preservedGameFiles=kept,separateUserData='ContraHD-99Life-Test-v064',formalV063ZipSHA256=sha(R/'dist/ContraHD-PC-v063.zip'),sourceSHA256=sha(R/'pc-app/campaign-v064-test99.js'))
 (Q/'package.json').write_text(json.dumps(report,indent=2),encoding='utf8');print('99-life test package prepared. Formal version and existing progress preserved.',flush=True)
else:
 report=json.loads((Q/'executable/pc-verification.json').read_text('utf8'));assert report['passed']
 meta=json.loads((Q/'package.json').read_text('utf8'));assert meta['passed'];assert meta['formalV063ZipSHA256']==sha(R/'dist/ContraHD-PC-v063.zip');assert meta['sourceSHA256']==sha(P/'resources/app/game/pc-app/campaign-v064-test99.js')
 h=(Q/'HANDOFF.md').read_text('utf8')
 for n in ['HANDOFF.md','交接说明.md']:(P/n).write_text(h,encoding='utf8')
 (P/'先读我.txt').write_text('魂斗罗HD v064 · 99命通关测试版\n运行 ContraHD.exe，选择开始游戏→闯关模式，初始99条命。保留分数加命，死亡正常消耗，续关从当前关起点重新给99命，存档继续不补命。挑战模式仍是3命。测试版独立存档，不覆盖正式版。高清失败切换修复和无兼容入口均保留。\n',encoding='utf8')
 (P/'README.txt').write_text('ContraHD v064 / 99 Lives Test Edition. Run ContraHD.exe. Campaign starts with 99 lives. Independent test save. Challenge remains 3 lives. See HANDOFF.md.\n',encoding='utf8')
 (P/'verification-v064-test99.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
 (R/'launch-test99-v064.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v064-99Lives\\ContraHD.exe"\n',encoding='utf8')
 archive=R/'dist/ContraHD-PC-v064-99Lives.zip';assert not archive.exists();last=time.monotonic()
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6)as z:
  files=sorted(p for p in P.rglob('*')if p.is_file())
  for i,f in enumerate(files):
   z.write(f,f.relative_to(P.parent).as_posix())
   if time.monotonic()-last>20:print(f'ZIP {i+1}/{len(files)}',flush=True);last=time.monotonic()
 with zipfile.ZipFile(archive)as z:assert z.testzip()is None
 release=dict(file=str(archive),bytes=archive.stat().st_size,sha256=sha(archive),crcPassed=True)
 (Q/'release.json').write_text(json.dumps(release,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(release,ensure_ascii=True),flush=True)
