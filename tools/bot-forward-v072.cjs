'use strict';
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/eight-clear-v072/source'),stage=Number(process.argv.find(x=>x.startsWith('--stage='))?.slice(8)||6),j=JSON.parse(fs.readFileSync(path.join(O,`guided${stage}.json`))),n=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(n,fs.readFileSync(path.join(R,'dist/ContraHD-PC-v072-99Lives/resources/app/private/local-game.nes')));n.ppu.renderBgScanline=Object.getPrototypeOf(n.ppu).renderBgScanline;ContraJP.restoreState(n,j.state);const inputs=j.inputs.slice();let stuck=0,last=0;
const es=()=>{const m=n.cpu.mem;return Array.from({length:16},(_,i)=>({i,t:m[0x528+i],r:m[0x4b8+i],x:m[0x33e+i],y:m[0x324+i],hp:m[0x578+i]})).filter(e=>e.r);};
for(let f=0;f<14000;f++){
 const m=n.cpu.mem,e=es(),h=f%6===0?[1]:[],p=m[0x64]*256+m[0x65]+m[0x334];if(p>last+2){last=p;stuck=0;}else stuck++;
 if(m[0x64]>=(stage===6?12:stage===7?14:10)){j.inputs=inputs;j.state=n.toJSON();break;}
 const wall=stage===7&&e.find(t=>[17,18].includes(t.t)&&t.hp&&t.hp<240&&t.x>m[0x334]&&t.x-m[0x334]<72);
 const horizontalBeam=stage===6&&e.some(t=>[17,18].includes(t.t)&&t.r>=3&&t.r<=4&&m[0x31a]>t.y&&m[0x31a]-t.y<40&&Math.abs(t.x-m[0x334])<200);
 const verticalBeam=stage===6&&e.some(t=>t.t===16&&t.r>=3&&t.r<=4&&t.x>m[0x334]-4&&t.x-m[0x334]<23);
 if(wall){h.push(7);if(wall.y>=m[0x31a]-2)h.push(5);}else if(horizontalBeam)h.push(5,7);else if(!verticalBeam)h.push(7);
 if(!wall&&!horizontalBeam&&!verticalBeam&&((stuck>30&&f%20===0)||(stage===7&&f%90===0))&&!(m[0xa0]&1))h.push(0);
 inputs.push(h);for(let b=0;b<8;b++)h.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();
 if(f%300===0)console.log(JSON.stringify({f:inputs.length,screen:m[0x64],offset:m[0x65],x:m[0x334],y:m[0x31a],lives:m[0x32],stuck,enemies:es()}));
 if(m[0x30]!==stage-1||m[0x38])break;
}
j.inputs=inputs;j.state=n.toJSON();j.completed=n.cpu.mem[0x30]!==stage-1;fs.writeFileSync(path.join(O,`guided${stage}.json`),JSON.stringify(j));console.log('DONE',stage,j.completed,inputs.length,n.cpu.mem[0x64],n.cpu.mem[0x32]);
