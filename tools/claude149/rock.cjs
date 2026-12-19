/* How far from a rideable enemy's centre can the player stand? Pure ROM: player dropped above each enemy at offsets. */
const {open,begin}=require('./lib.cjs'),fs=require('fs');const [,,DIR,ST]=process.argv;
(async()=>{const j=JSON.parse(fs.readFileSync(`${DIR}/stage${ST}.json`)),g=await open({w:640,h:360,dpr:1});try{await begin(g.p,ST-1,j.out[0].state);
 const r=await g.p.evaluate(sts=>{const types={},ride={};for(const st of sts){ContraJP.restoreState(nes,st);nes.frame();const m=nes.cpu.mem;if(m[0x90]!==1)continue;const base=nes.toJSON();
  for(let i=0;i<16;i++){if(!m[0x4b8+i])continue;const t=m[0x528+i];types[t]=(types[t]||0)+1;if((ride[t]?.tries||0)>160)continue;const R=ride[t]??={tries:0,ok:{}};
   for(let dx=-40;dx<=40;dx+=4){ContraJP.restoreState(nes,base);const q=nes.cpu.mem;const ex=q[0x33e+i],ey=q[0x324+i],x=ex+dx;if(x<26||x>229||ey<70||ey>200)continue;R.tries++;q[0x334]=x;q[0x31a]=ey-44;q[0xa0]=0x11;q[0xc6]=1;q[0xc8]=0;q[0xb0]=0x80;
     let hit=null;for(let f=0;f<40;f++){for(let b=0;b<8;b++)nes.buttonUp(1,b);nes.cpu.mem[0xb0]=0x80;const py=nes.cpu.mem[0x31a];nes.frame();const z=nes.cpu.mem;if(!z[0xa0]&&z[0x90]===1){hit=[z[0x334]-z[0x33e+i],z[0x31a]-z[0x324+i]];break}}
     const zz=nes.cpu.mem;let solid=false;for(let e=6;e<20;e++){const c=surface.codeAt(zz,zz[0x334],zz[0x31a]+e);if(c===1||c===3)solid=true}if(hit&&!solid&&Math.abs(hit[1])<60){const k=dx+':'+hit[1];R.ok[k]=(R.ok[k]||0)+1}}}}return {types,ride}},j.out.map(o=>o.state));
 console.log(JSON.stringify(r.types));for(const t in r.ride)console.log(t,r.ride[t].tries,JSON.stringify(r.ride[t].ok));
}finally{await g.close()}})().catch(e=>{console.error(e);process.exit(1)});
