"""Prepare an independent portable PC trial, retaining all previous releases."""
from pathlib import Path
import shutil,json,hashlib
R=Path(__file__).resolve().parents[1];P=R/'dist/ContraHD-PC-v099-NewArt-Test'
old=R/'dist/ContraHD-PC-v081-Trial';T=R/'build-cache/new-art-trial-assets/www'
shutil.copytree(old,P,dirs_exist_ok=True)
shell=P/'resources/app';game=shell/'game'
for folder in ['pc-app','playtest','art']:shutil.copytree(T/folder,game/folder,dirs_exist_ok=True)
html=(R/'pc-app/preview.html').read_text(encoding='utf8').replace('<script src="boot-v063.js">','<script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;</script><script src="boot-v063.js">').replace('v0.75 · 99命通关测试版','v099 新美术PC测试版')
for name in ['index.html','preview.html']:(game/'pc-app'/name).write_text(html,encoding='utf8')
main=(old/'resources/app/main.cjs').read_text(encoding='utf8').replace('ContraHD-99Life-Test-v064','ContraHD-NewArt-PC-v099').replace('魂斗罗 HD · PC 开发预览','魂斗罗 HD · v099 新美术测试')
main=main.replace('魂斗罗 HD · v081 场景试玩','魂斗罗 HD · v099 新美术测试')
main=main.replace("const diagnostic=process.argv.find(a=>a.startsWith('--verify-dir='));","const diagnostic=process.argv.find(a=>a.startsWith('--verify-dir='));const artSmoke=process.argv.find(a=>a.startsWith('--art-smoke-dir='));if(artSmoke){app.setPath('userData',path.resolve(artSmoke.slice(16),'profile'));}")
main=main.replace('show:!diagnostic,','show:!diagnostic&&!artSmoke,').replace('if(!diagnostic)win.maximize();','if(!diagnostic&&!artSmoke)win.maximize();')
hook="""
 if(artSmoke){
  const folder=path.resolve(artSmoke.slice(16));fs.mkdirSync(folder,{recursive:true});
  try{for(let i=0;!await win.webContents.executeJavaScript('window.campaign059?.ready&&renderAssetsReady');i++){if(i>900)throw Error('Art boot timeout');await new Promise(r=>setTimeout(r,100));}
   const report={defaultArt:await win.webContents.executeJavaScript('document.getElementById("new-art-trial").checked'),stages:[]};
   for(const stage of [0,7]){await win.webContents.executeJavaScript('(async()=>{verifying=true;await campaign059.start('+stage+',"campaign","blue");paused=true;await renderer.trialScenes.apply('+ (stage+1) +');paint();paint();})()');await new Promise(r=>setTimeout(r,200));report.stages.push(await win.webContents.executeJavaScript('({stage:level+1,newArtReady:renderer.trialScenes.originals.has(level+1),gl:renderer.gl.getError(),firstFire:window.CONTRA_FIRST_FIRE_CANDIDATE})'));fs.writeFileSync(path.join(folder,'stage-'+(stage+1)+'.png'),(await win.webContents.capturePage()).toPNG());}
   report.passed=report.defaultArt&&report.stages.every(s=>s.newArtReady&&s.gl===0&&s.firstFire===false);fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2));
  }catch(e){fs.writeFileSync(path.join(folder,'error.txt'),e.stack);}app.quit();return;
 }
"""
main=main.replace(" const check=process.argv.find(a=>a.startsWith('--verify-dir='));",hook+" const check=process.argv.find(a=>a.startsWith('--verify-dir='));")
(shell/'main.cjs').write_text(main,encoding='utf8')
package=json.loads((shell/'package.json').read_text(encoding='utf8'));package['version']='0.99.0-art-test';(shell/'package.json').write_text(json.dumps(package,indent=2),encoding='utf8')
shutil.copy2(R/'private/local-game.nes',shell/'private/local-game.nes')
(P/'先读我.txt').write_text('魂斗罗HD v099 新美术PC测试版\n运行 ContraHD.exe。独立测试存档，不覆盖旧版。新版美术默认开，可在设置切回原版。第1/8关为已通过局部A图块，其余和Boss保留原素材。水流保留，树叶动态关闭，首次开火候选默认关闭。PC普通测试开局99命；手机规则独立。未完成八关连续实战与手机性能验收。\n',encoding='utf8')
report=dict(status='候选',path=str(P),entry=str(P/'ContraHD.exe'),version='0.99.0-art-test',separateUserData='ContraHD-NewArt-PC-v099',newArtDefault=True,firstFireDefault=False,foliage=False,stage1='passing first tile',stage8='two passing tiles',sourceSHA256=hashlib.sha256((R/'pc-app/new-art-trial.js').read_bytes()).hexdigest())
(R/'docs/PC_ART_TRIAL_V099.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(report,ensure_ascii=False))
