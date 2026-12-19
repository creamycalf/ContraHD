/* Which functions own the slow paints? node spike.cjs <dir> <stage> <index> <frames> <minMs> [overrides] (unthrottled, deterministic) */
const {open,begin,inputs}=require('./lib.cjs'),fs=require('fs');const [,,DIR,ST,IDX,N,MIN,ov='']=process.argv,st=+ST;
(async()=>{const e=JSON.parse(fs.readFileSync(`${DIR}/stage${st}.json`)).out[+IDX];const override={};for(const f of ov.split(',').filter(Boolean))override[f]=f.includes('/')?f:'pc-app/'+f;
 const g=await open({override});try{await begin(g.p,st-1,e.state);const cdp=await g.p.context().newCDPSession(g.p);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:200});await cdp.send('Profiler.start');
 const slow=await g.p.evaluate(({inp,n,off,min})=>{const r=[];for(let f=0;f<n;f++){const q=inp[off+f]||[];for(let b=0;b<8;b++)q.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);deferFramePaint=true;tick();deferFramePaint=false;const t=performance.now();paint();const d=performance.now()-t;if(d>min)r.push([f,+d.toFixed(1),t*1000,(t+d)*1000]);}return r},{inp:inputs(st).inputs.slice(0),n:+N,off:e.i,min:+MIN});
 const origin=await g.p.evaluate(()=>performance.timeOrigin);const {profile}=await cdp.send('Profiler.stop');const id=new Map(profile.nodes.map(n=>[n.id,n]));for(const n of profile.nodes)for(const c of n.children||[])id.get(c).parent=n;
 // Align clocks: find the offset that makes slow windows fall on the profile end.
 let t=profile.startTime;const times=profile.timeDeltas.map(d=>t+=d);const end=await 0;const m=await g.p.evaluate(()=>performance.now()*1000);const shift=profile.endTime-m;
 for(const [f,d,a,b]of slow.slice(0,8)){const inc={};profile.samples.forEach((s,k)=>{const w=times[k];if(w<a+shift-30000||w>b+shift+30000)return;const n=id.get(s);const seen=new Set();for(let p=n;p;p=p.parent){const q=p.callFrame.functionName+' '+p.callFrame.url.split('/').pop()+':'+(p.callFrame.lineNumber+1);if(!seen.has(q)){seen.add(q);inc[q]=(inc[q]||0)+profile.timeDeltas[k]/1000}}});
  console.log('frame',f,d+'ms',Object.entries(inc).filter(([k])=>!/ paint |^\(|evaluate/.test(k)).sort((x,y)=>y[1]-x[1]).slice(0,16).map(([k,v])=>k+' '+v.toFixed(1)).join(' ; '));}
 console.log('slow frames',slow.map(x=>x.slice(0,2)).join(' | '));
 }finally{await g.close()}})().catch(e=>{console.error(e);process.exit(1)});
