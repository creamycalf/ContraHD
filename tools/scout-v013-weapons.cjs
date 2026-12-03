/* Find legitimate first-stage pickups with original controller input only. */
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-v013/source'),rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')),p=jsnes.Controller,results=[];
for(let mode=0;mode<14;mode++){
 const n=new jsnes.NES({emulateSound:true,onFrame:()=>{}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(__dirname,'stage-1.json'))));
 const inputs=[],events=[];let oldWeapon=0,targetSeen=0;
 for(let f=0;f<1100;f++){
  const m=n.cpu.mem,items=Array.from({length:16},(_,s)=>({slot:s,code:m[0x30a+s],x:m[0x33e+s],y:m[0x324+s],type:m[0x528+s],active:m[0x4b8+s]})).filter(x=>x.active&&((x.code>=0x2f&&x.code<=0x34)||[0x4d,0x4e].includes(x.code)));
  const item=items.find(i=>i.code>=0x2f&&i.code<=0x34),capsule=items.find(i=>[0x4d,0x4e].includes(i.code));
  let held=[...(f%8<3?[p.BUTTON_B]:[])],x=m[0x334],y=m[0x31a];
  if(item){const dx=item.x-x;if(Math.abs(dx)>3)held.push(dx>0?p.BUTTON_RIGHT:p.BUTTON_LEFT);if(item.y<y-12&&!m[0xa0]&&!m[0xa4])held.push(p.BUTTON_A);targetSeen++;}
  else if(capsule&&mode<8){const dx=capsule.x-x,dy=y-capsule.y;
   if(Math.abs(dx)<18)held.push(p.BUTTON_UP);else{held.push(dx>0?p.BUTTON_RIGHT:p.BUTTON_LEFT);if(mode%2===0||dy>30)held.push(p.BUTTON_UP)}
   if(mode>=4&&f%70<2)held.push(p.BUTTON_A);
  }else{
   if(f>(mode%4)*90)held.push(p.BUTTON_RIGHT);
   if(mode%3===0)held.push(p.BUTTON_UP);
   if(mode>=8&&f%(50+mode*3)<2)held.push(p.BUTTON_A);
  }
  inputs.push(held);for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();const weapon=m[0xaa]&15;
  if(items.length&&f%30===0)events.push({f,items,player:[x,y],weapon});
  if(weapon!==oldWeapon){const name='weapon-'+weapon+'-mode-'+mode+'-f-'+f;fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(n.toJSON()));events.push({f,name,weapon});console.log(JSON.stringify({mode,f,name,weapon}));oldWeapon=weapon;}
  if(m[0x38]||weapon>0)break;
 }
 fs.writeFileSync(path.join(out,'weapon-scout-'+mode+'.json'),JSON.stringify({seed:'tools/stage-1.json',inputs,events}));results.push({mode,weapon:oldWeapon,targetSeen,events:events.length});
}
fs.writeFileSync(path.join(out,'weapon-scout-results.json'),JSON.stringify(results,null,2));console.log(results);
