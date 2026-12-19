/* Deterministic cost: replay N frames from a saved state as fast as possible; self+inclusive profile, and a state/pixel hash.
   node bench.cjs <dir> <stage> <index> <frames> [overrides] [top]   env MODE=tick|both */
const {open,begin,inputs}=require('./lib.cjs'),fs=require('fs');const [,,DIR,ST,IDX,N='400',ov='',TOP='40']=process.argv;const st=+ST;
(async()=>{const j=JSON.parse(fs.readFileSync(`${DIR}/stage${st}.json`)),e=j.out[+IDX];const override={};for(const f of ov.split(',').filter(Boolean))override[f]=f.includes('/')?f:'pc-app/'+f;
const g=await open({override});try{await begin(g.p,st-1,e.state);if(process.env.DISPLAY_MODE)await g.p.evaluate(m=>{document.body.dataset.display=m;if(window.setWidescreenAspect)setWidescreenAspect('auto',false);paint()},process.env.DISPLAY_MODE);const cdp=await g.p.context().newCDPSession(g.p);
 const run=(n,both,off)=>g.p.evaluate(({inp,n,both,off})=>{let T=0,P=0,h=2166136261;const mix=a=>{for(let i=0;i<a.length;i++)h=Math.imul(h^a[i],16777619)>>>0};let aud=0;const os=audio.sample;audio.sample=(l,r)=>{aud=Math.imul(aud^((l+r)*1e6|0),16777619)>>>0};
   for(let f=0;f<n;f++){const q=inp[off+f]||[];for(let b=0;b<8;b++)q.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);deferFramePaint=true;let t=performance.now();tick();T+=performance.now()-t;deferFramePaint=false;if(both){t=performance.now();paint();P+=performance.now()-t}if(f%20===19){mix(nes.cpu.mem.slice(0,2048));mix(nes.ppu.spriteMem);mix(nes.ppu.bgTileContext);mix(nes.ppu.bgAttrContext);mix(nes.ppu.bgUVContext);mix(nes.ppu.bgTileIds);mix(nes.ppu.bgFineUV);mix(nes.ppu.buffer)}}
   audio.sample=os;return {tick:+(T/n).toFixed(2),paint:+(P/n).toFixed(2),hash:h,aud,frame,level:level+1}},{inp:inputs(st).inputs.slice(0),n,both,off:e.i+off});
 const both=process.env.MODE!=='tick';await run(60,both,0);
 if(TOP!=='0'){await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:200});await cdp.send('Profiler.start')}
 const r=await run(+N,both,60);
 if(TOP!=='0'){const {profile}=await cdp.send('Profiler.stop');const id=new Map(profile.nodes.map(n=>[n.id,n]));for(const n of profile.nodes){n.t=0;for(const c of n.children||[])id.get(c).parent=n}let T=0;profile.samples.forEach((s,k)=>{id.get(s).t+=profile.timeDeltas[k];T+=profile.timeDeltas[k]});
  const self={},inc={};const key=n=>n.callFrame.functionName+' '+n.callFrame.url.split('/').pop()+':'+(n.callFrame.lineNumber+1);for(const n of profile.nodes){if(!n.t)continue;self[key(n)]=(self[key(n)]||0)+n.t;const seen=new Set();for(let p=n;p;p=p.parent){const k=key(p);if(!seen.has(k)){seen.add(k);inc[k]=(inc[k]||0)+n.t}}}
  const f=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,+TOP).map(([k,v])=>(v/T*100).toFixed(1)+'% '+k);const a=f(self),b=f(inc);for(let i=0;i<a.length;i++)console.log((a[i]||'').padEnd(62),'|',b[i]||'')}
 console.log(JSON.stringify(r),process.env.DISPLAY_MODE?await g.p.evaluate(()=>JSON.stringify({spawn:nes.worldSpawn094?.stats,actors:nes.worldActors094?.stats,shots:nes.liveProjectiles092?.stats,enemies:nes.liveEnemies093?.stats})):'');
}finally{await g.close()}})().catch(e=>{console.error(e);process.exit(1)});
