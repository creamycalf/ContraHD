/* Acceptance driver only. It writes buttons on the live core. Forecast state
 * is restored exclusively into a separate, disposable native NES instance. */
window.makeAcceptanceDriver106=function(stage){
 const forecast=new jsnes.NES({emulateSound:true,sampleRate:audio.context?.sampleRate||48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(forecast,rom);forecast.ppu.renderBgScanline=Object.getPrototypeOf(forecast.ppu).renderBgScanline;
 const ground=m=>m[0x90]===1&&!(m[0xa0]&1)&&!m[0xa4]&&!m[0xc6],progress=m=>stage===3?m[0x64]*240+m[0x65]+208-m[0x31a]:m[0x64]*256+m[0x65]+m[0x334];
 const foes=m=>Array.from({length:16},(_,i)=>({i,t:m[0x528+i],r:m[0x4b8+i],x:m[0x33e+i],y:m[0x324+i],hp:m[0x578+i],anchor:m[0x5b8+i],trueHP:m[0x5e8+i]})).filter(x=>x.r&&x.r<6);
 const step=(core,h)=>{for(let b=0;b<8;b++)h.includes(b)?core.buttonDown(1,b):core.buttonUp(1,b);core.frame();};
 const restore=state=>{const s=structuredClone(state);forecast.cpu.fromJSON(s.cpu);forecast.mmap.fromJSON(s.mmap);forecast.ppu.fromJSON(s.ppu);forecast.papu.fromJSON(s.papu);for(const p of [1,2])forecast.controllers[p].fromJSON(s.controllers[p]);forecast.crashed=false;};
 let lastTarget=-1,lastScreen=-1,armsSeen=false,verticalIndex=0,verticalAir=false,verticalJumpHold=0,verticalFlightFrame=0,observedProgress=-Infinity,staleControlFrames=0,observedFrame=0,escapeCount=0,lastCanonicalLife=null,canonicalRejoin=false;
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
  if(c.drop&&k<3)return h.concat(5,0);
  const direction=c.retreat?(k<c.retreat?6:7):c.direction;if(direction)h.push(direction);
  if(c.aim)h.push(c.aim);
  if(c.drop&&k<3)h.push(5,0);
  else if(c.autoJump?ground(m):c.jump>=0&&k>=c.jump&&k<c.jump+3)h.push(0);
  return [...new Set(h)];
 };
 function plan(f){
  const m=nes.cpu.mem;
  if(stage===6){if(lastCanonicalLife!==null&&m[0x32]!==lastCanonicalLife)canonicalRejoin=true;lastCanonicalLife=m[0x32];if(m[0x90]!==1)return{count:12,buttons:k=>(f+k)%2===0?[1]:[],method:'wait real native respawn'};}
  if(stage===3&&window.acceptJumpReference106||stage===6&&window.acceptJumpReference6){
   const refs=stage===3?acceptJumpReference106:acceptJumpReference6,p=progress(m),standing=ground(m),position=q=>stage===3?q[0x334]:progress(q);let w=refs[verticalIndex];
   if(standing){
    if(stage===6&&(canonicalRejoin||w&&w.x<m[0x64]*256+m[0x65]+8)){
     const left=m[0x64]*256+m[0x65]+8;let best=-1,score=Infinity;
     for(let i=0;i<refs.length;i++){if(refs[i].x<left)continue;const value=Math.abs(refs[i].x-p)+Math.abs(refs[i].y-m[0x31a])*4;if(value<score){score=value;best=i;}}
     if(best>=0){verticalIndex=best;w=refs[best];}canonicalRejoin=false;verticalAir=false;
    }
    if(stage===3&&w&&p<w.p-16){let best=0;for(let i=0;i<refs.length;i++)if(Math.abs(refs[i].p-p)<Math.abs(refs[best].p-p))best=i;verticalIndex=best;w=refs[best];}
    if(verticalAir&&w&&p>=w.tp-4&&Math.abs(position(m)-w.tx)<20&&(stage===3||Math.abs(m[0x31a]-w.ty)<8)){verticalIndex++;w=refs[verticalIndex];}
    while(w&&w.tp<p-8&&(stage===3||Math.abs(m[0x31a]-w.ty)<8)){verticalIndex++;w=refs[verticalIndex];}
    verticalAir=false;
   }else if(m[0x90]===1)verticalAir=true;
   if(stage===6&&w&&standing&&Math.abs(position(m)-w.x)>8){
    const state=nes.toJSON(),life=m[0x32],direction=position(m)<w.x?7:6,distance=Math.abs(position(m)-w.x),before=foes(m);let choice=null;
    for(const mode of ['walk','duck','wait']){
     restore(state);let dead=false,inputs=[];const count=mode==='walk'?Math.min(24,Math.floor(distance-4)):24;
     for(let k=0;k<count;k++){const h=(f+k)%2===0?[1]:[];if(mode==='walk')h.push(direction);if(mode==='duck')h.push(5);inputs.push(h);step(forecast,h);if(forecast.cpu.mem[0x32]<life||forecast.cpu.mem[0x90]===2){dead=true;break;}}
     const q=forecast.cpu.mem,after=foes(q),damage=before.filter(t=>[1,5,6,14,19].includes(t.t)&&t.hp>0&&t.hp<200).reduce((v,t)=>v+t.hp-(after.find(a=>a.i===t.i&&a.t===t.t)?.hp||0),0),score=(dead?-1e6:0)+(distance-Math.abs(progress(q)-w.x))*10+damage*20;
     if(!choice||score>choice.score)choice={score,inputs};
    }
    return{count:choice.inputs.length,buttons:k=>choice.inputs[k],method:'safe native walking or crouched fire toward canonical takeoff'};
   }
   if(w&&standing){
    const snapshot=nes.toJSON(),life=m[0x32],searchStart=performance.now();let chosen=null;
    const rejected=[];search:for(const delay of (stage===6?[0,16,32,64,96,128,160,192,224,256,320,384,448,512]:[0,8,24,48]))for(const dx of (stage===6?[0]:[0,-3,3,-6,6,-10,10]))for(const mode of (stage===6?[0,1,3,2]:[0,1,2])){
     if(performance.now()-searchStart>(stage===6?10000:4000))break search;restore(snapshot);const inputs=[];let dead=false,launched=false;
     const advance=h=>{inputs.push(h);step(forecast,h);const q=forecast.cpu.mem;if(q[0x32]<life||q[0x90]===2||q[0x38])dead=true;};
     for(let k=0;k<delay;k++)advance((f+k)%2===0?[1,5]:[5]);
     const takeoff=stage===3?Math.max(8,Math.min(248,w.x+dx)):w.x+dx;
     for(let k=0,limit=Math.min(300,Math.abs(position(forecast.cpu.mem)-takeoff)+12);k<limit&&!dead;k++){
      const q=forecast.cpu.mem;if(ground(q)&&Math.abs(position(q)-takeoff)<=(stage===6?0:1)){launched=true;break;}
      const h=(f+inputs.length)%2===0?[1,4]:[4];if(position(q)<takeoff-(stage===6?0:1))h.push(7);else if(position(q)>takeoff+(stage===6?0:1))h.push(6);advance(h);
     }
     if(!launched||dead){if(stage===6&&rejected.length<8)rejected.push({delay,dx,mode,reason:"alignment",x:position(forecast.cpu.mem),y:forecast.cpu.mem[0x31a],dead,launched});continue;}
     for(let k=0;k<Math.max(100,w.inputs.length+16)&&!dead;k++){
      const q=forecast.cpu.mem;let h=(w.inputs[k]||[4]).filter(b=>b!==1);
      if(mode){h=h.filter(b=>b!==6&&b!==7);const tx=mode===3?takeoff:mode===2&&k<9?(stage===3?Math.min(240,takeoff+10):takeoff+10):w.tx;if(position(q)<tx-1)h.push(7);else if(position(q)>tx+1)h.push(6);if(k===0&&!h.includes(0))h.push(0);}
      if((f+inputs.length)%2===0)h.push(1);advance(h);
      if(k>8&&ground(forecast.cpu.mem)){
       const pp=progress(forecast.cpu.mem),sameHeight=Math.abs(w.tp-w.p)<=4;
       if(pp>=w.tp-3&&(!sameHeight||Math.abs(position(forecast.cpu.mem)-w.tx)<12)&&(stage===3||Math.abs(forecast.cpu.mem[0x31a]-w.ty)<8)){for(let t=0;t<3;t++)advance([]);if(!dead&&ground(forecast.cpu.mem)){chosen={inputs,delay,dx,mode,progress:pp};break search;}}
       if(stage===6&&rejected.length<8)rejected.push({delay,dx,mode,reason:"landing",x:position(forecast.cpu.mem),y:forecast.cpu.mem[0x31a],want:w});break;
      }
     }
    }
    if(chosen){verticalAir=true;return{count:chosen.inputs.length,buttons:k=>chosen.inputs[k],method:'separate full-jump forecast from observed footing',forecast:{advanced:chosen.progress-p,c:{delay:chosen.delay,dx:chosen.dx,mode:chosen.mode}}};}
    return{count:12,buttons:k=>stage===3?((f+k)%2===0?[1,5]:[5]):((f+k)%2===0?[1]:[]),method:'wait for safe native jump window',forecast:{c:{w, rejected}}};
   }
   if(w)return{count:1,buttons:k=>{const h=f%2===0?[1,4]:[4];if(position(m)<w.tx-1)h.push(7);else if(position(m)>w.tx+1)h.push(6);return h;},method:'native airborne target feedback'};

  }
  const currentProgress=progress(m),dt=observedFrame?f-observedFrame:0;observedFrame=f;
  if(currentProgress>observedProgress+2){observedProgress=currentProgress;staleControlFrames=0;}else staleControlFrames+=dt;
  if(stage===6&&staleControlFrames>=500&&ground(m)){
   const retreat=[72,96,128][escapeCount++%3];staleControlFrames=0;observedProgress=currentProgress-retreat;
   return{count:retreat+72,buttons:k=>{const h=(f+k)%2===0?[1]:[];h.push(k<retreat?6:7);if(k>=retreat&&ground(nes.cpu.mem)&&(f+k)%2===0)h.push(0);return h;},method:'real backward ledge escape, then forward jump'};
  }
  if([2,4].includes(stage))return{count:24,buttons:k=>base(nes.cpu.mem,f+k),method:'native target feedback'};
  if(m[0x90]!==1||m[0x2c]!==4)return{count:24,buttons:k=>f%2?[1]:[],method:'wait native transition'};
  const state=nes.toJSON(),before=foes(m),life=m[0x32],start=progress(m),candidates=[];
  let referenceY=m[0x31a];if(stage===6&&window.acceptReference6?.length){let best=Infinity;for(const r of acceptReference6){const score=Math.abs(r.wx-(start+48));if(score<best){best=score;referenceY=r.y;}}}
  const elevationGain=q=>stage===6?(Math.abs(m[0x31a]-referenceY)-Math.abs(q[0x31a]-referenceY))*6:0;
  for(const direction of (stage===3?[0,6,7]:[7,0,6]))for(const jump of (ground(m)?[-1,0,16,32,48]:[-1]))for(const aim of (stage===3?[4]:[0,4,5])){
   // Backtracking is a short dodge, never the default route.
   if(direction===6&&stage!==3&&jump>0)continue;
   candidates.push({direction,jump,aim});
  }
  if(ground(m)&&stage!==3)candidates.push({direction:7,jump:-1,aim:0,drop:true});
  if(stage!==3)for(const aim of [0,4,5])candidates.push({direction:7,jump:-1,aim,autoJump:true});
  let best=null;
  for(const c of candidates){
   restore(state);let dead=false,steps=0,prefix=start;
   for(;steps<96;steps++){step(forecast,policy(forecast.cpu.mem,f+steps,steps,c));const q=forecast.cpu.mem;if(steps===15)prefix=progress(q);if(q[0x90]===2||q[0x32]<life||q[0x38]){dead=true;break;}if(q[0x30]!==stage-1)break;if(stage===3&&steps>12&&ground(q)&&progress(q)>start+12)break;}
   const q=forecast.cpu.mem,after=foes(q),damage=before.reduce((s,t)=>s+(t.hp>0&&t.hp<200?t.hp-(after.find(x=>x.i===t.i&&x.t===t.t)?.hp||0):0),0),advanced=(dead&&steps>40?prefix:progress(q))-start;
   const score=(q[0x30]!==stage-1?1e8:0)+(dead?(steps>40?-10:-1e6):0)+advanced*(stage===3?8:5)+damage*12+elevationGain(q)+(stage===3&&ground(q)?40:0)-(c.jump>=0?.2:0)-(c.direction===6&&stage!==3?4:0);
   if(!best||score>best.score)best={c,score,dead,advanced,steps};
   if(!dead&&advanced>85&&damage>=0&&c.aim===0&&c.jump<0)break;
  }
  if(stage!==3&&ground(m)&&best.advanced<5){
   // A low ceiling may require a real backward takeoff, not more wall pushing.
   for(const retreat of (stage===6?[8,16,32,64,96,128]:[8,16,24,32,48]))for(const aim of [0,4]){
    const c={direction:7,retreat,jump:retreat,aim};restore(state);let dead=false,steps=0,prefix=start;
    for(;steps<Math.max(176,retreat+112);steps++){step(forecast,policy(forecast.cpu.mem,f+steps,steps,c));const q=forecast.cpu.mem;if(steps===15)prefix=progress(q);if(q[0x90]===2||q[0x32]<life||q[0x38]){dead=true;break;}if(q[0x30]!==stage-1)break;}
    const advanced=progress(forecast.cpu.mem)-start,score=(dead?-1e6:0)+advanced*5+elevationGain(forecast.cpu.mem);
    if(!dead&&score>best.score)best={c,score,dead,advanced,steps};
   }
  }
  return{count:best.dead?12:Math.max(16,Math.min(56,best.c.jump<0?32:best.c.jump+3)),buttons:k=>policy(nes.cpu.mem,f+k,k,best.c),method:'separate native forecast',forecast:best};
 }
 return{plan,progress:()=>progress(nes.cpu.mem),foes:()=>foes(nes.cpu.mem),actualStateRestores:0,actualMemoryWrites:0};
};

