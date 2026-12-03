'use strict';
// Offline music-generation fixtures only. Never imported by the game.
const fs=require('node:fs'),path=require('node:path');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v058');fs.mkdirSync(Q,{recursive:true});
global.jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const rom=fs.readFileSync(path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'));
function core(){const n=new jsnes.NES({sampleRate:48000,emulateSound:true,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(n,rom);return n;}
function call(n,pc,a=0){const c=n.cpu,ret=c.REG_PC,sp=c.REG_SP,acc=c.REG_ACC,x=c.REG_X,y=c.REG_Y,status=c.getStatus();c.push(ret>>8);c.push(ret&255);c.REG_ACC=a;c.REG_PC=pc-1;
 for(let i=0;i<10000;i++){c.emulate();if(c.REG_PC===ret&&c.REG_SP===sp){c.REG_ACC=acc;c.REG_X=x;c.REG_Y=y;c.setStatus(status);return;}}
 throw Error('Offline sound function did not return '+pc.toString(16));}
function trace(n,frames){const rows=[],requests=[];let last='',f=0;const e=n.cpu.emulate.bind(n.cpu);n.cpu.emulate=function(){if(this.REG_PC+1===0xf9bc)requests.push({f,code:this.REG_ACC,routine:this.mem[0x18],phase:this.mem[0x19],stage:this.mem[0x30],stageRoutine:this.mem[0x2c]});return e();};
 for(f=0;f<frames;f++){n.frame();const m=n.cpu.mem,key=JSON.stringify(m.slice(0x106,0x10a));if(last!==key){rows.push({f,codes:m.slice(0x106,0x10a),routine:m[0x18],phase:m[0x19],stage:m[0x30],stageRoutine:m[0x2c]});last=key;}}
 return {rows,requests};}
function writeWav(file,samples){const raw=Buffer.from(new Float32Array(samples).buffer),h=Buffer.alloc(44);h.write('RIFF');h.writeUInt32LE(raw.length+36,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(3,20);h.writeUInt16LE(2,22);h.writeUInt32LE(48000,24);h.writeUInt32LE(48000*8,28);h.writeUInt16LE(8,32);h.writeUInt16LE(32,34);h.write('data',36);h.writeUInt32LE(raw.length,40);fs.writeFileSync(file,Buffer.concat([h,raw]));}
const only=process.argv.find(x=>x.startsWith('--only='));
if(!only){
 const title=trace(core(),1800);fs.writeFileSync(path.join(Q,'title-native-trace.json'),JSON.stringify(title,null,2));console.log('Title trace',title.rows.length,'changes');
 const endingCore=core();ContraJP.restoreState(endingCore,JSON.parse(fs.readFileSync(path.join(R,'verification-v048/state-ending-native-0.json'))));const ending=trace(endingCore,7800);fs.writeFileSync(path.join(Q,'ending-native-trace.json'),JSON.stringify(ending,null,2));console.log('Ending',JSON.stringify(ending.rows));
}
for(const code of only?only.slice(7).split(',').map(x=>parseInt(x,16)):[0x3f,0x07,0x5e,0x62,0x66,0x6a,0x6e]){
 const n=core();for(let f=0;f<622;f++){if(f%120===90&&f<635)n.buttonDown(1,jsnes.Controller.BUTTON_START);if(f%120===94)n.buttonUp(1,jsnes.Controller.BUTTON_START);n.frame();}n.buttonUp(1,jsnes.Controller.BUTTON_START);
 call(n,0xf9d4);call(n,0xf9bc,code);const m=n.cpu.mem,low=m.slice(0x20,0x100),high=m.slice(0x300,0x800);
 const events=[],codes=[],samples=[];let last='',lastCode='';n.opts.onAudioSample=(l,r)=>samples.push(l,r);
 const frames=[0x5e,0x66,0x6a].includes(code)?7200:2400;
 for(let f=0;f<frames;f++){
  for(let i=0;i<low.length;i++)m[0x20+i]=low[i];for(let i=0;i<high.length;i++)m[0x300+i]=high[i];
  m[0x10a]=m[0x10b]=m[0x104]=m[0x105]=0;n.frame();
  const a=n.papu,notes=[a.square1,a.square2].map(s=>s.isEnabled&&s.lengthCounter&&s.masterVolume&&s.progTimerMax>7?[s.progTimerMax,s.masterVolume]:[0,0]);
  notes.push(a.triangle.sampleCondition?[a.triangle.progTimerMax,15]:[0,0]);notes.push([a.noise.progTimerMax,a.noise.isEnabled&&a.noise.lengthCounter?a.noise.masterVolume:0]);
  const key=JSON.stringify(notes);if(key!==last){events.push([f,...notes.flat()]);last=key;}
  const ck=JSON.stringify(m.slice(0x106,0x10a));if(ck!==lastCode){codes.push({f,codes:m.slice(0x106,0x10a)});lastCode=ck;}
 }
 const id='cue-'+code.toString(16),data={id,code,frames,hz:60,events,codes,offlineSoundEngineInvocation:true,source:'Unmodified Japan ROM sound routine; game world frozen only in offline fixture'};
 fs.writeFileSync(path.join(Q,id+'.json'),JSON.stringify(data));writeWav(path.join(Q,id+'-native.wav'),samples);console.log(id,events.length,JSON.stringify(codes));
}
