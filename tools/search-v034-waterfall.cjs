'use strict';
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-v034/source');fs.mkdirSync(out,{recursive:true});
const rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')),campaign=JSON.parse(fs.readFileSync(path.join(root,'art/v018-worlds/campaign.json'))),records=JSON.parse(fs.readFileSync(path.join(root,'art/v018-worlds/source-topology.json'))),s=campaign.stages[2],lookup=new Map(records.map(r=>[r.config+'/'+r.id,r]));
const ledges=[];for(const page of s.screens)for(let y=0;y<240;y+=16)for(let x=0;x<256;x+=16){const r=lookup.get(page.config+'/'+page.supertiles[(y>>5)*8+(x>>5)]),t=r.tiles[(y%32>>4)*8+(x%32>>4)*2];if(t&&t<s.header[9])ledges.push({x:x+8,y:(s.screen_count-1-page.index)*240+y});}
const n=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(root,'tools/stage-3.json'))));
// Sole authorized gameplay exception: the same once-only new-practice grant.
n.cpu.mem[0x32]=98;const seed=n.toJSON();fs.writeFileSync(path.join(out,'entry-99.json'),JSON.stringify(seed));
const old=JSON.parse(fs.readFileSync(path.join(root,'verification-v018/source/waterfall-probe.json'))),inputs=[],checkpoints=[],seen=new Set();let target=null;
for(let f=0;f<12000;f++){
 const m=n.cpu.mem,top=(s.screen_count-1)*240-m[0x64]*240-m[0x65],x=m[0x334],foot=top+m[0x31a]+12;let held=[];
 if(f<old.inputs.length)held=old.inputs[f];else{
  if(!(m[0xa0]&1)||!target){const choices=ledges.filter(p=>p.y<foot-10&&p.y>foot-56);choices.sort((a,b)=>(Math.abs(a.x-x)+Math.abs(foot-a.y-48)*.8)-(Math.abs(b.x-x)+Math.abs(foot-b.y-48)*.8));target=choices[0]||{x:160,y:foot-32};if(f%2===0&&Math.abs(target.x-x)<44)held.push(0);}
  if(target.x>x+4)held.push(7);else if(target.x<x-4)held.push(6);if(f%8<3)held.push(1);
 }
 inputs.push(held);for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();
 const keys=[m[0x64]+'/'+Math.floor(m[0x65]/32)];for(let slot=0;slot<16;slot++)if(m[0x528+slot]===16&&m[0x4b8+slot])keys.push('platform-'+m[0x64]);
 for(const key of keys)if(!seen.has(key)){seen.add(key);const file='frame-'+f+'.json';fs.writeFileSync(path.join(out,file),JSON.stringify(n.toJSON()));checkpoints.push({f,key,file,screen:m[0x64],offset:m[0x65],lives:m[0x32]});console.log(JSON.stringify(checkpoints.at(-1)));}
 if(m[0x30]!==2||m[0x2c]>10)break;
}
fs.writeFileSync(path.join(out,'route.json'),JSON.stringify({seed:'verification-v034/source/entry-99.json',inputs,checkpoints,final:{screen:n.cpu.mem[0x64],offset:n.cpu.mem[0x65],routine:n.cpu.mem[0x2c]}}));
