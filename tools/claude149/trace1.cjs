const {open,begin}=require('./lib.cjs'),fs=require('fs');const [,,DIR]=process.argv;
(async()=>{const j=JSON.parse(fs.readFileSync(DIR+'/stage3.json')),g=await open({w:892,h:412,dpr:1});try{await begin(g.p,2,j.out[0].state);
 const r=await g.p.evaluate(async sts=>{const org=()=>renderer.getOrigin(renderer.worldStages[2],nes.ppu).y;const res=[];for(const [n,st] of sts.entries()){ContraJP.restoreState(nes,st);const m=nes.cpu.mem;if(Math.abs(org()+m[0x31a]-820)>40&&Math.abs(org()+m[0x31a]-900)>4)continue;
  const en=[];for(let i=0;i<16;i++)if(m[0x4b8+i])en.push([m[0x528+i],m[0x33e+i],m[0x324+i]+org()]);res.push({n,wy:org()+m[0x31a],x:m[0x334],en});
  for(let i=0;i<30;i++){for(let b=0;b<8;b++)nes.buttonUp(1,b);nes.frame()}
  nes.cpu.mem[0x334]=68;const rows=[];for(let i=0;i<110;i++){const h=i<14?[]:i<26?[0,6]:[6];for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);nes.cpu.mem[0xb0]=0x80;nes.frame();const q=nes.cpu.mem;if(i>24&&i%4===0)rows.push([i,q[0x334],org()+q[0x31a],q[0xa0],q[0x90],org()].join())}res.push(rows)}return res},j.out.map(o=>o.state));
 for(const x of r)console.log(JSON.stringify(x));
}finally{await g.close()}})().catch(e=>{console.error(e);process.exit(1)});
