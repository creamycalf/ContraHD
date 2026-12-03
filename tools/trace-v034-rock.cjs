'use strict';
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-v034/source'),rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes'));

const n=new jsnes.NES({emulateSound:false});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(root,'verification-v034/before/route-328-state.json'))));
for(let f=0;f<100;f++){for(let b=0;b<8;b++)[1,5,6].includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();if(f%8===0){const m=n.cpu.mem;console.log(JSON.stringify({f,player:[m[0x334],m[0x31a],m[0x90],m[0xb0]],rock:[m[0x334+23],m[0x31a+23],m[0x578+13],m[0x4b8+13],m[0x598+13]],bullets:Array.from({length:16},(_,i)=>({i,sprite:m[0x368+i],routine:m[0x438+i],x:m[0x3c8+i],y:m[0x3b8+i]})).filter(b=>b.sprite)}));}}
