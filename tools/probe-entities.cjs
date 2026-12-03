const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const n=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(n,fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')));
const owners=new Int8Array(64).fill(-1),write=n.cpu.write.bind(n.cpu),pcs=new Set();
n.cpu.write=function(a,v){if(a>=0x200&&a<0x300&&(a&3)===0){const p=this.REG_PC;owners[(a-0x200)/4]=p>=0x9284&&p<=0x936d?this.mem[5]:-1;pcs.add(p.toString(16))}if(a===0x4014)n.ppu.entityOwners=Array.from(owners);return write(a,v)};
let results=[];
for(let f=0;f<2200;f++){
 if(f%120===90&&f<635)n.buttonDown(1,jsnes.Controller.BUTTON_START);
 if(f%120===94||f===635)n.buttonUp(1,jsnes.Controller.BUTTON_START);
 if(f===950)n.buttonDown(1,jsnes.Controller.BUTTON_RIGHT);
 if(f===1050)n.buttonDown(1,jsnes.Controller.BUTTON_B);
 if(f===1140)n.buttonDown(1,jsnes.Controller.BUTTON_A);
 if(f===1142)n.buttonUp(1,jsnes.Controller.BUTTON_A);
 n.frame();
 if(f>=950&&f%40===0){const m=n.cpu.mem;results.push({f,x:m[0x334],y:m[0x31a],water:m[0xb2],death:m[0xb4],jump:m[0xa0],state:m[0x90],sequence:m[0xbc],timer:m[0xd2],flip:m[0x34e],code:m[0x300],playerOAM:(n.ppu.entityOwners||[]).map((owner,i)=>({owner,part:Array.from(n.ppu.spriteMem.slice(i*4,i*4+4))})).filter(a=>a.owner===0),enemies:Array.from({length:16},(_,i)=>({slot:i,type:m[0x528+i],routine:m[0x4b8+i],code:m[0x30a+i],x:m[0x33e+i],y:m[0x324+i]})).filter(e=>e.code)})}
 if(f===1100||f===1300||f===1550){fs.writeFileSync(path.join(root,`tools/probe-${f}.u32`),Buffer.from(new Uint32Array(n.ppu.buffer).buffer));fs.writeFileSync(path.join(root,`tools/probe-${f}.json`),JSON.stringify({...n.toJSON(),owners:n.ppu.entityOwners}))}
}
fs.writeFileSync(path.join(root,'tools/entity-probe.json'),JSON.stringify({pcs:[...pcs],results},null,2));console.log(JSON.stringify(results.filter((_,i)=>i%4===0),null,2));
