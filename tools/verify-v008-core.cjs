'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),jsnes=require('../playtest/vendor/jsnes.js');
require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-v008-core');fs.mkdirSync(out,{recursive:true});
vm.runInThisContext(fs.readFileSync(path.join(root,'pc-app/rig.js'),'utf8')+fs.readFileSync(path.join(root,'pc-app/actors.js'),'utf8')+';globalThis.ActorPresenter=ActorPresenter;');
const actors=new ActorPresenter();actors.ready=true;actors.frames.soldier=Array.from({length:8},()=>({sh:320}));actors.enemyScale=.1;
const rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes'));
function core(){const n=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(n,rom);return n}
const original=core(),hd=core();hd.ppu.hdEntitySet=()=>actors.hiddenEntities(hd,true);ContraJP.installRenderFilter(hd,()=>hd.cpu.mem[0x18]===5&&hd.cpu.mem[0x2c]===4);
let ramMismatches=0,hiddenEnemyFrames=0,nativeEnemyFrames=0,parts=0,wrongPlayerParts=0;
for(let frame=0;frame<3200;frame++){
 for(const n of [original,hd]){
  if(frame%120===90&&frame<635)n.buttonDown(1,jsnes.Controller.BUTTON_START);
  if(frame%120===94||frame===635)n.buttonUp(1,jsnes.Controller.BUTTON_START);
  if(frame===950)n.buttonDown(1,jsnes.Controller.BUTTON_RIGHT);
  if(frame===1050)n.buttonDown(1,jsnes.Controller.BUTTON_B);
  if(frame===1140)n.buttonDown(1,jsnes.Controller.BUTTON_A);
  if(frame===1142)n.buttonUp(1,jsnes.Controller.BUTTON_A);
  n.frame();
 }
 if(!original.cpu.mem.slice(0,2048).every((v,i)=>v===hd.cpu.mem[i]))ramMismatches++;
 const hidden=actors.hiddenEntities(hd,true);
 if([...hidden].some(e=>e>=10))hiddenEnemyFrames++;
 for(let i=0;i<64;i++)if(hd.ppu.entityOwners[i]>=10&&hd.ppu.spriteMem[i*4]<239){parts++;if(!hidden.has(hd.ppu.entityOwners[i]))nativeEnemyFrames++;const a=hd.ppu.spriteMem,o=i*4;if(ContraJP.isPlayerTile(a[o+1],a[o+2],a[o+3],a[o],hd.ppu))wrongPlayerParts++}
}
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures-v007/manifest.json'))),restores=[];
for(const {name}of manifest.records.filter(r=>!r.name.startsWith('turret'))){
 const n=core(),saved=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures-v007',name+'.json')));ContraJP.restoreState(n,saved);n.frame();
 const copy=core();ContraJP.restoreState(copy,n.toJSON());let ram=0,video=0;
 for(let f=0;f<30;f++){n.frame();copy.frame();if(!n.cpu.mem.slice(0,2048).every((v,i)=>v===copy.cpu.mem[i]))ram++;if(!n.ppu.buffer.every((v,i)=>v===copy.ppu.buffer[i]))video++}
 restores.push({name,frames:30,ramMismatches:ram,videoMismatches:video});
}
const report={frames:3200,ramMismatches,hiddenEnemyFrames,nativeEnemyPartsPreserved:nativeEnemyFrames,enemyPartsChecked:parts,enemyPartsClassifiedAsPlayer:wrongPlayerParts,restores,passed:ramMismatches===0&&wrongPlayerParts===0&&hiddenEnemyFrames>0&&nativeEnemyFrames>0&&restores.every(r=>r.ramMismatches===0&&r.videoMismatches===0)};
fs.writeFileSync(path.join(out,'core-report.json'),JSON.stringify(report,null,2));
if(!report.passed)process.exitCode=1;
