/* Validate projection against execution of the actual JP 6502 collision routine.
 * This disposable diagnostic CPU is never used by the game. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..');vm.runInThisContext(fs.readFileSync(path.join(root,'pc-app/world.js'),'utf8')+';globalThis.WorldSurface=WorldSurface');
const n=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(n,fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')));ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures-v006/run.json'))));
const m=n.cpu.mem,signature=[0x98,0x85,0x15,0x18,0x65,0xfc,0xb0];let address=-1;
for(let p=0x8000;p<0xfff0;p++)if(signature.every((v,i)=>m[p+i]===v)){address=p;break}
if(address<0)throw Error('JP collision routine signature not found');
const surface=new WorldSurface(),mismatches=[];let cases=0;
for(let i=0;i<128;i++)m[0x680+i]=(i*37+29)&255;
for(const scrollY of [0,16,239,240,255])for(const scrollX of [0,15,239,255])for(const table of [0,1])for(const x of [0,15,16,63,64,127,128,239,255])for(let y=0;y<224;y++){
 m[0xfc]=scrollY;m[0xfd]=scrollX;m[0xff]=table;m[0x10]=0;m[0x13]=x;m[0x40]=0;n.cpu.REG_Y=y;n.cpu.REG_PC=address-1;
 let steps=0;while(m[n.cpu.REG_PC+1]!==0x60&&steps++<100)n.cpu.emulate();if(steps>=100)throw Error('Collision routine did not return');
 const expected=n.cpu.REG_ACC===128?3:n.cpu.REG_ACC,actual=surface.codeAt(m,x,y);cases++;
 if(expected!==actual&&mismatches.length<15)mismatches.push({scrollY,scrollX,table,x,y,expected,actual});
}
const report={address:address.toString(16),cases,mismatches,passed:mismatches.length===0};fs.writeFileSync(path.join(root,'verification-v008-core/surface-report.json'),JSON.stringify(report,null,2));if(!report.passed)process.exitCode=1;
