'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),jsnes=require('../playtest/vendor/jsnes.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-v009-parity');fs.mkdirSync(out,{recursive:true});
const originalScope={};vm.runInNewContext(fs.readFileSync(path.join(root,'build-cache/before-v009/jp-core.js'),'utf8'),{globalThis:originalScope,Uint8Array,Int8Array});const originalAdapter=originalScope.ContraJP;
require('../playtest/jp-core.js');const candidateAdapter=ContraJP;
vm.runInThisContext(fs.readFileSync(path.join(root,'pc-app/native-actors.js'),'utf8')+';globalThis.TestActorPresenter=ActorPresenter;');
const actor=new TestActorPresenter();actor.ready=true;for(const r of JSON.parse(fs.readFileSync(path.join(root,'art/v009-faithful/reference/player-pose-map.json'))))actor.frames.set(r.poseKey,{index:r.index});
for(const r of JSON.parse(fs.readFileSync(path.join(root,'art/v009-faithful/reference/enemy-pose-map.json'))))actor.enemyFrames.set(r.poseKey,{index:r.index});
const rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')),pad=jsnes.Controller;
function core(adapter,seed,hd){const n=new jsnes.NES({emulateSound:false,onFrame:()=>{}});adapter.loadJapan(n,rom);adapter.restoreState(n,JSON.parse(fs.readFileSync(path.join(__dirname,seed))));for(let b=0;b<8;b++)n.buttonUp(1,b);if(hd){n.ppu.hdEntitySet=()=>actor.hiddenEntities(n,true);adapter.installRenderFilter(n,()=>true)}return n}
const scenarios=[
 ['run-stop','fixtures-v006/run.json',180,f=>f<70?['RIGHT']:f<140?['LEFT','B']:[]],
 ['jump-fire','fixtures-v006/run.json',120,f=>f<2?['RIGHT','A','B']:f<25?['RIGHT','UP','B']:['B']],
 ['jump-down','fixtures-v006/run.json',120,f=>f<2?['RIGHT','A']:f<30?['DOWN','RIGHT','B']:[]],
 ['scroll-bridge','fixtures-v006/water.json',1100,()=>['RIGHT','B']],
 ['water','fixtures-v006/water.json',180,f=>f<50?['DOWN']:f<100?['UP','B']:['LEFT']],
 ['death-left','fixtures-v007/deathleft.json',90,()=>[]],['death-right','fixtures-v007/deathright.json',90,()=>[]]
];
for(let stage=1;stage<=8;stage++)scenarios.push(['stage-'+stage,'stage-'+stage+'.json',80,f=>f<35?['B']:f<37?['A','RIGHT','B']:['RIGHT','B']]);
const report={version:'0.9.0',scenarios:[],fullHDComplete:false};
for(const [name,seed,frames,buttons] of scenarios){
 const a=core(originalAdapter,seed,false),b=core(candidateAdapter,seed,false),c=core(candidateAdapter,seed,true);let ramMismatch=0,nativeVideoMismatch=0,oamMismatch=0,poseMismatch=0,hdFrames=0;
 for(let f=0;f<frames;f++){
  const held=new Set(buttons(f).map(n=>pad['BUTTON_'+n]));for(const n of [a,b,c]){for(let button=0;button<8;button++)held.has(button)?n.buttonDown(1,button):n.buttonUp(1,button);n.frame()}
  if(!a.cpu.mem.slice(0,2048).every((v,i)=>v===b.cpu.mem[i]&&v===c.cpu.mem[i]))ramMismatch++;
  if(!a.ppu.buffer.every((v,i)=>v===b.ppu.buffer[i]))nativeVideoMismatch++;
  if(!a.ppu.spriteMem.every((v,i)=>v===c.ppu.spriteMem[i]))oamMismatch++;
  const pa=originalAdapter.getPlayer(a.ppu),pc=candidateAdapter.getPlayer(c.ppu);if(JSON.stringify(pa)!==JSON.stringify(pc))poseMismatch++;
  if(actor.hiddenEntities(c,true).has(0))hdFrames++;
 }
 const row={name,frames,ramMismatch,nativeVideoMismatch,oamMismatch,poseMismatch,hdFrames};report.scenarios.push(row);console.log(JSON.stringify(row));
}
report.frames=report.scenarios.reduce((n,s)=>n+s.frames,0);report.passed=report.scenarios.every(s=>!s.ramMismatch&&!s.nativeVideoMismatch&&!s.oamMismatch&&!s.poseMismatch);fs.writeFileSync(path.join(out,'parity-report.json'),JSON.stringify(report,null,2));if(!report.passed)process.exitCode=1;
