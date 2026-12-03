'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');const Actors=require('../pc-app/world-actors-v094.js'),Enemy=require('../pc-app/live-enemies-v093.js'),Kernel=require('../pc-app/native-enemy-v090.js'),R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v094');fs.mkdirSync(Q,{recursive:true});const rom=fs.readFileSync(path.join(R,'private/local-game.nes')),kernel=new Kernel(jsnes,rom,ContraJP.loadJapan);
function make(state){const n=new jsnes.NES({emulateSound:false,onFrame(){}});ContraJP.loadJapan(n,rom);if(state)ContraJP.restoreState(n,state);return n;}
const seed=JSON.parse(fs.readFileSync(path.join(R,'video/eight-speedrun-v074/source/clear1-seed.json'))),route=JSON.parse(fs.readFileSync(path.join(R,'video/eight-speedrun-v074/source/clear1.json'))),n=make(seed),fixtures=new Map(),emulate=n.cpu.emulate.bind(n.cpu);
n.cpu.emulate=function(){const slot=this.REG_X,type=this.mem[0x528+slot],routine=this.mem[0x4b8+slot],key=type+'/'+routine;if(this.REG_PC===0xe556&&routine&&[5,6].includes(type)&&!fixtures.has(key))fixtures.set(key,{state:n.toJSON(),slot,type,routine});return emulate();};
for(const input of route.inputs){for(let b=0;b<8;b++)input.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();}
const report={scope:'Real native actor entry states, shifted coordinate-frame execution. Not whole-game widescreen delivery.',cases:[],deliveryReady:false};
for(const fixture of fixtures.values()){
 const copy=make(fixture.state),c=copy.cpu,m=c.mem,slot=fixture.slot,expected=kernel.execute(c,slot,{includeCombat:true});
 const env=()=>({origin:{x:272,y:0},view:{x:272,y:0,width:800,height:240},terrain:(wx,y)=>{const x=wx-272;let sy=y+m[0xfc];if(sy>=240)sy+=16;const sx=x+m[0xfd],table=(m[0xff]&1)^(sx>=256?1:0),o=((sy&255)>>2&60)|((sx&255)>>6)|table*64,shift=6-(((sx&255)>>4&3)*2);return m[0x680+o]>>shift&3;}});copy.liveEnemies093=new Enemy(copy,env);const actors=new Actors(copy,env);actors.adopt(slot,272+m[0x33e+slot],m[0x324+slot]);
 c.irqRequested=false;let steps=0;while(c.REG_PC!==0xe585){assert.ok(++steps<50000);c.emulate();}actors.before();
 const differences=[];for(let i=0x18;i<2048;i++)if((i<0x100||i>=0x200)&&m[i]!==expected.memory[i]&&differences.length<12)differences.push({address:i.toString(16),actual:m[i],expected:expected.memory[i]});
 const row={type:fixture.type,routine:fixture.routine,virtual:actors.stats.virtual,steps,differences};report.cases.push(row);console.log(JSON.stringify(row));
}
report.passed=report.cases.length>0&&report.cases.every(c=>c.differences.length===0);fs.writeFileSync(path.join(Q,'actor-report.json'),JSON.stringify(report,null,2));assert.ok(report.passed);
