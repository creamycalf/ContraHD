/* Real button edges and continuous source-pose coverage are hard requirements. */
window.runCompleteVerification=async()=>{
 await pcReady;await audio.init();verifying=true;paused=true;booting=false;
 const report={version:'0.10.0',checks:[],cases:[],sequences:[],fullHDComplete:false,missing:[]};
 const check=(name,passed,details)=>report.checks.push({name,passed:!!passed,details});
 async function restore(name,legacy=false){releaseKeys();createCore();const r=await fetch(`/qa-fixture${legacy?'':'-v007'}/${name}.json`);if(!r.ok)throw Error(name);ContraJP.restoreState(nes,await r.json());started=true;practice=true;actors.reset();for(let b=0;b<8;b++)nes.buttonUp(1,b);frame=0;lastLevel=-1;camera={x:0,y:0};updateLevel();menu(false);paused=true;showHD=true;effects=true;materials=true;clock=0;tick();}
 const capture=name=>desktop.frame(('v010-'+name).toLowerCase(),screen.toDataURL('image/png'));
 const seen=new Set();
 const inspect=()=>{const p=ContraJP.getPlayer(nes.ppu);if(p&&!actors.resolve(nes,p)){const key=ContraJP.shapeKey(nes.ppu,p);if(!seen.has(key)){seen.add(key);report.missing.push({key,water:nes.cpu.mem[0xb2],state:nes.cpu.mem[0x90],sprite:nes.cpu.mem[0x300]});}}return !p||!!actors.resolve(nes,p);};
 const manifest=await fetch('/qa-fixture-v007/manifest.json').then(r=>r.json());
 check('all-original-stage1-block-recipes-have-art',new Set(renderer.samples.map(r=>r.id)).size===108,renderer.samples.length);
 for(const r of manifest.records){await restore(r.name);const before=Array.from(nes.cpu.mem.slice(0,2048)),p=ContraJP.getPlayer(nes.ppu);paint();check(r.name+'-source-pose',JSON.stringify(p?.parts)===JSON.stringify(actors.lastDraw.parts));check(r.name+'-presentation-only',before.every((v,i)=>v===nes.cpu.mem[i]));if(r.name.startsWith('turret'))check(r.name+'-hd-background-gun',renderer.blocksDrawn.some(b=>b.id>=0x3e&&b.id<=0x4f||b.id===0x53));inspect();report.cases.push({name:r.name,player:actors.lastDraw,blocks:renderer.blocksDrawn,hdPixels:renderer.hdPixels});if(['idle','jumpdiag','jumpdowndiag','water','waterup','turret4code0routine3','turret7code0routine3'].includes(r.name)||r.name.startsWith('turret'))await capture(r.name);}
 const scripts=[];
 for(const dir of [[],['ArrowRight'],['ArrowLeft'],['ArrowUp'],['ArrowUp','ArrowRight'],['ArrowUp','ArrowLeft'],['ArrowDown','ArrowRight'],['ArrowDown','ArrowLeft']]){
  scripts.push({name:'ground-'+(dir.join('-')||'idle'),seed:'run',legacy:true,count:75,input:f=>[...dir,...(f%8<3?['KeyZ']:[])]});
  scripts.push({name:'jump-'+(dir.join('-')||'idle'),seed:'run',legacy:true,count:75,input:f=>[...dir,...(f<2?['KeyX']:[]),...(f%8<3?['KeyZ']:[])]});
 }
 for(const seed of ['water','waterup','waterleft','waterexit'])for(const dir of [[],['ArrowRight'],['ArrowLeft'],['ArrowUp'],['ArrowUp','ArrowRight'],['ArrowUp','ArrowLeft'],['ArrowDown']])scripts.push({name:seed+'-'+(dir.join('-')||'idle'),seed,legacy:seed==='water',count:55,input:f=>[...dir,...(f%8<3?['KeyZ']:[])]});
 scripts.push({name:'scroll-water',seed:'water',legacy:true,count:850,input:f=>['ArrowRight',...(f%8<3?['KeyZ']:[])]});
 for(const s of scripts){await restore(s.seed,s.legacy);let hd=0,visible=0,missing=0,exact=0;for(let f=0;f<s.count;f++){const held=new Set(s.input(f));for(const key of Object.keys(bindings))setKey(key,held.has(key));clock=f/60;tick();const p=ContraJP.getPlayer(nes.ppu);if(p){visible++;if(inspect())hd++;else missing++;}if(JSON.stringify(p?.parts)===JSON.stringify(actors.lastDraw.parts))exact++;
   if((s.name==='jump-ArrowUp-ArrowRight'||s.name==='waterup-ArrowUp-ArrowRight')&&f<40&&f%4===0)await capture(s.name+'-'+String(f).padStart(3,'0'));if(s.name==='scroll-water'&&f%160===0)await capture('scroll-'+f);
  }report.sequences.push({name:s.name,frames:s.count,visible,hd,missing,exact});check(s.name+'-no-original-fallback',missing===0,{visible,hd});check(s.name+'-exact-original-pose',exact===s.count);await sleep(0);}
 await restore('run',true);effects=false;paint();const a=ctx.getImageData(0,0,1024,960).data.slice();clock=3;paint();const b=ctx.getImageData(0,0,1024,960).data.slice();check('effects-off-static',a.every((v,i)=>v===b[i]));effects=true;clock=0;paint();const c=ctx.getImageData(0,0,1024,960).data.slice();clock=1;paint();const d=ctx.getImageData(0,0,1024,960).data;let water=0,forest=0;for(let i=0;i<256*240;i++){const col=nes.ppu.buffer[i],j=(Math.floor(i/256)*4*1024+i%256*4)*4;if(c[j]!==d[j]||c[j+1]!==d[j+1]||c[j+2]!==d[j+2]){if((col>>16&255)>(col&255)*2&&(col>>16&255)>(col>>8&255)*1.6)water++;if(renderer.meta[i*4+3]===2)forest++;}}check('moving-hd-water',water>100,water);check('moving-hd-foliage',forest>100,forest);check('map-hd-interior',renderer.hdPixels>15000,renderer.hdPixels);await capture('map-hd');showHD=false;materials=false;effects=false;nes.frame();paint();await capture('map-original');
 report.passed=report.checks.every(c=>c.passed);return report;
};

