const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes'));
let report=[];
for(const name of ['run','jump','death','water','combat','turret']){
 const a=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(a,rom);
 const s=JSON.parse(fs.readFileSync(path.join(root,'tools/fixtures-v006',name+'.json')));ContraJP.restoreState(a,s);
 for(let i=0;i<4;i++)a.frame();const saved=a.toJSON();const b=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(b,rom);ContraJP.restoreState(b,saved);
 let ram=0,ppu=0;for(let i=0;i<60;i++){a.frame();b.frame();if(!a.cpu.mem.slice(0,2048).every((v,k)=>v===b.cpu.mem[k]))ram++;if(!a.ppu.buffer.every((v,k)=>v===b.ppu.buffer[k]))ppu++;}report.push({name,frames:60,ramMismatches:ram,videoMismatches:ppu});
}
fs.writeFileSync(path.join(root,'tools/fixtures-v006/restore-report.json'),JSON.stringify({tests:report,passed:report.every(x=>!x.ramMismatches&&!x.videoMismatches)},null,2));
