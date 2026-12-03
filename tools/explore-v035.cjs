'use strict';
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'verification-v035/source');fs.mkdirSync(O,{recursive:true});const rom=fs.readFileSync(path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'));
for(const stage of [2,4,5,6,7,8]){
 const n=new jsnes.NES({emulateSound:false});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(R,'tools/stage-'+stage+'.json'))));
 // Same sole authorized exception as a new practice: 98 reserve + current.
 n.cpu.mem[0x32]=98;const seed='entry-'+stage+'-99.json';fs.writeFileSync(path.join(O,seed),JSON.stringify(n.toJSON()));
 const inputs=[],checkpoints=[],seen=new Set();let best=0,stale=0;
 for(let f=0;f<12000;f++){
  const m=n.cpu.mem,held=[],x=m[0x334],pos=m[0x64]*256+m[0x65];if(pos>best){best=pos;stale=0;}else stale++;
  if(f%8<3)held.push(1);
  if(stage===2||stage===4){
   const targets=Array.from({length:16},(_,i)=>({i,type:m[0x528+i],hp:m[0x578+i],routine:m[0x4b8+i],x:m[0x33e+i]})).filter(t=>[20,25].includes(t.type)&&t.hp>0&&t.hp<240&&t.routine>0);
   targets.sort((a,b)=>Math.abs(a.x-128)-Math.abs(b.x-128));const t=targets[0];
   const aim=t?Math.max(24,Math.min(232,128+(t.x-128)*(stale%1200<600?2:1))):128;
   if(x<aim-2)held.push(7);else if(x>aim+2)held.push(6);else if(!targets.length)held.push(4);
   if(m[0x40]&128){if(f%70<2)held.push(0);}
  }else{
   held.push(7);const periods=stage===8?[40,48,32,56]:[32,40,48,56];const period=periods[Math.floor(stale/360)%periods.length];if(f%period<2)held.push(0);
  }
  inputs.push(held);for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();
  const hazards=Array.from({length:16},(_,i)=>({slot:i,type:m[0x528+i],routine:m[0x4b8+i],hp:m[0x578+i]})).filter(t=>t.routine>0&&t.type>=14);
  const keys=['page/'+m[0x64]+'/'+Math.floor(m[0x65]/96)+'/'+m[0x40],...hazards.map(t=>'enemy/'+t.type+'/'+t.routine)];
  if(keys.some(k=>!seen.has(k))&&checkpoints.length<140){keys.forEach(k=>seen.add(k));const file='stage-'+stage+'-frame-'+f+'.json';fs.writeFileSync(path.join(O,file),JSON.stringify(n.toJSON()));checkpoints.push({f,file,screen:m[0x64],offset:m[0x65],location:m[0x40],hazards});if(keys[0]!==checkpoints.at(-2)?.page)console.log(JSON.stringify({stage,f,screen:m[0x64],offset:m[0x65],location:m[0x40],lives:m[0x32]}));}
  if(m[0x30]!==stage-1||m[0x2c]>10)break;
 }
 const m=n.cpu.mem;fs.writeFileSync(path.join(O,'stage-'+stage+'-route.json'),JSON.stringify({stage,seed:'verification-v035/source/'+seed,inputs,checkpoints,final:{stage:m[0x30]+1,screen:m[0x64],offset:m[0x65],routine:m[0x2c],lives:m[0x32]},fullStageClear:m[0x30]===stage}));
 console.log(JSON.stringify({stage,done:true,frames:inputs.length,checkpoints:checkpoints.length,screen:m[0x64],offset:m[0x65],location:m[0x40],fullStageClear:m[0x30]===stage}));
}
