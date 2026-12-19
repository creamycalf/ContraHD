/* Ask the ROM itself where feet land: drop the player at every x/y in saved stage 3 states (test-only RAM pokes). */
const {open,begin}=require('./lib.cjs'),fs=require('fs');const DIR=process.argv[2];
(async()=>{const all=JSON.parse(fs.readFileSync(DIR+'/states3.json'));const g=await open();try{await begin(g.p,2,all[3].state);
 const r=await g.p.evaluate(async sts=>{const names=Object.keys(nes.cpu.mem).length;const out=[];
  for(const st of sts){ContraJP.restoreState(nes,st);nes.frame();const m=nes.cpu.mem;out.push({dump:Array.from(m.slice(0,2048)),o:renderer.getOrigin(renderer.worldStages[2],nes.ppu),nt:nes.ppu.nameTable.slice(0,4).map(n=>Array.from(n.tile)),scroll:[nes.ppu.regFV,nes.ppu.regV,nes.ppu.regH,nes.ppu.regVT,nes.ppu.regHT,nes.ppu.regFH]});}return out},all.map(a=>a.state));
 fs.writeFileSync(DIR+'/dumps.json',JSON.stringify(r));
 console.log(await g.p.evaluate(()=>nes.ppu.ntable1.join()+' '+nes.ppu.currentMirroring));
}finally{await g.close()}})();
