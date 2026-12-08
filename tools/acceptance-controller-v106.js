/* Acceptance driver only. It writes buttons on the live core. Forecast state
 * is restored exclusively into a separate, disposable native NES instance. */
window.makeAcceptanceDriver106=function(stage){
 const forecast=new jsnes.NES({emulateSound:true,sampleRate:audio.context?.sampleRate||48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(forecast,rom);
 const ground=m=>m[0x90]===1&&!(m[0xa0]&1)&&!m[0xa4]&&!m[0xc6],progress=m=>stage===3?m[0x64]*240+m[0x65]+208-m[0x31a]:m[0x64]*256+m[0x65]+m[0x334];
 const foes=m=>Array.from({length:16},(_,i)=>({i,t:m[0x528+i],r:m[0x4b8+i],x:m[0x33e+i],y:m[0x324+i],hp:m[0x578+i],anchor:m[0x5b8+i],trueHP:m[0x5e8+i]})).filter(x=>x.r&&x.r<6);
 const step=(core,h)=>{for(let b=0;b<8;b++)h.includes(b)?core.buttonDown(1,b):core.buttonUp(1,b);core.frame();};
 const restore=state=>{const s=structuredClone(state);forecast.cpu.fromJSON(s.cpu);forecast.mmap.fromJSON(s.mmap);forecast.ppu.fromJSON(s.ppu);forecast.papu.fromJSON(s.papu);for(const p of [1,2])forecast.controllers[p].fromJSON(s.controllers[p]);forecast.crashed=false;};
 let lastTarget=-1,lastScreen=-1,armsSeen=false;
 const base=(m,f)=>{
  const h=f%2===0?[1]:[],e=foes(m),boss=!!(m[0x40]&128);let tx=128,duck=false;
  if(m[0x2c]!==4)return m[0x25]?[3]:[];
  if(!boss){
   if(m[0x64]!==lastScreen){lastScreen=m[0x64];lastTarget=-1;}
   let t=e.find(x=>x.i===lastTarget&&x.t===20);if(!t){t=e.filter(x=>x.t===20).sort((a,b)=>Math.abs(128+(a.x-128)*3-m[0x334])-Math.abs(128+(b.x-128)*3-m[0x334]))[0];lastTarget=t?.i??-1;}
   if(m[0x6a]||!t)return h.concat(4);
   duck=t.y>=112;const high=t.y<100;tx=Math.round(128+(t.x-128+(high?0:duck?1:-1))*64/22);
   if(high){if(ground(m)&&f%2===0)h.push(0);if(Math.abs(m[0x31a]-(t.y+42))>8){const i=h.indexOf(1);if(i>=0)h.splice(i,1);}}
  }else{
   const plates=e.filter(x=>x.t===10&&x.hp&&x.hp<240),gems=e.filter(x=>x.t===28&&x.trueHP>0),core=e.find(x=>x.t===8&&x.hp&&x.hp<240),t=plates.sort((a,b)=>Math.abs(a.x-m[0x334])-Math.abs(b.x-m[0x334]))[0]||gems.sort((a,b)=>Math.abs(a.anchor-m[0x334])-Math.abs(b.anchor-m[0x334]))[0]||core;
   tx=t?(t.t===28?t.anchor:t.x):128;h.push(4);if(t?.t===28&&ground(m)&&f%2===0)h.push(0);
  }
  if(m[0x334]<tx-1)h.push(7);else if(m[0x334]>tx+1)h.push(6);else if(duck)h.push(5);return h;
 };
 const policy=(m,f,k,c)=>{
  if(m[0x2c]!==4)return m[0x25]?[3]:[];
  const h=f%2===0?[1]:[];
  if(c.direction)h.push(c.direction);
  if(c.aim)h.push(c.aim);
  if(c.drop&&k<3)h.push(5,0);
  else if(c.jump>=0&&k>=c.jump&&k<c.jump+3)h.push(0);
  return [...new Set(h)];
 };
 function plan(f){
  const m=nes.cpu.mem;if([2,4].includes(stage))return{count:24,buttons:k=>base(nes.cpu.mem,f+k),method:'native target feedback'};
  if(m[0x90]!==1||m[0x2c]!==4)return{count:24,buttons:k=>f%2?[1]:[],method:'wait native transition'};
  const state=nes.toJSON(),before=foes(m),life=m[0x32],start=progress(m),candidates=[];
  for(const direction of (stage===3?[0,6,7]:[7,0,6]))for(const jump of (ground(m)?[-1,0,16,32,48]:[-1]))for(const aim of (stage===3?[4]:[0,4,5])){
   // Backtracking is a short dodge, never the default route.
   if(direction===6&&stage!==3&&jump>0)continue;
   candidates.push({direction,jump,aim});
  }
  if(ground(m)&&stage!==3)candidates.push({direction:7,jump:-1,aim:0,drop:true});
  let best=null;
  for(const c of candidates){
   restore(state);let dead=false,steps=0;
   for(;steps<96;steps++){step(forecast,policy(forecast.cpu.mem,f+steps,steps,c));const q=forecast.cpu.mem;if(q[0x90]===2||q[0x32]<life||q[0x38]){dead=true;break;}if(q[0x30]!==stage-1)break;}
   const q=forecast.cpu.mem,after=foes(q),damage=before.reduce((s,t)=>s+(t.hp>0&&t.hp<200?t.hp-(after.find(x=>x.i===t.i&&x.t===t.t)?.hp||0):0),0),advanced=progress(q)-start;
   const score=(q[0x30]!==stage-1?1e8:0)+(dead?-1e6:0)+advanced*(stage===3?8:5)+damage*12+(stage===3&&ground(q)?40:0)-(c.jump>=0?.2:0)-(c.direction===6&&stage!==3?4:0);
   if(!best||score>best.score)best={c,score,dead,advanced,steps};
   if(!dead&&advanced>85&&damage>=0&&c.aim===0&&c.jump<0)break;
  }
  return{count:Math.max(16,Math.min(40,best.c.jump<0?32:best.c.jump+3)),buttons:k=>policy(nes.cpu.mem,f+k,k,best.c),method:'separate native forecast',forecast:best};
 }
 return{plan,progress:()=>progress(nes.cpu.mem),foes:()=>foes(nes.cpu.mem),actualStateRestores:0,actualMemoryWrites:0};
};
