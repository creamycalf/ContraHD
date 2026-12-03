'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/eight-clear-v072/source'),rom=fs.readFileSync(path.join(R,'dist/ContraHD-PC-v072-99Lives/resources/app/private/local-game.nes'));
const text=fs.readFileSync(path.join(O,'reference-contra.fm2'),'utf8'),rows=text.split(/\r?\n/).filter(x=>x.startsWith('|')).map(x=>{const s=x.split('|')[2];return Array.from(s).flatMap((v,i)=>v==='.'||v===' '?[]:[7-i]);});
const n=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(n,rom);
// Rendering observation is unnecessary for controller planning. Use the
// original JSNES scanline renderer; CPU, PPU timing and sprite hits stay intact.
n.ppu.renderBgScanline=Object.getPrototypeOf(n.ppu).renderBgScanline;
const offset=Number(process.argv.find(x=>x.startsWith('--offset='))?.slice(9)||0),max=Number(process.argv.find(x=>x.startsWith('--max='))?.slice(6)||rows.length+1800);
const from=Number(process.argv.find(x=>x.startsWith('--from='))?.slice(7)||0);if(from)ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(O,'tas-boot1-entry.json'))));
const marks=[],entries=[];let last='',stage=-1,firstDeath=null;
const inputs=[];
const trace=process.argv.includes('--trace')?fs.openSync(path.join(O,'js-reference-ram.bin'),'w'):null;
for(let f=0;f<max;f++){
 if(trace!==null)fs.writeSync(trace,Buffer.from(n.cpu.mem.slice(0,2048)));
 const h=rows[f+from+offset]||[];inputs.push(h);for(let b=0;b<8;b++)h.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();
 const m=n.cpu.mem,key=[m[0x18],m[0x2c],m[0x30],m[0x64],m[0x32],m[0x38]].join('/');
 if(key!==last){marks.push({f,key,x:m[0x334],y:m[0x31a]});last=key;}
 if(m[0x18]===5&&m[0x2c]===4&&m[0x30]!==stage){stage=m[0x30];entries.push({f,stage:stage+1});fs.writeFileSync(path.join(O,`tas-entry-${stage+1}.json`),JSON.stringify(n.toJSON()));console.log('ENTRY',f,stage+1);}
 if(m[0x90]===2&&m[0x18]===5&&!firstDeath)firstDeath={f,stage:m[0x30],screen:m[0x64]};
 if(f%600===0)fs.writeFileSync(path.join(O,`tas-progress-${offset}.json`),JSON.stringify({f,entries,last,firstDeath}));
 if(m[0x38]&&m[0x18]===5)break;
}
const m=n.cpu.mem,report={offset,romMD5:crypto.createHash('md5').update(rom.subarray(16)).digest('base64'),inputFrames:inputs.length,entries,marks,firstDeath,final:{main:m[0x18],routine:m[0x2c],stage:m[0x30],screen:m[0x64],reserves:m[0x32],over:m[0x38]},inputs};
if(trace!==null)fs.closeSync(trace);
fs.writeFileSync(path.join(O,`tas-probe-${offset}.json`),JSON.stringify(report));console.log(JSON.stringify({...report,inputs:undefined,marks:undefined}));
