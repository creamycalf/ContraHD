'use strict';
// Read-only observations from archived controller routes; no gameplay writes.
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-current/state-review');fs.mkdirSync(Q,{recursive:true});
const rom=fs.readFileSync(path.join(R,'private/local-game.nes'));
const bossTypes={1:[16,17],2:[16,20,28,29],3:[20,21],4:[16,20,28,29],5:[20,21,22],6:[19,20],7:[22,23,24],8:[22]};
for(const stage of (process.env.CONTRA_STAGES||'1,2,3,4,5,6,7,8').split(',').map(Number)){
 const route=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}.json`))),seed=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}-seed.json`)));
 const n=new jsnes.NES({emulateSound:false,onFrame(){}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,seed);
 const transitions=[],seenBoss=new Set();let previous='',bossStart=null,lastBossFrame=null,stageExit=null,frame=0;
 for(const input of route.inputs){for(let b=0;b<8;b++)input.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();frame++;
  const m=n.cpu.mem;if(m[0x30]!==stage-1){stageExit??=frame;continue;}
  const actors=Array.from({length:16},(_,slot)=>({slot,type:m[0x528+slot],routine:m[0x4b8+slot],hp:m[0x578+slot],sprite:m[0x30a+slot],x:m[0x33e+slot],y:m[0x324+slot]})).filter(p=>p.routine);
  const boss=actors.filter(p=>bossTypes[stage].includes(p.type));if(boss.length){bossStart??=frame;lastBossFrame=frame;boss.forEach(p=>seenBoss.add(p.type));}
  const key=JSON.stringify(boss.map(p=>[p.slot,p.type,p.routine]));if(key!==previous){transitions.push({frame,mode:m[0x18],routine:m[0x2c],origin:m[0x64]*256+m[0x65],boss});previous=key;}
 }
 const report={stage,frames:frame,bossStart,lastBossFrame,stageExit,bossTypes:[...seenBoss],transitions,scope:'State-frame discovery only; intact/combat/destroyed labels require visual and native-state review.'};
 fs.writeFileSync(path.join(Q,`stage-${stage}-frames.json`),JSON.stringify(report,null,2));console.log(JSON.stringify({...report,transitions:report.transitions.length}));
}
