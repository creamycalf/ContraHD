window.auditControls073=async function(restart=false){
 verifying=true;await pcReady;await hdReady;await campaignReady059;await controlsReady073;
 const c=campaign059,k=Controls073,checks={},send=(code,type='keydown',repeat=false)=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true,repeat}));
 if(restart){
  checks.savedKeyMap=k.map.fire==='KeyK'&&k.map.jump==='KeyJ';checks.sessionCheatResets=!k.cheatEnabled;
  checks.savedThirtyAttempt=c.profile.run.startingLives===30&&c.profile.run.remaining===29;
  await c.resume();paused=true;checks.restartContinueNoRefill=nes.cpu.mem[0x32]===28&&c.profile.run.remaining===29;
  c.profile.run.restartRequired=true;await c.resume();paused=true;checks.restartRetryThirty=nes.cpu.mem[0x32]===29&&c.profile.run.remaining===30;
  return {passed:Object.values(checks).every(Boolean),checks};
 }
 const base=await window.runVerification();checks.previousMenuAndLifeChecks=base.passed;
 c.home();$('open-settings').click();
 const fire=document.querySelector('[data-action="fire"]');fire.click();send('KeyK');checks.settingsRebind=k.map.fire==='KeyK'&&bindings.KeyK===pad.BUTTON_B&&bindings.KeyZ===undefined;
 document.querySelector('[data-action="jump"]').click();send('KeyJ');
 const chosen=JSON.stringify(k.map);$('volume').value='31';$('volume').dispatchEvent(new Event('change'));await c.pending;checks.musicSettingKeepsKeys=JSON.stringify(c.profile.settings.controls)===chosen;
 document.querySelector('[data-action="fire"]').click();send('Escape');checks.escapeCancels=JSON.stringify(k.map)===chosen&&document.body.dataset.front==='settings';if(!checks.escapeCancels)console.log('ESC_DIAGNOSTIC',JSON.stringify({chosen,map:k.map,front:document.body.dataset.front,capturing:k.capturing}));
 document.querySelector('[data-action="fire"]').click();send('F11');checks.reservedRejected=JSON.stringify(k.map)===chosen&&document.querySelector('[data-action="fire"]').textContent.includes('请按键');send('Escape');
 document.querySelector('[data-action="fire"]').click();send('KeyJ');checks.duplicateSwaps=k.map.fire==='KeyJ'&&k.map.jump==='KeyK';
 $('keys-defaults').click();checks.defaultsRestored=JSON.stringify(k.map)===JSON.stringify(k.defaults);
 k.load({fire:'KeyQ'});checks.invalidSavedMapSafe=JSON.stringify(k.map)===JSON.stringify(k.defaults);
 const code=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','KeyB','KeyA'];
 code.forEach(v=>send(v));checks.settingsCodeIgnored=!k.cheatEnabled;
 $('settings-back').click();send('ArrowUp');send('ArrowUp','keydown',true);code.slice(2).forEach(v=>send(v));checks.repeatNotCounted=!k.cheatEnabled;
 k.resetSequence();['ArrowUp','ArrowUp','KeyQ',...code.slice(2)].forEach(v=>send(v));checks.wrongCodeIgnored=!k.cheatEnabled;
 k.resetSequence();k.feed('ArrowUp',10000);k.feed('ArrowUp',16001);code.slice(2).forEach((v,i)=>k.feed(v,16002+i));checks.timeoutClearsPrefix=!k.cheatEnabled;
 k.resetSequence();code.forEach(v=>send(v));checks.titleCodeWorks=k.cheatEnabled&&!$('cheat-status').hidden&&$('cheat-status').textContent.includes('30');
 await c.start(4,'campaign','blue');paused=true;checks.cheatThirty=nes.cpu.mem[0x32]===29&&c.profile.run.remaining===30&&c.profile.run.startingLives===30;
 nes.cpu.write(0x32,28);await c.persist(true);await c.resume();paused=true;checks.continueNoRefill=nes.cpu.mem[0x32]===28&&c.profile.run.remaining===29;
 nes.cpu.write(0x32,29);checks.scoreBonusWorks=nes.cpu.mem[0x32]===29&&c.profile.run.remaining===30;
 c.profile.run.restartRequired=true;await c.resume();paused=true;checks.sameStageThirtyRetry=nes.cpu.mem[0x30]===4&&nes.cpu.mem[0x32]===29;
 await c.start(2,'challenge','red');paused=true;checks.challengeThree=nes.cpu.mem[0x32]===2;nes.cpu.write(0x32,3);checks.challengeNoBonus=nes.cpu.mem[0x32]===2;
 c.profile.run.restartRequired=true;await c.resume();paused=true;checks.challengeRestartFirst=nes.cpu.mem[0x30]===0&&nes.cpu.mem[0x32]===2;
 c.home();k.cheatEnabled=false;k.resetSequence();code.slice(0,8).concat(['KeyZ','KeyX']).forEach(v=>send(v));checks.defaultGameButtonsCode=k.cheatEnabled;
 c.home();$('open-settings').click();document.querySelector('[data-action="fire"]').click();send('KeyK');document.querySelector('[data-action="jump"]').click();send('KeyJ');$('settings-back').click();
 k.cheatEnabled=false;k.resetSequence();code.slice(0,8).concat(['KeyK','KeyJ']).forEach(v=>send(v));checks.customButtonsCode=k.cheatEnabled;
 await c.start(0,'campaign','blue');paused=true;
 const inputChecks=[];for(const [action,key]of Object.entries(k.map)){releaseKeys();setKey(key,true);inputChecks.push(nes.controllers[1].state[k.buttons[action]]===0x41);setKey(key,false);inputChecks.push(nes.controllers[1].state[k.buttons[action]]===0x40);}
 checks.allMappedNativeButtons=inputChecks.every(Boolean);releaseKeys();setKey('KeyZ',true);checks.oldFireInactive=nes.controllers[1].state[pad.BUTTON_B]===0x40;releaseKeys();
 paused=false;send('KeyK');checks.keydownActuallyFires=nes.controllers[1].state[pad.BUTTON_B]===0x41;send('KeyK','keyup');checks.keyupReleases=nes.controllers[1].state[pad.BUTTON_B]===0x40;paused=true;
 setKey('KeyJ',true);menu(true);checks.menuReleasesHeld=keys.size===0&&nes.controllers[1].state[pad.BUTTON_A]===0x40;
 c.home();const before=JSON.stringify(c.profile.run);code.forEach(v=>send(v));checks.codeDoesNotRefillSave=JSON.stringify(c.profile.run)===before;
 await c.start(0,'campaign','blue');paused=true;nes.cpu.write(0x32,28);await c.persist(true);menu(true);await c.pending;
 checks.controlsSaved=(await desktop.campaignRead()).text.includes('"fire":"KeyK"');
 return {passed:Object.values(checks).every(Boolean),checks,previous:base,fixture:true};
};
