const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),source=path.join(root,'dist/ContraHD-PC-v031/resources/app/game'),mobile=path.join(root,'build-cache/mobile-v031-assets/www'),rom=fs.readFileSync(path.join(root,'dist/ContraHD-PC-v031/resources/app/private/local-game.nes'));
function core(base){const context=vm.createContext({console,Uint8Array,Uint16Array,Uint32Array,Int16Array,Int32Array,Float32Array,ArrayBuffer,setTimeout,clearTimeout});vm.runInContext(fs.readFileSync(path.join(base,'playtest/vendor/jsnes.js'),'utf8'),context);vm.runInContext(fs.readFileSync(path.join(base,'playtest/jp-core.js'),'utf8'),context);let image;const nes=new context.jsnes.NES({emulateSound:false,onFrame:b=>image=Array.from(b)});context.ContraJP.loadJapan(nes,rom);return{nes,get image(){return image}};}
const a=core(source),b=core(mobile),report={pairedFrames:0,ramParity:true,spriteParity:true,registerParity:true,nativeRasterParity:true};
for(let frame=0;frame<1400;frame++){
 for(const c of [a,b]){const n=c.nes;if(frame%120===90&&frame<635)n.buttonDown(1,3);if(frame%120===94||frame===635)n.buttonUp(1,3);if(frame===960)n.buttonDown(1,7);if(frame===1200)n.buttonUp(1,7);if(frame>950&&frame%16===0)n.buttonDown(1,1);if(frame>950&&frame%16===1)n.buttonUp(1,1);n.frame();}
 if(!a.nes.cpu.mem.slice(0,2048).every((v,i)=>v===b.nes.cpu.mem[i]))throw Error('RAM mismatch at '+frame);
 if(!a.nes.ppu.spriteMem.every((v,i)=>v===b.nes.ppu.spriteMem[i]))throw Error('Sprite mismatch at '+frame);
 for(const key of ['REG_PC','REG_ACC','REG_X','REG_Y','REG_SP'])if(a.nes.cpu[key]!==b.nes.cpu[key])throw Error('Register mismatch at '+frame);
 if(frame%20===0&&!a.image.every((v,i)=>v===b.image[i]))throw Error('Raster mismatch at '+frame);
 report.pairedFrames++;
}
report.passed=true;fs.writeFileSync(path.join(root,'verification-v031-mobile/native-transpile-parity.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
