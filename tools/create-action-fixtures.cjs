const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'tools/fixtures-v006');fs.mkdirSync(out,{recursive:true});
const rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes'));
const original=new jsnes.NES({emulateSound:false,onFrame:()=>{}}),hd=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(original,rom);ContraJP.loadJapan(hd,rom);ContraJP.installRenderFilter(hd,()=>hd.cpu.mem[0x18]===5&&hd.cpu.mem[0x2c]===4);
let mismatches=0,enemyFalsePositives=0,preservedEnemyParts=0,fixtures=[],seen=new Set();
for(let frame=0;frame<3000;frame++){
 for(const n of [original,hd]){if(frame%120===90&&frame<635)n.buttonDown(1,jsnes.Controller.BUTTON_START);if(frame%120===94||frame===635)n.buttonUp(1,jsnes.Controller.BUTTON_START);if(frame===950)n.buttonDown(1,jsnes.Controller.BUTTON_RIGHT);if(frame===1050)n.buttonDown(1,jsnes.Controller.BUTTON_B);if(frame===1140)n.buttonDown(1,jsnes.Controller.BUTTON_A);if(frame===1142)n.buttonUp(1,jsnes.Controller.BUTTON_A);n.frame()}
 const m=original.cpu.mem;
 if(!m.slice(0,2048).every((v,i)=>v===hd.cpu.mem[i]))mismatches++;
 let kind=frame===1000?'run':frame===1160?'jump':frame===1280?'death':frame===1220?'combat':frame===2120?'water':null;
 for(let i=0;i<64;i++){const o=i*4,p=hd.ppu;if(p.entityOwners[i]>=10&&p.spriteMem[o]<239){preservedEnemyParts++;if(ContraJP.isPlayerTile(p.spriteMem[o+1],p.spriteMem[o+2],p.spriteMem[o+3],p.spriteMem[o],p))enemyFalsePositives++}}
 if(kind){const state=original.toJSON();fs.writeFileSync(path.join(out,kind+'.json'),JSON.stringify(state));fixtures.push({kind,frame,water:m[0xb2],state:m[0x90],x:m[0x334],y:m[0x31a],entities:Array.from(new Set(original.ppu.entityOwners)).filter(v=>v>=0)})}
 if(!seen.has('turret')&&m[0x30]===0){for(let i=0;i<16;i++)if([4,7].includes(m[0x528+i])&&m[0x4b8+i]===4){seen.add('turret');fs.writeFileSync(path.join(out,'turret.json'),JSON.stringify(original.toJSON()));fixtures.push({kind:'turret',frame,type:m[0x528+i],slot:i,x:m[0x33e+i],y:m[0x324+i]});break}}
}
const report={frames:3000,ramMismatchedFrames:mismatches,enemyPartsChecked:preservedEnemyParts,enemyPartsClassifiedAsPlayer:enemyFalsePositives,fixtures,passed:mismatches===0&&enemyFalsePositives===0&&preservedEnemyParts>100};fs.writeFileSync(path.join(out,'core-report.json'),JSON.stringify(report,null,2));console.log(report);
