window.auditWaterfall=async()=>{
 await pcReady;if(!await hdReady)throw Error('HD not ready');verifying=true;paused=true;booting=false;await audio.init();
 const route=await fetch('/verification-v018/source/waterfall-probe.json').then(r=>r.json());
 const report={frames:0,nativeMismatch:0,paintMutation:0,glErrors:0,waterLegacyPixels:0,platformOpaqueHoles:0,platformCheckedPixels:0,samples:[],actors:[],tiles:[],rockHits:[]};
 const seen=new Set(),post=(name,data)=>fetch('/audit-data/'+name,{method:'POST',body:JSON.stringify(data)}),png=(name,c)=>fetch('/audit-image/'+name,{method:'POST',body:c.toDataURL()});
 const tests=window.v034Platforms?[{name:'platform',seed:'verification-v034/source/frame-3884.json',inputs:Array.from({length:360},(_,f)=>[1,...(f%64<2?[0]:[])])},{name:'bridge',seed:'verification-v018/source/waterfall-1385.json',inputs:Array.from({length:64},()=>[])}]:[{name:'route',seed:'tools/stage-3.json',inputs:route.inputs},...Array.from({length:4},(_,i)=>({name:'snapshot-'+(i+7),seed:'verification-v020/source/missing-actor-'+(i+7)+'-state.json',inputs:Array.from({length:100},(_,f)=>[1,...(f<3?[0]:[])])}))];
 if(window.v034Release){const r=await fetch('/verification-v034/source/route.json').then(r=>r.json());tests.push({name:'extended-99-route',seed:r.seed,inputs:r.inputs.slice(0,4500)});const hit=await fetch('/verification-v034/source/rock-hit-route.json').then(r=>r.json());if(hit.inputs)tests.push({name:'rock-shooting',seed:hit.seed,inputs:hit.inputs});}
 for(const test of tests){
  const seed=await fetch('/'+test.seed).then(r=>r.json());createCore();ContraJP.restoreState(nes,seed);let nativePixels;const native=new jsnes.NES({emulateSound:true,sampleRate:audio.context.sampleRate,onFrame:b=>nativePixels=b.slice()});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(seed));started=true;actors.reset();releaseKeys();lastLevel=-1;showHD=materials=effects=true;let hp=nes.cpu.mem[0x578+13];
  for(let f=0;f<test.inputs.length;f++){
   for(const core of [nes,native])for(let b=0;b<8;b++)test.inputs[f].includes(b)?core.buttonDown(1,b):core.buttonUp(1,b);
   native.frame();nes.frame();frame++;clock=f/60;updateLevel();report.frames++;
   if(test.name==='rock-shooting'&&nes.cpu.mem[0x578+13]!==hp){report.rockHits.push({f,from:hp,to:nes.cpu.mem[0x578+13],routine:nes.cpu.mem[0x4b8+13],collision:nes.cpu.mem[0x598+13]});hp=nes.cpu.mem[0x578+13];}
   if(!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i])||!nes.ppu.vramMem.every((v,i)=>v===native.ppu.vramMem[i])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i]))report.nativeMismatch++;
   if(f%4===0){const before=f%120===0?JSON.stringify(nes.toJSON()):null;paint();if(before&&before!==JSON.stringify(nes.toJSON()))report.paintMutation++;if(renderer.gl.getError())report.glErrors++;
    const pp=nes.ppu,live=[];
    for(let y=24;y<232;y++)for(let x=8;x<248;x++){const i=(y*256+x)*4,j=y*320+x+32;if([3,4].includes(renderer.worldMeta[i+2])&&pp.bgAttrContext[j]===12&&pp.bgTileContext[j]>=192&&pp.bgTileContext[j]<=252)report.waterLegacyPixels++;}
    for(let e=10;e<26;e++){const p=ContraJP.getEntity(pp,e);if(!p)continue;const s=actors.resolveEnemy(nes,p,e-10),m=nes.cpu.mem,type=m[0x528+e-10];if(![16,19].includes(type))continue;
     const key=type+'/'+s?.index+'/'+p.parts.map(a=>a.attr).join();live.push({e,type,index:s?.index,bounds:[p.x,p.y,p.w,p.h],artBounds:s&&[s.x,s.y,s.w,s.h],parts:p.parts,code:m[0x300+e],routine:m[0x4b8+e-10],hp:m[0x578+e-10]});
     if(test.name==='platform'&&f===120&&type===16&&s){const c=document.createElement('canvas');c.width=1024;c.height=960;const cx=c.getContext('2d');actors.drawCampaignFrame(cx,nes,p,s);const a=cx.getImageData(0,0,1024,960).data,expected=document.createElement('canvas');expected.width=1024;expected.height=960;const ex=expected.getContext('2d'),art=actors.paletteArt(s,pp);ex.drawImage(art.image,art.sx,art.sy,art.sw,art.sh,s.x*4,s.y*4,s.w*4,s.h*4);const b=ex.getImageData(0,0,1024,960).data;for(let y=s.y*4;y<(s.y+s.h)*4;y++)for(let x=s.x*4;x<(s.x+s.w)*4;x++){const i=(y*1024+x)*4+3;if(b[i]>200){report.platformCheckedPixels++;if(a[i]<16)report.platformOpaqueHoles++;}}await png('platform-isolated-120',c);}
     if(!seen.has(key)){seen.add(key);report.actors.push({...live.at(-1),name:test.name,f,source:s?.source});await png(test.name+'-'+f+'-actor-'+e,screen);await post(test.name+'-'+f+'-state',nes.toJSON());}
    }
    if(f%120===0||test.name!=='route'&&f===0){const tiles=[];for(let y=24;y<232;y+=8)for(let x=8;x<248;x+=8){const i=(y*256+x)*4,j=y*320+x+32;if(renderer.worldMeta[i]!==0&&![3,4].includes(renderer.worldMeta[i+2]))continue;tiles.push({x,y,id:pp.bgTileContext[j],pal:pp.bgAttrContext[j],owner:pp.pixrendered[y*256+x]&255,world:Array.from(renderer.worldMeta.slice(i,i+4)),meta:Array.from(renderer.meta.slice(i,i+4))});}report.samples.push({test:test.name,f,whole:renderer.wholeStats,tiles,live});await png(test.name+'-'+f,screen);const nc=document.createElement('canvas');nc.width=256;nc.height=240;const nx=nc.getContext('2d'),im=nx.createImageData(256,240),words=new Uint32Array(im.data.buffer);nativePixels.forEach((v,i)=>words[i]=0xff000000|v);nx.putImageData(im,0,0);await png(test.name+'-'+f+'-original',nc);}
   }
   if(f%120===0)await sleep(0);
  }
 }
 report.nativeParityPassed=!report.nativeMismatch&&!report.paintMutation&&!report.glErrors;report.presentationChecksPassed=!report.waterLegacyPixels&&!report.platformOpaqueHoles&&report.platformCheckedPixels>0;report.passed=report.nativeParityPassed&&(!window.v034Platforms||report.presentationChecksPassed);return report;
};
