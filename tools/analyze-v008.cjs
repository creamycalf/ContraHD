const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')),pad=jsnes.Controller;
const result=[];
for(const [seed,buttons] of [['run',[]],['run',['LEFT']],['run',['UP']],['run',['UP','RIGHT']],['run',['UP','LEFT']],['run',['A']],['run',['A','DOWN','RIGHT']],['water',[]],['water',['UP']],['water',['UP','RIGHT']],['water',['LEFT']]]){
 const n=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures-v006',seed+'.json'))));for(let b=0;b<8;b++)n.buttonUp(1,b);
 for(const b of buttons)n.buttonDown(1,pad['BUTTON_'+b]);for(let f=0;f<8;f++){n.frame();if(f===1)n.buttonUp(1,pad.BUTTON_A)}
 n.buttonDown(1,pad.BUTTON_B);
 for(let f=0;f<20;f++){const before=n.cpu.mem.slice();n.frame();const m=n.cpu.mem;for(let s=0;s<10;s++)if(m[0x438+s]&&!before[0x438+s])result.push({seed,buttons,frame:f,aim:m[0xc2],air:m[0xa0],water:m[0xb2],player:[m[0x334],m[0x31a]],previousPlayer:[before[0x334],before[0x31a]],slot:s,bullet:[m[0x3c8+s],m[0x3b8+s]],offset:[m[0x3c8+s]-before[0x334],m[0x3b8+s]-before[0x31a]],velocity:[m[0x408+s],m[0x3f8+s]],bulletAim:m[0x428+s]})}
}
fs.mkdirSync(path.join(root,'verification-v008-core'),{recursive:true});fs.writeFileSync(path.join(root,'verification-v008-core/bullet-observations.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
const n=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures-v006/run.json'))));n.frame();const oam=[];
for(let i=0;i<64;i++){const a=n.ppu.spriteMem,o=i*4;if(a[o]<239)oam.push({i,y:a[o]+1,tile:a[o+1],attr:a[o+2],x:a[o+3],owner:n.ppu.entityOwners[i]})}
fs.writeFileSync(path.join(root,'verification-v008-core/oam-observations.json'),JSON.stringify(oam,null,2));
const t=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(t,rom);ContraJP.restoreState(t,JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures-v006/turret.json'))));for(let b=0;b<8;b++)t.buttonUp(1,b);t.buttonDown(1,pad.BUTTON_RIGHT);t.buttonDown(1,pad.BUTTON_B);for(let f=0;f<233;f++)t.frame();
const tiles={};for(let y=16;y<100;y++)for(let x=8;x<248;x++){const i=y*256+x,c=t.ppu.buffer[i],r=c&255,g=c>>8&255,b=c>>16&255,id=t.ppu.bgTileIds[i];if(g>r*1.25&&g>b*1.15){tiles[id]??={count:0,point:[x,y],visibility:t.ppu.pixrendered[i]&255};tiles[id].count++}}
fs.writeFileSync(path.join(root,'verification-v008-core/canopy-tiles.json'),JSON.stringify(tiles,null,2));
