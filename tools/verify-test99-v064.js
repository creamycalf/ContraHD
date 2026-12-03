 window.runVerification=async()=>{
  verifying=true;await pcReady;if(!await hdReady)throw Error('HD not ready');await campaignReady059;
  const c=campaign059,checks={boot:boot059.percent===100,noCompatibilityEntry:!$('boot-compatible')},stages=[];
  for(let stage=0;stage<8;stage++){
   await c.start(stage,'campaign',stage%2?'red':'blue');paused=true;const before=JSON.stringify(nes.toJSON());paint();
   stages.push({stage:stage+1,reserves:nes.cpu.mem[0x32],remaining:c.profile.run.remaining,readOnly:before===JSON.stringify(nes.toJSON()),colors:new Set(new Uint32Array(ctx.getImageData(0,0,1024,960).data.buffer)).size});
  }
  checks.eightStages99=stages.every(r=>r.reserves===98&&r.remaining===99&&r.colors>128&&r.readOnly);
  await c.start(3,'campaign','blue');paused=true;
  const cpu=nes.cpu,ret=cpu.REG_PC,sp=cpu.REG_SP,a=cpu.REG_ACC,x=cpu.REG_X,y=cpu.REG_Y,status=cpu.getStatus();cpu.mem[0x10]=0;cpu.push(ret>>8);cpu.push(ret&255);cpu.REG_PC=0xd930-1;let returned=false;
  for(let n=0;n<10000;n++){cpu.emulate();if(cpu.REG_PC===ret&&cpu.REG_SP===sp){returned=true;break;}}
  cpu.REG_ACC=a;cpu.REG_X=x;cpu.REG_Y=y;cpu.setStatus(status);
  checks.nativeDeathConsumesOne=returned&&cpu.mem[0x32]===97&&c.profile.run.remaining===98;
  const savedFrame=frame;await c.persist(true);await c.resume();paused=true;
  checks.continuePreservesRemaining=nes.cpu.mem[0x30]===3&&nes.cpu.mem[0x32]===97&&c.profile.run.remaining===98&&frame===savedFrame+1;
  nes.cpu.write(0x32,98);checks.normalBonusRetained=nes.cpu.mem[0x32]===98&&c.profile.run.remaining===99;
  nes.cpu.write(0x38,1);await c.resume();paused=true;
  checks.normalRetry99=nes.cpu.mem[0x30]===3&&nes.cpu.mem[0x32]===98&&c.profile.run.remaining===99;
  await c.start(3,'challenge','red');paused=true;checks.challengeStill3=nes.cpu.mem[0x32]===2;
  nes.cpu.write(0x32,3);checks.challengeBonusSuppressed=nes.cpu.mem[0x32]===2;
  nes.cpu.write(0x38,1);await c.resume();paused=true;checks.challengeRetryStage1=nes.cpu.mem[0x30]===0&&nes.cpu.mem[0x32]===2;
  await c.start(0,'campaign','blue');paused=true;await c.persist(true);c.home();
  return {version:'0.64.0-test99',passed:Object.values(checks).every(Boolean),checks,stages,fixture:true,fullCampaignClear:false};
 };
