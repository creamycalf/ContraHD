'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),register=require('../pc-shell/campaign-store-v059.cjs');
(async()=>{
 const root=path.resolve(__dirname,'../verification-v059/storage-fixture-'+process.pid),handlers=new Map();await fs.mkdir(root,{recursive:true});await fs.writeFile(path.join(root,'save-v005.json'),'old save stays intact');
 register({getPath:()=>root},{handle:(name,fn)=>handlers.set(name,fn)});
 const save=(id)=>JSON.stringify({format:'contra-hd-campaign-v059',romSHA1:'376836361f404c815d404e1d5903d5d11f4eff0e',cleared:[0],run:{id,mode:'challenge',character:'red',stage:1,remaining:2,restartRequired:false},settings:{volume:31},snapshot:null});
 const write=text=>handlers.get('campaign-write')(null,text),read=()=>handlers.get('campaign-read')();
 await write(save('first'));await write(save('second'));const current=await read();
 let rejected=false;try{await write('{bad json');}catch{rejected=true;}
 await fs.writeFile(path.join(root,'campaign-v059.json.gz.tmp'),'interrupted write');const interrupted=await read();
 await fs.writeFile(path.join(root,'campaign-v059.json.gz'),'corrupt primary');const recovered=await read();
 await Promise.all([write(save('third')),write(save('fourth'))]);const queued=await read();
 const checks={current:JSON.parse(current.text).run.id==='second',invalidRejected:rejected,interruptedSafe:JSON.parse(interrupted.text).run.id==='second',backupRecovered:recovered.backup&&JSON.parse(recovered.text).run.id==='first',orderedWrites:JSON.parse(queued.text).run.id==='fourth',legacyUntouched:await fs.readFile(path.join(root,'save-v005.json'),'utf8')==='old save stays intact'};
 const report={checks,passed:Object.values(checks).every(Boolean),fixture:true};await fs.writeFile(path.resolve(__dirname,'../verification-v059/storage-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(!report.passed)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
