/* Decode the native displayed sprite raster, not the HD artwork. */
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'verification-v013'),out=path.join(root,'art/v013-stage1/reference'),rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')),records=[];
for(const file of fs.readdirSync(dir).filter(s=>/^missing-actor-\d+\.json$/.test(s)).sort((a,b)=>parseInt(a.match(/\d+/)[0])-parseInt(b.match(/\d+/)[0]))){
 const e=JSON.parse(fs.readFileSync(path.join(dir,file))),n=new jsnes.NES({emulateSound:true,onFrame:()=>{}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,e.state);const p=ContraJP.getEntity(n.ppu,e.entity),data=Buffer.alloc(96*96*4);
 for(const s of [...p.parts].reverse())for(let y=0;y<16;y++)for(let x=0;x<8;x++){const yy=s.attr&128?15-y:y,xx=s.attr&64?7-x:x,base=(s.tile&1)*256+(s.tile&254)+(yy>>3),v=n.ppu.ptTile[base].pix[(yy&7)*8+xx];if(!v)continue;const c=n.ppu.sprPalette[(s.attr&3)*4+v],dx=s.x+x-p.x+8,dy=s.y+y-p.y+8;if(dx<0||dx>=96||dy<0||dy>=96)continue;const i=(dy*96+dx)*4;data[i]=c&255;data[i+1]=c>>8&255;data[i+2]=c>>16&255;data[i+3]=255;}
 const name=file.replace('.json','');fs.writeFileSync(path.join(out,name+'.rgba'),data);records.push({name,entity:e.entity,code:e.code,frame:e.frame,type:e.type,bounds:e.bounds,parts:p.parts,routine:n.cpu.mem[0x2c],chr:n.mmap.toJSON().jpChrBanks,mem:[n.cpu.mem[0x334],n.cpu.mem[0x31a]],palette:[...n.ppu.sprPalette],hashes:e.hashes});
}
fs.writeFileSync(path.join(out,'missing-source.json'),JSON.stringify(records,null,2));console.log(records.map(r=>({name:r.name,code:r.code,routine:r.routine,chr:r.chr,bounds:r.bounds})));
