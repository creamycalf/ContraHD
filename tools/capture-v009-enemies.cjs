const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'art/v009-faithful/reference'),rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes'));
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures-v007/manifest.json'))),records=[],seen=new Set();
for(const r of manifest.records.filter(r=>/^enemy[56]code\d+routine[23489]$/.test(r.name))){
 const n=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures-v007',r.name+'.json'))));n.frame();const p=ContraJP.getEntity(n.ppu,r.slot+10);if(!p)continue;const key=ContraJP.poseKey(n.ppu,p);if(seen.has(key))continue;seen.add(key);
 const ppu=n.ppu,data=Buffer.alloc(64*64*4),height=ppu.f_spriteSize?16:8;
 for(const part of [...p.parts].reverse())for(let dy=0;dy<height;dy++)for(let dx=0;dx<8;dx++){
  const xx=part.attr&64?7-dx:dx,yy=part.attr&128?height-1-dy:dy,t=height===16?((part.tile&1)*256+(part.tile&254)+(yy>=8?1:0)):part.tile+(ppu.f_spPatternTable?256:0),v=ppu.ptTile[t].pix[(yy%8)*8+xx];if(!v)continue;
  const c=ppu.sprPalette[(part.attr&3)*4+v],x=part.x+dx-p.x+16,y=part.y+dy-p.y+16;if(x<0||x>=64||y<0||y>=64)continue;const i=(y*64+x)*4;data[i]=c&255;data[i+1]=c>>8&255;data[i+2]=c>>16&255;data[i+3]=255;
 }
 const file=`enemy-${String(records.length).padStart(2,'0')}.rgba`;fs.writeFileSync(path.join(out,file),data);records.push({index:records.length,file,poseKey:key,scenario:r.name,type:n.cpu.mem[0x528+r.slot],bounds:[p.x,p.y,p.w,p.h],parts:p.parts});
}
fs.writeFileSync(path.join(out,'enemy-pose-map.json'),JSON.stringify(records,null,2));console.log(records.map(r=>[r.index,r.scenario,r.bounds]));
