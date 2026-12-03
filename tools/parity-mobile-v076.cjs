const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.resolve(__dirname,'..'),A=R,B=path.join(R,'build-cache/mobile-v076-assets/www'),rom=fs.readFileSync(path.join(B,'local-game.nes'));
function core(base){const ctx=vm.createContext({console,Uint8Array,Uint16Array,Uint32Array,Int16Array,Int32Array,Float32Array,ArrayBuffer,setTimeout,clearTimeout});for(const f of ['playtest/vendor/jsnes.js','playtest/jp-core.js'])vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx);let image;const n=new ctx.jsnes.NES({emulateSound:false,onFrame:b=>image=Array.from(b)});ctx.ContraJP.loadJapan(n,rom);return{ctx,n,get image(){return image}};}
const a=core(A),b=core(B),report={description:'Original JSNES/ContraJP source versus Babel mobile output. Controller input only, no HP/AI edits.',stages:[],passed:false};
function compare(f){for(const name of ['REG_PC','REG_ACC','REG_X','REG_Y','REG_SP'])if(a.n.cpu[name]!==b.n.cpu[name])throw Error(name+' '+f);if(!a.n.cpu.mem.slice(0,2048).every((v,i)=>v===b.n.cpu.mem[i]))throw Error('RAM '+f);if(!a.n.ppu.spriteMem.every((v,i)=>v===b.n.ppu.spriteMem[i]))throw Error('OAM '+f);if(f%20===0&&!a.image.every((v,i)=>v===b.image[i]))throw Error('Native raster '+f);}
for(let stage=1;stage<=8;stage++){
 const seed=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}-seed.json`),'utf8'));
 for(const c of [a,b])c.ctx.ContraJP.restoreState(c.n,structuredClone(seed));
 for(let f=0;f<400;f++){for(const c of [a,b]){f%60<30?c.n.buttonDown(1,7):c.n.buttonUp(1,7);f%12<6?c.n.buttonDown(1,1):c.n.buttonUp(1,1);f%80<10?c.n.buttonDown(1,0):c.n.buttonUp(1,0);c.n.frame();}compare(f);}
 report.stages.push({stage,pairedFrames:400,ram:true,registers:true,spriteOAM:true,rasterSamples:20});
}
report.passed=true;fs.writeFileSync(path.join(R,'verification-v076-mobile/native-transpile-parity.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
