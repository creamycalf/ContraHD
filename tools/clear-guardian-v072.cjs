'use strict';
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/eight-clear-v072/source'),j=JSON.parse(fs.readFileSync(path.join(O,'guided8.json'))),n=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(n,fs.readFileSync(path.join(R,'dist/ContraHD-PC-v072-99Lives/resources/app/private/local-game.nes')));n.ppu.renderBgScanline=Object.getPrototypeOf(n.ppu).renderBgScanline;ContraJP.restoreState(n,j.state);const inputs=j.inputs.slice();
const es=()=>{const m=n.cpu.mem;return Array.from({length:16},(_,i)=>({i,t:m[0x528+i],r:m[0x4b8+i],x:m[0x33e+i],y:m[0x324+i],hp:m[0x578+i]})).filter(e=>e.r);};
let absent=0;
for(let f=0;f<6000;f++){
 const m=n.cpu.mem,t=es().find(e=>e.t===16&&e.hp&&e.hp<240&&e.r<4),h=f%6===0?[1]:[];
 if(t){absent=0;const tx=t.x-(m[0x31a]-10-t.y);if(f%6===0){h.push(4,7);}else if(m[0x334]>tx+1)h.push(6);else if(m[0x334]<tx-1)h.push(7);}
 else{absent++;if(absent>90)break;}
 inputs.push(h);for(let b=0;b<8;b++)h.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();
 if(f%180===0)console.log(JSON.stringify({f,lives:m[0x32],x:m[0x334],y:m[0x31a],enemies:es()}));
 if(m[0x38])break;
}
j.inputs=inputs;j.state=n.toJSON();j.completed=n.cpu.mem[0x30]===8||n.cpu.mem[0x18]===6;fs.writeFileSync(path.join(O,'guided8.json'),JSON.stringify(j));console.log('DONE',inputs.length,JSON.stringify(es()));
