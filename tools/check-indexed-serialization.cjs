const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),vm=require('vm'),cp=require('child_process'),{chromium}=require('playwright'),{createDevServer}=require('./serve-dev.cjs');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-current/seven-indexed-serialization');
const context=vm.createContext({window:null,structuredClone});context.window=context;vm.runInContext(fs.readFileSync(path.join(R,'pc-app/snapshot-copy.js'),'utf8'),context);
const copy=context.copyNativeSnapshot106;
// Real native snapshot shapes, including large dense arrays and nested tiles.
const archived=[];
for(let stage=1;stage<=8;stage++){
 const original=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}-seed.json`),'utf8'));
 // Run inside the function's realm so the plain-object fast path is exercised.
 const state=vm.runInContext('JSON.parse('+JSON.stringify(JSON.stringify(original))+')',context),t=performance.now(),fast=copy(state),ms=performance.now()-t;
 assert.equal(JSON.stringify(fast),JSON.stringify(structuredClone(state)));assert.notEqual(fast,state);assert.notEqual(fast.cpu.mem,state.cpu.mem);assert.notEqual(fast.ppu.ptTile,state.ppu.ptTile);
 archived.push({stage,ms,identical:true});
}
(async()=>{fs.mkdirSync(Q,{recursive:true});const server=createDevServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});const report={scope:'Actual menu snapshots restored into baseline/current JSNES serializers; complete save JSON equality and isolated cores run with identical ordinary inputs. Not live campaign/Boss acceptance or user-save modification.',archived,cases:[],errors:[]};try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});page.on('pageerror',e=>report.errors.push(e.message));await page.addInitScript(()=>{CONTRA_NEW_ART_TRIAL_DEFAULT=true;CONTRA_WIDE_LAYOUT_DEFAULT=true;CONTRA_PC_FULL_ATLAS=true;});await page.goto(`http://127.0.0.1:${server.address().port}/pc-app/preview.html`);await page.waitForFunction(()=>campaign059?.ready&&renderAssetsReady,null,{timeout:180000});await page.evaluate(()=>{verifying=true;const old=begin;begin=async(...a)=>{try{return await old(...a);}finally{paused=true;}};});
 const baseline=cp.execFileSync('git',['show','55e7494:playtest/vendor/jsnes.js'],{cwd:R,encoding:'utf8'});await page.evaluate(source=>{const mod={exports:{}};new Function('module','exports',source)(mod,mod.exports);window.SerializerBaseline106=mod.exports;},baseline);
 for(let stage=1;stage<=8;stage++){
  await page.evaluate(()=>campaign059.home());await page.click('#practice');await page.locator('#stage-grid .mission').nth(stage-1).click();await page.click('#launch-run');await page.waitForFunction(()=>started&&!booting&&paused);
  const row=await page.evaluate(()=>{
   const raw=nes.toJSON(),text=JSON.stringify(raw),oldAt=performance.now(),old=structuredClone(raw),oldMs=performance.now()-oldAt,newAt=performance.now(),fast=copyNativeSnapshot106(raw),newMs=performance.now()-newAt;
   const a=new SerializerBaseline106.NES({emulateSound:false,onFrame(){}}),b=new jsnes.NES({emulateSound:false,onFrame(){}});ContraJP.loadJapan(a,rom);ContraJP.loadJapan(b,rom);ContraJP.restoreState(a,structuredClone(old));ContraJP.restoreState(b,structuredClone(fast));
   const serializeA=performance.now(),oldSerialized=a.toJSON(),oldSerializeMs=performance.now()-serializeA,serializeB=performance.now(),newSerialized=b.toJSON(),newSerializeMs=performance.now()-serializeB,serializeEqual=JSON.stringify(oldSerialized)===JSON.stringify(newSerialized);
   let differentFrame=null;for(let f=0;f<180;f++){for(let k=0;k<8;k++){const down=k===1||k===7||k===0&&f%60<30;for(const core of [a,b])down?core.buttonDown(1,k):core.buttonUp(1,k);}a.frame();b.frame();if(a.cpu.mem.some((v,i)=>v!==b.cpu.mem[i])){differentFrame=f;break;}}
   const savedText=JSON.stringify(fast);const currentFrame=frame;deferFramePaint=true;try{tick();}finally{deferFramePaint=false;}
   return {stage:level+1,frame:currentFrame,oldMs,newMs,oldSerializeMs,newSerializeMs,serializeEqual,serializedEqual:JSON.stringify(old)===savedText,snapshotIndependent:JSON.stringify(fast)===savedText,cpuRestoredInputsEqual:differentFrame===null,differentFrame,gl:renderer.gl.getError()};
  });report.cases.push(row);console.log(JSON.stringify(row));
 }
 report.passed=report.cases.length===8&&report.errors.length===0&&report.cases.every(x=>x.serializeEqual&&x.serializedEqual&&x.snapshotIndependent&&x.cpuRestoredInputsEqual&&!x.gl);
}catch(e){report.errors.push(String(e.stack||e));report.passed=false;}finally{fs.writeFileSync(path.join(Q,'report.json'),JSON.stringify(report,null,2));await browser.close();server.close();}console.log(JSON.stringify({passed:report.passed,errors:report.errors}));process.exitCode=report.passed?0:1;})().catch(e=>{console.error(e);process.exitCode=1;});
