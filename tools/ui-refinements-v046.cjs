'use strict';
module.exports=async(win,mode)=>{
 const click=async id=>{
  const center=await win.webContents.executeJavaScript('(()=>{const b=document.getElementById('+JSON.stringify(id)+'),r=b.getBoundingClientRect();if(b.disabled||!r.width||!r.height)throw Error("Control unavailable: "+b.id);return{x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)}})()');
  win.webContents.sendInputEvent({type:'mouseDown',...center,button:'left',clickCount:1});win.webContents.sendInputEvent({type:'mouseUp',...center,button:'left',clickCount:1});
  await new Promise(r=>setTimeout(r,80));
 };
 const checks={};
 if(mode!=='fallback'){
  await click('far-scenery');checks.farOff=await win.webContents.executeJavaScript('renderer.farEnabled===false');
  await click('far-scenery');checks.farOn=await win.webContents.executeJavaScript('renderer.farEnabled===true');
 }else{
  checks.farFallback=await win.webContents.executeJavaScript('!renderer.farReady[1]?.texture&&!renderer.farReady[5]?.texture&&document.getElementById("far-scenery").disabled&&!renderer.farEnabled');
  checks.detailFallback=await win.webContents.executeJavaScript('!renderer.detailReady&&document.getElementById("surface-detail").disabled');
 }
 if(mode!=='fallback'){await click('surface-detail');checks.detailOff=await win.webContents.executeJavaScript('renderer.detailEnabled===false');await click('surface-detail');checks.detailOn=await win.webContents.executeJavaScript('renderer.detailEnabled===true');}
 await click('campaign-weather');checks.weatherOff=await win.webContents.executeJavaScript('renderer.weatherEnabled===false');
 await click('campaign-weather');checks.weatherOn=await win.webContents.executeJavaScript('renderer.weatherEnabled===true');
 await click('effects');checks.effectsOff=await win.webContents.executeJavaScript('effects===false');
 await click('effects');checks.effectsOn=await win.webContents.executeJavaScript('effects===true');
 checks.versionLabel=await win.webContents.executeJavaScript('document.querySelector(".brand small").textContent.includes("v0.46")');
 await click('new-game');let result;
 for(let i=0;i<100;i++){
  await new Promise(r=>setTimeout(r,100));result=await win.webContents.executeJavaScript('({started,booting,lives:nes?.cpu.mem[0x32],stage:nes?.cpu.mem[0x30],depth:renderer.depthStats.enabled,far:renderer.atmosphereStats.far})');if(result.started&&!result.booting)break;
 }
 checks.pauseFreezesClock=await win.webContents.executeJavaScript('(async()=>{paused=true;const t=clock,f=frame;await new Promise(r=>setTimeout(r,200));const ok=clock===t&&frame===f;paused=false;return ok})()');
 result.settings=checks;result.passed=result.started&&!result.booting&&result.lives===98&&result.stage===0&&result.depth===true&&Object.values(checks).every(Boolean)&&(mode==='fallback'?result.far===false:result.far===true);
 return result;
};
