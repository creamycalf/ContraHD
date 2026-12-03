/* End-to-end presentation audit, authentic controller routes and checkpoints.
 * Never changes native RAM, lives, weapons, enemies, positions or rules. */
window.runOverallAudit=async(mode='routes')=>{
 await pcReady;verifying=true;paused=true;booting=false;await audio.init();
 const report={mode,nativeFrames:0,paintSamples:0,cases:[],missingActors:[],missingBackground:[],ramMismatch:0,cpuMismatch:0,oamMismatch:0,vramMismatch:0,paintMutation:0,glErrors:0,unownedSpriteFrames:0,fullCampaignClear:false,geometryAccepted:false},seen=new Set(),bgSeen=new Set();
 const post=(name,data)=>fetch('/audit-data/'+name,{method:'POST',body:JSON.stringify(data)}),png=(name,data)=>fetch('/audit-image/'+name,{method:'POST',body:data});
 const originalCanvas=document.createElement('canvas');originalCanvas.width=256;originalCanvas.height=240;const oc=originalCanvas.getContext('2d'),im=oc.createImageData(256,240),ow=new Uint32Array(im.data.buffer);
 let original;
 async function capture(name){await png(name+'-hd',screen.toDataURL());for(let i=0;i<original.length;i++)ow[i]=0xff000000|original[i];oc.putImageData(im,0,0);await png(name+'-original',originalCanvas.toDataURL());}
 const cases=[];
 if(mode==='routes'){
  const route=await fetch('/verification-v013/source/final-replay.json').then(r=>r.json());cases.push({name:'stage1-full-route',seed:'tools/stage-1.json',inputs:route.inputs,captures:route.captureFrames});
  for(const stage of [5,6,7,8]){const route=await fetch('/verification-v020/source/stage-'+stage+'-route.json').then(r=>r.json());cases.push({name:'stage'+stage+'-exploration',seed:'tools/stage-'+stage+'.json',inputs:route.inputs,captures:route.checkpoints.filter((_,i)=>i%6===0).map(c=>c.f)});}
  for(const stage of [2,4]){const route=await fetch('/verification-v018/source/base-'+stage+'-probe.json').then(r=>r.json());cases.push({name:'base'+stage+'-transition',seed:'tools/stage-'+stage+'.json',inputs:route.inputs.slice(0,stage===2?315:643),captures:[120,190,210,300]});}
  const water=await fetch('/verification-v018/source/waterfall-probe.json').then(r=>r.json());cases.push({name:'waterfall-scroll',seed:'tools/stage-3.json',inputs:water.inputs,captures:[240,649,783,925,1385]});
 }else if(mode==='base4-actions'){
  for(const dir of [[],[7],[6],[4],[4,7],[4,6],[5,7],[5,6]])for(const jump of [0,1])cases.push({name:'action-4-'+dir.join('-')+'-jump'+jump,seed:'verification-v035/source/stage-4-frame-451.json',inputs:Array.from({length:48},(_,f)=>[...dir,...(f%8<3?[1]:[]),...(jump&&f<2?[0]:[])]),captures:[16]});
 }else if(mode==='actions'){
  const manifest=await fetch('/tools/fixtures-v007/manifest.json').then(r=>r.json());for(const r of manifest.records)cases.push({name:'fixture-'+r.name,seed:'tools/fixtures-v007/'+r.name+'.json',inputs:Array.from({length:4},()=>[]),captures:[0]});
  for(let stage=1;stage<=8;stage++)for(const dir of [[],[7],[6],[4],[4,7],[4,6],[5,7],[5,6]])for(const jump of [0,1])cases.push({name:'action-'+stage+'-'+dir.join('-')+'-jump'+jump,seed:'tools/stage-'+stage+'.json',inputs:Array.from({length:48},(_,f)=>[...dir,...(f%8<3?[1]:[]),...(jump&&f<2?[0]:[])]),captures:[16]});
 }else if(mode==='two-player'){
  cases.push({name:'two-player-move-jump',seed:'verification-v020/source/two-player-entry.json',inputs:Array.from({length:600},(_,f)=>[...(f%8<3?[1]:[]),7,...(f%56<2?[0]:[])]),second:Array.from({length:600},(_,f)=>[...(f%8<3?[1]:[]),7,...(f%64<2?[0]:[])]),captures:[60,180,300,420]});
 }else if(mode==='mechanisms'){
  const r=await fetch('/verification-v020/source/hangar-search-route.json').then(r=>r.json());cases.push({name:'hangar-sidewalls',seed:'tools/stage-7.json',inputs:r.inputs,captures:[676,921,960,1000,1076,1100,1151]});
 }else if(mode==='settings'){
  for(let stage=1;stage<=8;stage++)for(let flags=0;flags<8;flags++)cases.push({name:'settings-'+stage+'-'+flags,seed:'tools/stage-'+stage+'.json',inputs:Array.from({length:8},()=>[]),flags});
 }else if(mode==='snapshots'){
  const files=await fetch('/verification-v020/snapshots.json').then(r=>r.json());for(const file of files)cases.push({name:file.name,seed:file.file,inputs:[[],[]],captures:[1]});
 }
 for(const test of cases.filter(t=>/^(base[24]-|action-[24]-|deep-[24]-)/.test(t.name))){
  createCore();const state=await fetch('/'+test.seed).then(r=>r.json());ContraJP.restoreState(nes,state);const native=new jsnes.NES({emulateSound:true,sampleRate:audio.context.sampleRate,onFrame:b=>original=b.slice()});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(state));actors.reset();started=true;lastLevel=-1;updateLevel();releaseKeys();showHD=materials=effects=true;if(test.flags!==undefined){showHD=!!(test.flags&1);materials=!!(test.flags&2);effects=!!(test.flags&4);}frame=0;clock=0;
  const row={name:test.name,mechanismStates:[],frames:0,paints:0,actorSamples:0,missing:0,screenPositions:[],enemyTypes:[],minSourceRatio:1,dirtyMax:0,unowned:[],captures:[],capturedActors:[]};
  for(let f=0;f<test.inputs.length;f++){
   for(let player=1;player<=2;player++)for(let b=0;b<8;b++)for(const core of [nes,native])((player===1?test.inputs[f]:test.second?.[f])||[]).includes(b)?core.buttonDown(player,b):core.buttonUp(player,b);
   native.frame();nes.frame();frame++;clock=f/60;updateLevel();actors.advance(nes,camera);report.nativeFrames++;row.frames++;
   if(!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i]))report.ramMismatch++;
   if(!native.cpu.constructor.JSON_PROPERTIES.filter(k=>k!=='mem').every(k=>nes.cpu[k]===native.cpu[k]))report.cpuMismatch++;
   if(!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i]))report.oamMismatch++;
   if(!nes.ppu.vramMem.every((v,i)=>v===native.ppu.vramMem[i]))report.vramMismatch++;
   if(nes.cpu.mem[0x30]===6)for(let i=0;i<16;i++){const m=nes.cpu.mem,type=m[0x528+i],routine=m[0x4b8+i];if([16,17,18].includes(type)&&routine){const key=type+'/'+routine;if(!row.mechanismStates.includes(key))row.mechanismStates.push(key);}}
   const position=nes.cpu.mem[0x30]+'/'+nes.cpu.mem[0x64];if(!row.screenPositions.includes(position))row.screenPositions.push(position);
   const wantCapture=test.captures?.includes(f),painted=f%4===0||f===test.inputs.length-1||wantCapture;
   if(painted){paint();row.paints++;report.paintSamples++;if(renderer.gl.getError())report.glErrors++;
    if(mode!=='settings'&&gameplayPresentationActive()){
     row.minSourceRatio=Math.min(row.minSourceRatio,renderer.wholeStats.sourceMatches/Math.max(1,renderer.wholeStats.sourceSamples));row.dirtyMax=Math.max(row.dirtyMax,renderer.wholeStats.dirtyBlocks);
     for(let entity=0;entity<26;entity++){
      const p=ContraJP.getEntity(nes.ppu,entity);if(!p||p.y>=240||p.bottom<=8||p.x>=256||p.x+p.w<=0)continue;row.actorSamples++;
      const art=entity===0?actors.resolve(nes,p):entity===1?actors.resolveSecond?.(nes,p):actors.resolveEnemy(nes,p,entity-10),type=entity<2?'player-'+entity:entity<10?'bullet':nes.cpu.mem[0x528+entity-10];if(!row.enemyTypes.includes(type))row.enemyTypes.push(type);
      if(!art){row.missing++;const key=entity+'/'+ContraJP.shapeKey(nes.ppu,p);if(!seen.has(key)){seen.add(key);const e={name:test.name,f,entity,type,code:nes.cpu.mem[0x300+entity],key,parts:p.parts,bounds:[p.x,p.y,p.w,p.h]};report.missingActors.push(e);await post('missing-actor-'+report.missingActors.length,{...e,state:nes.toJSON()});if(report.missingActors.length<=20)await captureMissing('missing-'+report.missingActors.length);}}
     }
     if(f%24===0||mode==='snapshots'){
      const p=nes.ppu,base=p.f_bgPatternTable?256:0;
      for(let y=24;y<232;y+=8)for(let x=8;x<248;x+=8){const i=(y*256+x)*4,j=y*320+x+32,id=p.bgTileContext[j],pattern=p.ptTile[base+id].pix;if(renderer.worldMeta[i]||renderer.meta[i]||renderer.meta[i+3]===255||!pattern.some(Boolean))continue;const key=(level+1)+'/'+renderer.hash(pattern)+'/'+p.bgAttrContext[j];if(!bgSeen.has(key)){bgSeen.add(key);report.missingBackground.push({name:test.name,f,stage:level+1,x,y,id,key});await post('missing-background-'+report.missingBackground.length,{stage:level+1,x,y,id,key,state:nes.toJSON()});}}
     }
    }
   }
   async function captureMissing(name){await capture(name);}
   if(wantCapture&&mode==='two-player'){const pp=ContraJP.getEntity(nes.ppu,1),ss=actors.resolveSecond?.(nes,pp);await post('p2-diagnostic-'+f,{parts:pp?.parts,source:ss?.source,index:ss?.index,palette:ss?.palette,paletteMap:ss?.paletteMap?[...ss.paletteMap]:[],livePalette:nes.ppu.sprPalette});}
   if(wantCapture){const name=test.name+'-'+f;await capture(name);row.captures.push(name);row.capturedActors.push({f,player:actors.lastDraw});}
   if(f%120===0){const before=JSON.stringify(nes.toJSON());paint();if(before!==JSON.stringify(nes.toJSON()))report.paintMutation++;await post('progress-'+mode,{name:test.name,f,nativeFrames:report.nativeFrames,missingActors:report.missingActors.length,missingBackground:report.missingBackground.length});await sleep(0);}
  }
  if(mode==='settings'&&!effects){paint();const a=ctx.getImageData(0,0,1024,960).data.slice(),before=JSON.stringify(nes.toJSON());clock+=9;paint();const b=ctx.getImageData(0,0,1024,960).data;row.effectsOffStatic=a.every((v,i)=>v===b[i]);row.paintReadOnly=before===JSON.stringify(nes.toJSON());if(!row.effectsOffStatic||!row.paintReadOnly)report.paintMutation++;}
  row.final={stage:nes.cpu.mem[0x30]+1,routine:nes.cpu.mem[0x2c],lives:nes.cpu.mem[0x32]};report.cases.push(row);await post('partial-'+mode,report);
 }
 report.nativeParityPassed=['ramMismatch','cpuMismatch','oamMismatch','vramMismatch','paintMutation','glErrors'].every(k=>report[k]===0);report.visualCoveragePassed=report.missingActors.length===0&&report.missingBackground.length===0;return report;
};
