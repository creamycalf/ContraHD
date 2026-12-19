/* Replay recorded states of one stage with the shipped file set: page errors plus one screenshot per sample.
   node sweep.cjs <dir> <stage> <count> <outDir> [overrides] */
const {open,begin,inputs}=require('./lib.cjs'),fs=require('fs');const [,,DIR,ST,CNT,OUT,ov='']=process.argv,st=+ST;
(async()=>{const j=JSON.parse(fs.readFileSync(`${DIR}/stage${st}.json`)).out;const override={};for(const f of ov.split(',').filter(Boolean))override[f]=f.includes('/')?f:'pc-app/'+f;
 const g=await open({override,dpr:1}),errs=[];g.p.on('pageerror',e=>errs.push(String(e).slice(0,200)));g.p.on('console',m=>m.type()==='error'&&errs.push(m.text().slice(0,200)));
 try{const n=Math.min(+CNT,j.length);for(let k=0;k<n;k++){const e=j[Math.floor(k*(j.length-1)/Math.max(1,n-1))];await begin(g.p,st-1,e.state);
  await g.p.evaluate(({inp,off})=>{for(let f=0;f<90;f++){const q=inp[off+f]||[];for(let b=0;b<8;b++)q.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);deferFramePaint=true;tick();deferFramePaint=false;paint();}},{inp:inputs(st).inputs.slice(e.i,e.i+90),off:0});
  await g.p.screenshot({path:`${OUT}/s${st}-${k}.png`});}
 console.log(`stage ${st}: samples ${n}, errors ${errs.length} ${[...new Set(errs)].join(' | ')}`);}finally{await g.close()}})().catch(e=>{console.error(e);process.exit(1)});
