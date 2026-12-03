const {fs,path,O,core,step}=require('./speedrun-core-v073.cjs'),crypto=require('node:crypto');
function differences(a,b,k='state',out=[]){if(out.length>=30)return out;if(a&&b&&typeof a==='object'&&typeof b==='object'){for(const x of new Set([...Object.keys(a),...Object.keys(b)]))differences(a[x],b[x],k+'.'+x,out);}else if(a!==b)out.push({k,a,b});return out;}
(async()=>{const n=core(),rows=[];let initialized=false;
for(let stage=1;stage<=8;stage++){
 let route,seed;for(;;){try{route=JSON.parse(fs.readFileSync(path.join(O,`clear${stage}.json`)));seed=JSON.parse(fs.readFileSync(path.join(O,`clear${stage}-seed.json`)));if(route.completed&&route.guide==='reference-contra.fm2'&&route.zeroDeaths)break;}catch{}await new Promise(r=>setTimeout(r,3000));}
 if(!initialized){ContraJP.restoreState(n,structuredClone(seed));initialized=true;}else if(differences(n.toJSON(),seed).length)throw Error('Campaign boundary mismatch '+stage);
 let samples=0,deaths=0,lastState=n.cpu.mem[0x90],lastSfx=-1;const gain=[];n.opts.onAudioSample=()=>samples++;
 for(let f=0;f<route.inputs.length;f++){step(n,route.inputs[f]);const m=n.cpu.mem;if(m[0x90]===2&&lastState!==2)deaths++;lastState=m[0x90];const sfx=!!(m[0x10a]||m[0x10b]);if(Number(sfx)!==lastSfx){gain.push({f,sample:samples,sfx});lastSfx=Number(sfx);}if(m[0x38])throw Error('Game over '+stage);}
 const state=n.toJSON(),diff=differences(state,route.state);if(diff.length){fs.writeFileSync(path.join(O,`audit-diff-${stage}.json`),JSON.stringify(diff,null,2));throw Error('Final native state mismatch '+stage);}if(deaths)throw Error('Death in accepted route '+stage);
 const row={stage,frames:route.inputs.length,samples,completed:true,deaths,weapon:n.cpu.mem[0xaa],finalStage:n.cpu.mem[0x30],gameOver:n.cpu.mem[0x38],routeSHA256:crypto.createHash('sha256').update(fs.readFileSync(path.join(O,`clear${stage}.json`))).digest('hex'),gain};
 fs.writeFileSync(path.join(O,`audio-native-gain-${stage}.json`),JSON.stringify(row));rows.push({...row,gain:undefined});console.log('VERIFIED',stage,route.inputs.length,deaths,row.weapon);
}
fs.writeFileSync(path.join(O,'campaign-verified.json'),JSON.stringify({controllerOnly:true,continuousCampaign:true,normalInitialLives:3,stages:rows},null,2));})().catch(e=>{console.error(e);fs.writeFileSync(path.join(O,'audit-error.txt'),e.stack);process.exitCode=1;});
