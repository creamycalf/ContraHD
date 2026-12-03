'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/eight-clear-v072/source'),n=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(n,fs.readFileSync(path.join(R,'dist/ContraHD-PC-v072-99Lives/resources/app/private/local-game.nes')));n.ppu.renderBgScanline=Object.getPrototypeOf(n.ppu).renderBgScanline;
const seed=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(R,'art/v048-entries/entry-4.json.gz'))));seed.cpu.mem[0x32]=98;ContraJP.restoreState(n,seed);fs.writeFileSync(path.join(O,'clear4-seed.json'),JSON.stringify(n.toJSON()));
const es=()=>{const m=n.cpu.mem;return Array.from({length:16},(_,i)=>({i,t:m[0x528+i],r:m[0x4b8+i],x:m[0x33e+i],y:m[0x324+i],hp:m[0x578+i]})).filter(e=>e.r);};
const inputs=[],marks=[];let last='',key='',noDamage=0,lastHP=Infinity,variant=0;
for(let f=0;f<30000;f++){
 const m=n.cpu.mem,boss=!!(m[0x40]&128),enemies=es(),targets=enemies.filter(t=>boss?[8,10,28].includes(t.t)&&t.hp>0&&t.hp<240:t.t===20&&t.hp>0&&t.hp<200&&t.r<6),target=targets[0],h=f%6===0?[1]:[];
 const k=m[0x64]+'/'+(target?.i??'none');if(k!==key){key=k;variant=2;noDamage=0;lastHP=Infinity;}
 if(target&&(boss||!m[0x6a])){
  if(target.hp<lastHP){noDamage=0;lastHP=target.hp;}else noDamage++;
  if(noDamage>120){variant=(variant+1)%10;noDamage=0;lastHP=Infinity;}
  const scale=[3,3,2,2,4,4,1,1,0,0][variant],tx=boss?128:128+(target.x-128)*scale;
  if(m[0x334]<tx-1)h.push(7);else if(m[0x334]>tx+1)h.push(6);
  if(boss)h.push(4);else if((target.y>=112)!==(variant%2===1))h.push(5);
 }else{if(m[0x6a]||boss)h.push(4);if(m[0x334]<127)h.push(7);else if(m[0x334]>129)h.push(6);}
 inputs.push(h);for(let b=0;b<8;b++)h.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();
 const mark=[m[0x30],m[0x2c],m[0x64],m[0x32],m[0x38]].join('/');if(mark!==last){marks.push({f:inputs.length,key:mark});last=mark;console.log(JSON.stringify({f,key:mark,target,variant}));}
 if(f%600===0){fs.writeFileSync(path.join(O,'base4-state.json'),JSON.stringify(n.toJSON()));console.log('DETAIL',f,m[0x334],m[0x31a],variant,JSON.stringify(es()));}
 if(m[0x30]===4||m[0x38])break;
}
const m=n.cpu.mem,j={stage:4,completed:m[0x30]===4,inputs,marks,seed:'video/eight-clear-v072/source/clear4-seed.json',controllerOnly:true,initialLives:99,state:n.toJSON(),final:{stage:m[0x30],screen:m[0x64],reserves:m[0x32],over:m[0x38]}};fs.writeFileSync(path.join(O,'clear4.json'),JSON.stringify(j));console.log('DONE',j.completed,inputs.length,JSON.stringify(j.final));
