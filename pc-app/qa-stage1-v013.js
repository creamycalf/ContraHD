/* Stage-one acceptance: actual controller inputs and untouched source fixtures.
 * Never changes lives, weapons, collisions, AI or enemy/map state. */
window.runStage1Verification=async(options={})=>{
 await pcReady;verifying=true;paused=true;booting=false;await audio.init();
 const report={version:'0.13.0',checks:[],sequences:[],actors:{},missingActors:[],missingBackground:[],screens:[],weapons:[],fullStage1Complete:false};
 const check=(name,passed,details)=>report.checks.push({name,passed:!!passed,details});
 const missing=new Set(),missingBG=new Set(),weapons=new Set(),screens=new Set();let native,sourceBuffer,checked=0;
 const post=(name,data)=>fetch('/v013-data/'+name,{method:'POST',body:JSON.stringify(data)});
 async function restore(file){releaseKeys();createCore();const state=await fetch('/'+file).then(r=>{if(!r.ok)throw Error(file);return r.json()});ContraJP.restoreState(nes,state);native=new jsnes.NES({emulateSound:true,sampleRate:audio.context.sampleRate,onFrame:b=>sourceBuffer=b.slice()});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(state));actors.reset();started=true;practice=true;lastLevel=-1;camera={x:0,y:0};updateLevel();showHD=true;materials=true;effects=true;frame=0;clock=0;for(let b=0;b<8;b++){nes.buttonUp(1,b);native.buttonUp(1,b)};}
 async function capture(name){await v013Capture(name+'-hd',screen.toDataURL());const c=document.createElement('canvas');c.width=256;c.height=240;const cx=c.getContext('2d'),data=cx.createImageData(256,240),words=new Uint32Array(data.data.buffer);for(let i=0;i<sourceBuffer.length;i++)words[i]=0xff000000|sourceBuffer[i];cx.putImageData(data,0,0);const big=document.createElement('canvas');big.width=1024;big.height=960;const bx=big.getContext('2d');bx.imageSmoothingEnabled=false;bx.drawImage(c,0,0,1024,960);await v013Capture(name+'-original',big.toDataURL());}
 async function inspect(name,f,row){
  const mem=nes.cpu.mem;weapons.add(mem[0xaa]&15);screens.add(mem[0x64]);
  if(!mem.slice(0,2048).every((v,i)=>v===native.cpu.mem[i]))row.ramMismatch++;
  if(!['REG_PC','REG_ACC','REG_X','REG_Y','REG_SP'].every(k=>nes.cpu[k]===native.cpu[k]))row.cpuMismatch++;
  if(!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i]))row.oamMismatch++;
  if(!gameplayPresentationActive()){row.cinematicFrames=(row.cinematicFrames||0)+1;if(!lastFrameBuffer.every((v,i)=>v===sourceBuffer[i]))row.nativeCinematicMismatch=(row.nativeCinematicMismatch||0)+1;checked++;return;}
  for(let entity=0;entity<26;entity++){if(entity===1)continue;const p=ContraJP.getEntity(nes.ppu,entity);if(!p||p.y>=240||p.bottom<=8||p.x>=256||p.x+p.w<=0)continue;const s=entity===0?actors.resolve(nes,p):actors.resolveEnemy(nes,p,entity-10),type=entity<2?'player':entity<10?'player-bullet':'enemy-'+mem[0x528+entity-10],code=mem[0x300+entity],key=type+'/'+code;
   const record=report.actors[key]||(report.actors[key]={visible:0,hd:0,source:[]});record.visible++;if(s){record.hd++;if(!record.source.includes(s.source))record.source.push(s.source)}else{
    if(entity===0)row.playerMissing++;else row.actorMissing++;
    const shape=ContraJP.shapeKey(nes.ppu,p);if(!missing.has(shape)){missing.add(shape);const entry={name,frame:f,entity,type,code,key:shape,parts:p.parts,bounds:[p.x,p.y,p.w,p.h],palette:[...nes.ppu.sprPalette],hashes:actors.tileHashes(nes.ppu)};report.missingActors.push(entry);await post('missing-actor-'+report.missingActors.length,{...entry,state:nes.toJSON()});}
   }
   if(entity===0&&s?.paletteMap&&(mem[0x34e]&3)===0&&p.parts.every(p=>(p.attr&3)<2)&&[...s.paletteMap].some(([from,to])=>from!==to))row.paletteMismatch=(row.paletteMismatch||0)+1;
  }
  if(f%30===0){const base=nes.ppu.f_bgPatternTable?256:0;
   for(let i=0;i<256*240;i++){const flag=renderer.meta[i*4+3];if(flag!==255&&[4,6].includes(flag%8)&&!renderer.riverMask[i])row.falseWaterPixels=(row.falseWaterPixels||0)+1;}
   for(let y=32;y<232;y+=8)for(let x=8;x<248;x+=8){const j=y*320+x+32,id=nes.ppu.bgTileContext[j],pattern=nes.ppu.ptTile[base+id].pix;if(pattern.every(v=>v===0))continue;const i=(y*256+x)*4;if(renderer.meta[i]||renderer.meta[i+3]===255)continue;const key=renderer.hash(pattern)+'/'+nes.ppu.bgAttrContext[j];if(!missingBG.has(key)){missingBG.add(key);report.missingBackground.push({name,f,x,y,id,key,pattern:[...pattern],palette:[...nes.ppu.imgPalette],attr:nes.ppu.bgAttrContext[j]});}}
  }
  checked++;
 }
 async function sequence(name,file,count,input,captures=[]){await restore(file);const row={name,frames:0,ramMismatch:0,cpuMismatch:0,oamMismatch:0,playerMissing:0,actorMissing:0};
  for(let f=0;f<count;f++){const held=new Set(input(f));for(let b=0;b<8;b++)for(const n of [nes,native])held.has(b)?n.buttonDown(1,b):n.buttonUp(1,b);native.frame();clock=f/60;tick();await inspect(name,f,row);row.frames++;if(captures.includes(f))await capture(name+'-'+f);if(f%90===0){await post('progress',{name,frame:f,checked,missing:report.missingActors.length});await sleep(0)}}
  report.sequences.push(row);check(name+'-native-parity',!row.ramMismatch&&!row.cpuMismatch&&!row.oamMismatch&&!row.nativeCinematicMismatch,row);check(name+'-hd-player',!row.playerMissing,row.playerMissing);check(name+'-hd-actors',!row.actorMissing,row.actorMissing);check(name+'-water-stays-in-original-river',!row.falseWaterPixels,row.falseWaterPixels||0);check(name+'-source-player-palette',!row.paletteMismatch,row.paletteMismatch||0);
 }
 // Existing input-only fixtures cover ground, air, water, death, hidden riflemen
 // and all observed first-stage wall/ground gun orientations and transitions.
 const manifest=await fetch('/tools/fixtures-v007/manifest.json').then(r=>r.json());
 if(options.targetOnly){
  for(let i=1;i<=14;i++){const row=await fetch('/verification-v013/first-pass/missing-actor-'+i+'.json').then(r=>r.json());await post('target-state-'+i,row.state);await sequence('target-'+i,'verification-v013/target-state-'+i+'.json',2,()=>[],[0]);}
  report.frames=checked;report.passed=report.checks.every(c=>c.passed);return report;
 }
 for(const r of manifest.records)await sequence('fixture-'+r.name,'tools/fixtures-v007/'+r.name+'.json',3,()=>[],['idle','jumpdiag','jumpdowndiag','waterup','turret4routine3phase0','turret7routine3phase1'].includes(r.name)?[0]:[]);
 for(const direction of [[],[pad.BUTTON_RIGHT],[pad.BUTTON_LEFT],[pad.BUTTON_UP],[pad.BUTTON_UP,pad.BUTTON_RIGHT],[pad.BUTTON_UP,pad.BUTTON_LEFT],[pad.BUTTON_DOWN,pad.BUTTON_RIGHT],[pad.BUTTON_DOWN,pad.BUTTON_LEFT]])for(const jump of [false,true]){
  const name=(jump?'jump-':'ground-')+(direction.join('-')||'idle');await sequence(name,'tools/fixtures-v006/run.json',75,f=>[...direction,...(jump&&f<2?[pad.BUTTON_A]:[]),...(f%8<3?[pad.BUTTON_B]:[])],name==='jump-4-7'?[8,16,24,32]:[]);
 }
 for(const seed of ['water','waterup','waterleft','waterexit'])for(const dir of [[],[pad.BUTTON_RIGHT],[pad.BUTTON_LEFT],[pad.BUTTON_UP],[pad.BUTTON_UP,pad.BUTTON_RIGHT],[pad.BUTTON_UP,pad.BUTTON_LEFT],[pad.BUTTON_DOWN]])await sequence(seed+'-'+(dir.join('-')||'idle'),'tools/fixtures-'+(seed==='water'?'v006':'v007')+'/'+seed+'.json',60,f=>[...dir,...(f%8<3?[pad.BUTTON_B]:[])]);
 // Whole-level route is composed solely of recorded button inputs, including
 // retries made by restoring genuine states during route production.
 const route=await fetch('/verification-v013/source/final-replay.json').then(r=>r.ok?r.json():null);
 if(route){await sequence('whole-stage1','tools/stage-1.json',route.inputs.length,f=>route.inputs[f],route.captureFrames);report.route=route;report.fullStage1Complete=nes.cpu.mem[0x30]===1;check('stage1-boss-destroyed-and-stage2-entered',report.fullStage1Complete,{stage:nes.cpu.mem[0x30],screen:nes.cpu.mem[0x64]})}
 else check('whole-stage1-route-present',false,'Route not ready');
 await restore('tools/fixtures-v006/run.json');native.frame();tick();const before=[...nes.cpu.mem.slice(0,2048)];effects=false;paint();const a=ctx.getImageData(0,0,1024,960).data.slice();clock=2;paint();const b=ctx.getImageData(0,0,1024,960).data;check('effects-off-static',a.every((v,i)=>v===b[i]));effects=true;clock=0;paint();const c=ctx.getImageData(0,0,1024,960).data.slice();clock=2;paint();const d=ctx.getImageData(0,0,1024,960).data;let moving=0;for(let i=0;i<c.length;i+=4)if(c[i]!==d[i]||c[i+1]!==d[i+1]||c[i+2]!==d[i+2])moving++;check('hd-environment-animates',moving>1000,moving);check('painting-does-not-change-ram',before.every((v,i)=>v===nes.cpu.mem[i]));check('stage1-map-paints-replaced',renderer.stageOneUpdated>=50,renderer.stageOneUpdated);await capture('map-final');
 report.frames=checked;report.weapons=[...weapons];report.screens=[...screens].sort((a,b)=>a-b);report.passed=report.checks.every(c=>c.passed)&&report.missingBackground.length===0;report.fullCampaignComplete=false;return report;
};
