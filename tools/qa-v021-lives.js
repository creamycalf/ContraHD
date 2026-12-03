window.runLivesAudit=async()=>{
 verifying=true;await window.pcReady;
 const report={version:'0.21.0',purpose:'user-authorized 99 total lives playtest',stages:[]};
 const check=(ok,message)=>{if(!ok)throw Error(message)};
 const capture=async name=>fetch('/audit-image/'+name,{method:'POST',body:screen.toDataURL()});
 for(let i=0;i<8;i++){
  await begin(i,true);paused=true;
  const m=nes.cpu.mem,total=m[0x32]+1;
  report.stages.push({stage:i+1,total,reserve:m[0x32],gameOver:m[0x38],routine:m[0x2c],hud:$('lives-count').textContent});
  check(m[0x30]===i&&total===99&&m[0x38]===0&&$('lives-count').textContent==='99','Incorrect initial lives in stage '+(i+1));
 }
 await begin(0,false);paused=true;
 check(nes.cpu.mem[0x32]===98,'Campaign must start at 99 total lives');
 await capture('campaign-99');
 const beforePaint=Array.from(nes.cpu.mem);paint();
 check(beforePaint.every((v,i)=>v===nes.cpu.mem[i]),'HUD/rendering changed native RAM');
 report.renderReadOnly=true;
 // Real controller movement into native hazards, with no state edits or god mode.
 showHD=false;materials=false;effects=false;
 nes.buttonDown(1,pad.BUTTON_RIGHT);
 let frames=0;
 while(nes.cpu.mem[0x32]===98&&frames<2400){tick();frames++}
 releaseKeys();
 check(nes.cpu.mem[0x32]===97&&nes.cpu.mem[0x38]===0,'Native death did not deduct exactly one life');
 report.nativeDeath={frames,reserve:nes.cpu.mem[0x32],total:nes.cpu.mem[0x32]+1};
 showHD=true;materials=true;effects=true;paint();
 check($('lives-count').textContent==='98','HUD did not update after death');
 await capture('after-native-death-98');
 await save();const data=JSON.parse(localStorage.getItem('contra-hd-save'));
 check(data.build==='v021-99-lives-playtest'&&data.state.cpu.mem[0x32]===97,'Save lost remaining lives');
 await load();paused=true;
 check(nes.cpu.mem[0x32]===97,'Load replenished lives');
 report.saveLoadPreserves98=true;
 delete data.build;localStorage.setItem('contra-hd-save',JSON.stringify(data));
 await load();paused=true;check(nes.cpu.mem[0x32]===97,'Legacy-compatible load replenished lives');
 report.legacyFormatPreservesLives=true;
 await begin(0,false);paused=true;check(nes.cpu.mem[0x32]===98,'New campaign did not reset to 99');
 report.newCampaignResets99=true;report.passed=true;
 return report;
};
