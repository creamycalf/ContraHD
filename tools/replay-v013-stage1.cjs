/* Flatten successful checkpoint branches into one reproducible native input run. */
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-v013/source'),read=name=>JSON.parse(fs.readFileSync(path.join(out,name+'.json')));
const segments=[read('inputs-48').slice(0,1942),read('climb-inputs').inputs.slice(0,22*45),read('finish-inputs').inputs.slice(0,13*30),read('finish2-inputs').inputs.slice(0,73*15),read('boss-inputs-1').inputs,...[Array.from({length:700},()=>[])]];
const proposed=segments.flat(),rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')),n=new jsnes.NES({emulateSound:true,onFrame:()=>{}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(__dirname,'stage-1.json'))));
const inputs=[],captureFrames=[],marks=[];let lastScreen=-1,lastRoutine=4;
for(let f=0;f<proposed.length;f++){
 const held=proposed[f];for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();inputs.push(held);const m=n.cpu.mem;
 if(m[0x64]!==lastScreen||m[0x2c]!==lastRoutine||f%600===0){captureFrames.push(f);marks.push({f,screen:m[0x64],stage:m[0x30],routine:m[0x2c],lives:m[0x32],gameOver:m[0x38],weapon:m[0xaa]});const name='replay-'+f;fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(n.toJSON()));fs.writeFileSync(path.join(out,name+'.u32'),Buffer.from(Uint32Array.from(n.ppu.buffer).buffer));lastScreen=m[0x64];lastRoutine=m[0x2c];console.log(JSON.stringify(marks.at(-1)))}
 if(m[0x30]===1||m[0x38])break;
}
const report={kind:'input-only-original-stage1-route',emulateSound:true,seed:'tools/stage-1.json',inputs,captureFrames,marks,frames:inputs.length,completed:n.cpu.mem[0x30]===1};fs.writeFileSync(path.join(out,'final-replay.json'),JSON.stringify(report));console.log('COMPLETE',report.completed,report.frames);
