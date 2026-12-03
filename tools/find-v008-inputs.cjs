const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')),pad=jsnes.Controller;
const results=[];
for(const seed of ['run','combat','turret','water'])for(let mode=0;mode<8;mode++){
 const n=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures-v006',seed+'.json'))));for(let b=0;b<8;b++)n.buttonUp(1,b);
 const events=[];let prevWater=n.cpu.mem[0xb2],maxScroll=0,oldX=n.cpu.mem[0xfd],scroll=0;
 for(let f=0;f<1100;f++){
  for(let b=0;b<8;b++)n.buttonUp(1,b);
  const dir=mode===0||mode===4?'LEFT':'RIGHT';
  n.buttonDown(1,pad['BUTTON_'+dir]);if(mode%4!==0)n.buttonDown(1,pad.BUTTON_B);
  if(mode%4===2&&f%60<2||mode%4===3&&f%100<2)n.buttonDown(1,pad.BUTTON_A);
  n.frame();const m=n.cpu.mem,dx=(m[0xfd]-oldX+256)%256;if(dx<8)scroll+=dx;oldX=m[0xfd];maxScroll=Math.max(maxScroll,scroll);
  if(Boolean(m[0xb2])!==Boolean(prevWater)||m[0xb2]&128&&!(prevWater&128))events.push({frame:f,water:m[0xb2],state:m[0x90],y:m[0x31a]});prevWater=m[0xb2];
 }
 results.push({seed,mode,events,maxScroll});
}
fs.writeFileSync(path.join(root,'verification-v008-core/input-search.json'),JSON.stringify(results,null,2));
