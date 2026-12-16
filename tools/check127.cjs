const fs=require('fs'),path=require('path');
module.exports=async o=>{
 const {win,folder}=o;
 if(folder.includes('feet127'))return require('./feet127.cjs')(o);
 if(folder.includes('continuous'))return require('./continuous126.cjs')(o);
 if(folder.includes('switch122'))return require('./check-v122.cjs')(o);
 win.show();
 const run=s=>win.webContents.executeJavaScript(s);
 for(let i=0;i<1200&&!await run('window.campaign059?.ready&&renderAssetsReady');i++)await new Promise(r=>setTimeout(r,100));
 const audit=[];
 for(const [w,h] of [[960,540],[1920,1080]]){
  win.setContentSize(w,h);await new Promise(r=>setTimeout(r,350));
  audit.push(await run("(()=>{const f=document.querySelector('#notice125'),b=f.getBoundingClientRect();return [f.querySelector('a').href,b.top,b.bottom,innerHeight,document.querySelector('#open-settings').getBoundingClientRect().bottom]})()"));
  fs.writeFileSync(path.join(folder,'home'+w+'.jpg'),(await win.webContents.capturePage()).resize({width:960}).toJPEG(95));
 }
 fs.writeFileSync(path.join(folder,'home.json'),JSON.stringify(audit));
 return require('./check-v117.cjs')(o);
};
