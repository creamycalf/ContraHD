/* Real-time phone-emulation profile from a saved state. node perf.cjs <state.json> <index> <sec> [overrides] [profile]
   Reports rAF gaps, paint/tick time, speed ratio. CPU=2 default. */
const {open,begin,inputs}=require('./lib.cjs'),fs=require('fs');const [,,F,IDX,SEC='12',ov='',PROF]=process.argv;
(async()=>{const j=JSON.parse(fs.readFileSync(F)),a=j.out||j,e=a[IDX<0?a.length+ +IDX:+IDX],st=+(process.env.STAGE||3);const override={};for(const f of ov.split(',').filter(Boolean))override[f]=f.includes('/')?f:'pc-app/'+f;
const g=await open({override});try{await begin(g.p,st-1,e.state);const cdp=await g.p.context().newCDPSession(g.p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:+(process.env.CPU||2)});
 await g.p.evaluate(({inp,i})=>{paint();window.R={gap:[],paint:[],tick:[],f0:0};const op=paint,ot=tick;let pl=0;
  let n=i;tick=function(){const h=inp[n++]||[];for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);nes.cpu.mem[0x32]=90;const t=performance.now();ot();R.tick.push(performance.now()-t)};
  paint=function(){const t=performance.now();op();R.paint.push(performance.now()-t)};const r=t=>{if(pl)R.gap.push(t-pl);pl=t;requestAnimationFrame(r)};requestAnimationFrame(r);verifying=false;paused=false;R.f0=frame;R.t0=performance.now();},{inp:inputs(st).inputs,i:e.i});
 await g.p.waitForTimeout(2500);await g.p.evaluate(()=>{R.gap.length=R.paint.length=R.tick.length=0;R.f0=frame;R.t0=performance.now()});
 if(PROF){await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:500});await cdp.send('Profiler.start')}
 await g.p.waitForTimeout(+SEC*1000);
 if(PROF){const {profile}=await cdp.send('Profiler.stop');const by={},dt=profile.timeDeltas,id=new Map(profile.nodes.map(n=>[n.id,n]));let T=0;profile.samples.forEach((s,k)=>{const n=id.get(s).callFrame,key=n.functionName+' '+n.url.split('/').pop()+':'+(n.lineNumber+1);by[key]=(by[key]||0)+dt[k];T+=dt[k]});console.log(Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,22).map(([k,v])=>(v/T*100).toFixed(1)+'% '+k).join('\n'))}
 console.log(JSON.stringify(await g.p.evaluate(()=>{const q=a=>{const s=[...a].sort((x,y)=>x-y),f=p=>+(s[Math.floor((s.length-1)*p)]||0).toFixed(1);return {n:a.length,med:f(.5),p95:f(.95),max:f(1),avg:+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1)}};return {level:level+1,speed:+((frame-R.f0)/((performance.now()-R.t0)/1000)/60).toFixed(2),y:renderer.wholeStats?.origin,gap:q(R.gap),over50:R.gap.filter(x=>x>50).length,paint:q(R.paint),tick:q(R.tick),canvas:[renderer.canvas.width,renderer.canvas.height],mh:window.mobileHeight130,mode:document.body.dataset.display,paused}})));
}finally{await g.close()}})().catch(e=>{console.error(e);process.exit(1)});
