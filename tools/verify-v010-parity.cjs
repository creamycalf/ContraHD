const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),jsnes=require('../playtest/vendor/jsnes.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-v010-parity');fs.mkdirSync(out,{recursive:true});
const originalScope={};vm.runInNewContext(fs.readFileSync(path.join(root,'build-cache/before-v010/jp-core.js'),'utf8'),{globalThis:originalScope,Uint8Array,Int8Array});const originalAdapter=originalScope.ContraJP;require('../playtest/jp-core.js');
vm.runInThisContext(fs.readFileSync(path.join(root,'pc-app/native-actors.js'),'utf8')+';globalThis.TestActorPresenter=ActorPresenter;');
const actor=new TestActorPresenter();actor.ready=true;for(const sheet of JSON.parse(fs.readFileSync(path.join(root,'art/v010-complete/reference/actor-sheets.json'),'utf8')))for(const r of sheet.records)(sheet.kind==='player'?actor.frames:actor.enemyFrames).set(r.key,{index:r.index});
const rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')),pad=jsnes.Controller;
function core(adapter,seed,hd){const n=new jsnes.NES({emulateSound:false,onFrame:()=>{}});adapter.loadJapan(n,rom);adapter.restoreState(n,JSON.parse(fs.readFileSync(path.join(__dirname,seed),'utf8')));for(let b=0;b<8;b++)n.buttonUp(1,b);if(hd){n.ppu.hdEntitySet=()=>actor.hiddenEntities(n,true);adapter.installRenderFilter(n,()=>true);}return n;}
const scenarios=[];
for(const direction of [[],['RIGHT'],['LEFT'],['UP'],['UP','RIGHT'],['UP','LEFT'],['DOWN','RIGHT'],['DOWN','LEFT']])for(const jump of [false,true])scenarios.push([`${jump?'jump':'ground'}-${direction.join('-')}`,'fixtures-v006/run.json',80,f=>[...direction,...(jump&&f<2?['A']:[]),...(f%8<3?['B']:[])],true]);
for(const seed of ['water','waterup','waterleft','waterexit'])for(const direction of [[],['RIGHT'],['LEFT'],['UP'],['UP','RIGHT'],['UP','LEFT'],['DOWN']])scenarios.push([seed+'-'+direction.join('-'),(seed==='water'?'fixtures-v006/':'fixtures-v007/')+seed+'.json',70,f=>[...direction,...(f%8<3?['B']:[])],true]);
scenarios.push(['scroll-water','fixtures-v006/water.json',850,f=>['RIGHT',...(f%8<3?['B']:[])],true]);
for(let stage=1;stage<=8;stage++)scenarios.push(['stage-'+stage,'stage-'+stage+'.json',70,f=>['RIGHT',...(f%8<3?['B']:[]),...(f===20||f===21?['A']:[])],false]);
const report={scenarios:[],missing:[],fullHDComplete:false};const seen=new Set();
for(const [name,seed,frames,buttons,requireHD]of scenarios){const a=core(originalAdapter,seed,false),b=core(ContraJP,seed,false),c=core(ContraJP,seed,true);let ramMismatch=0,nativeVideoMismatch=0,oamMismatch=0,poseMismatch=0,visible=0,hd=0;
 for(let f=0;f<frames;f++){const held=new Set(buttons(f).map(n=>pad['BUTTON_'+n]));for(const n of[a,b,c]){for(let k=0;k<8;k++)held.has(k)?n.buttonDown(1,k):n.buttonUp(1,k);n.frame();}
  if(!a.cpu.mem.slice(0,2048).every((v,i)=>v===b.cpu.mem[i]&&v===c.cpu.mem[i]))ramMismatch++;if(!a.ppu.buffer.every((v,i)=>v===b.ppu.buffer[i]))nativeVideoMismatch++;if(!a.ppu.spriteMem.every((v,i)=>v===c.ppu.spriteMem[i]))oamMismatch++;const p=ContraJP.getPlayer(c.ppu);if(JSON.stringify(originalAdapter.getPlayer(a.ppu))!==JSON.stringify(p))poseMismatch++;
  if(p){visible++;if(actor.resolve(c,p))hd++;else if(requireHD){const key=ContraJP.shapeKey(c.ppu,p);if(!seen.has(key)){seen.add(key);report.missing.push({name,frame:f,key,water:c.cpu.mem[0xb2],state:c.cpu.mem[0x90],parts:p.parts,bounds:[p.x,p.y,p.w,p.h]});}}}
 }const row={name,frames,requireHD,ramMismatch,nativeVideoMismatch,oamMismatch,poseMismatch,visible,hd};report.scenarios.push(row);console.log(JSON.stringify(row));}
report.frames=report.scenarios.reduce((n,s)=>n+s.frames,0);report.passed=report.scenarios.every(s=>!s.ramMismatch&&!s.nativeVideoMismatch&&!s.oamMismatch&&!s.poseMismatch&&(!s.requireHD||s.visible===s.hd));fs.writeFileSync(path.join(out,'parity-report.json'),JSON.stringify(report,null,2));if(!report.passed)process.exitCode=1;

