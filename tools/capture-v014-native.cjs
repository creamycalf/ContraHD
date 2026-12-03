/* Observe the untouched source; no controller or gameplay memory changes. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'art/v014-presentation/reference');fs.mkdirSync(out,{recursive:true});
const backup=path.join(root,'build-cache/before-v014');if(!fs.existsSync(backup)){fs.mkdirSync(backup,{recursive:true});for(const f of ['pc-app','pc-shell','tools/build_pc.py','HANDOFF.md','README.md','AGENTS.md','PC-README.txt','launch-playtest.cmd','playtest/jp-core.js']){const s=path.join(root,f);if(fs.existsSync(s))fs.cpSync(s,path.join(backup,f),{recursive:true});}}
let buffer;const n=new jsnes.NES({emulateSound:true,onFrame:b=>buffer=b.slice()});ContraJP.loadJapan(n,fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')));ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(root,'verification-v013/source/replay-5331.json'))));
const frames=[],unique=new Map();
for(let f=5332;f<6035;f++){
 for(let b=0;b<8;b++)n.buttonUp(1,b);n.frame();const banks=n.mmap.toJSON().jpChrBanks;if(banks[0]!==49||n.cpu.mem[0x30]!==0)continue;
 let x0=256,y0=240,x1=-1,y1=-1;for(let y=8;y<232;y++)for(let x=8;x<248;x++)if(buffer[y*256+x]){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
 if(x1<0){frames.push({f,blank:true});continue;}
 const w=x1-x0+1,h=y1-y0+1,data=Buffer.alloc(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=buffer[(y+y0)*256+x+x0],i=(y*w+x)*4;data[i]=c&255;data[i+1]=(c>>8)&255;data[i+2]=(c>>16)&255;data[i+3]=c?255:0;}
 const key=crypto.createHash('sha1').update(data).digest('hex');if(!unique.has(key)){const index=unique.size;unique.set(key,index);fs.writeFileSync(path.join(out,'pose-'+index+'.rgba'),data);}
 // Runtime matches the actual displayed raster, including native fades and clipping.
 let hash=2166136261;for(const c of buffer)hash=Math.imul(hash^c,16777619)>>>0;
 frames.push({f,index:unique.get(key),key,hash,bounds:[x0,y0,w,h],banks});
}
const records=[...unique].map(([key,index])=>({index,key,...frames.find(f=>f.index===index)}));fs.writeFileSync(path.join(out,'cinematic-native.json'),JSON.stringify({frames,records},null,2));
// HUD: original unowned OAM at the fixed source HUD rows, with live CHR pixels.
ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(root,'tools/fixtures-v006/run.json'))));n.frame();const hud=[];
for(let i=0;i<64;i++){const a=n.ppu.spriteMem,o=i*4,y=a[o]+1,tile=a[o+1],attr=a[o+2],x=a[o+3];if(y>=40||y<8)continue;const data=Buffer.alloc(8*16*4);for(let dy=0;dy<16;dy++)for(let dx=0;dx<8;dx++){const xx=attr&64?7-dx:dx,yy=attr&128?15-dy:dy,v=n.ppu.ptTile[(tile&1)*256+(tile&254)+(yy>>3)].pix[(yy&7)*8+xx];if(!v)continue;const c=n.ppu.sprPalette[(attr&3)*4+v],j=(dy*8+dx)*4;data[j]=c&255;data[j+1]=c>>8&255;data[j+2]=c>>16&255;data[j+3]=255;}fs.writeFileSync(path.join(out,'hud-'+hud.length+'.rgba'),data);hud.push({i,x,y,tile,attr,owner:n.ppu.entityOwners[i],pixels:[...data]});}
fs.writeFileSync(path.join(out,'hud-native.json'),JSON.stringify(hud));console.log(JSON.stringify({cinematicFrames:frames.length,unique:records.length,poses:records.map(r=>({index:r.index,bounds:r.bounds,f:r.f})),hud:hud.map(({pixels,...r})=>r)}));
