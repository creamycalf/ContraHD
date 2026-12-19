/* Native jump survey for stage 3: from real grounded states, walk off ledges and jump left/up/right.
   Only x is placed (on the same ledge); enemies are cleared except none needed. Records landings and limits. */
const {open,begin}=require('./lib.cjs'),fs=require('fs');const [,,DIR,A,B]=process.argv;
(async()=>{const j=JSON.parse(fs.readFileSync(DIR+'/stage3.json')),g=await open({w:640,h:360,dpr:1});try{await begin(g.p,2,j.out[0].state);
 const r=await g.p.evaluate(sts=>{const out=[],P=m=>[m[0x334],m[0x31a]];const org=()=>renderer.getOrigin(renderer.worldStages[2],nes.ppu).y;const clr=m=>{for(let i=0x4b8;i<0x4c8;i++)m[i]=0;for(let i=0x388;i<0x398;i++)m[i]=0;m[0xb0]=0x80};
  const run=(h,n)=>{const m0=nes.cpu.mem;for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);for(let i=0;i<n;i++){clr(nes.cpu.mem);nes.frame()}};
  const settle=()=>{let p=-1,q=0;for(let i=0;i<90;i++){run([],1);const m=nes.cpu.mem,y=org()+m[0x31a];q=(y===p&&!m[0xa0])?q+1:0;p=y;if(q>=4)return true}return false};
  for(const st of sts){ContraJP.restoreState(nes,st);if(nes.cpu.mem[0x90]!==1||!settle())continue;const base=nes.toJSON(),y0=nes.cpu.mem[0x31a],x0=nes.cpu.mem[0x334],wy=org()+y0;
   for(const d of [6,7]){ContraJP.restoreState(nes,base);let px=-1,k=0,res=null;for(let i=0;i<260;i++){const b=P(nes.cpu.mem);run([d],1);const m=nes.cpu.mem;if(org()+m[0x31a]!==wy||m[0xa0]){res=['fall',b[0]];break}k=m[0x334]===px?k+1:0;px=m[0x334];if(k>12){res=['stop',px];break}}out.push({t:'walk',wy,d,x0,res})}
   for(let x=28;x<230;x+=10){ContraJP.restoreState(nes,base);nes.cpu.mem[0x334]=x;if(!settle()||org()+nes.cpu.mem[0x31a]!==wy)continue;const b2=nes.toJSON();
    for(const d of [null,6,7]){ContraJP.restoreState(nes,b2);const h=d===null?[0]:[0,d];run(h,12);run(d===null?[]:[d],14);let top=1e9;const ok=(()=>{let p=-1,q=0;for(let i=0;i<70;i++){run(d===null?[]:(i<14?[d]:[]),1);const m=nes.cpu.mem,y=org()+m[0x31a];top=Math.min(top,y);q=(y===p&&!m[0xa0])?q+1:0;p=y;if(q>=3)return true}return false})();const m=nes.cpu.mem;out.push({t:'jump',wy,x,d,top,land:ok?[m[0x334],org()+m[0x31a]]:null,st:m[0x90]})}}}
  return out},j.out.slice(+A,+B).map(o=>o.state));
 fs.writeFileSync(`${DIR}/jump-${A}.json`,JSON.stringify(r));console.log(r.length,r.filter(a=>a.t==='walk').map(a=>a.wy+':'+a.d+':'+a.res).join(' '));
}finally{await g.close()}})().catch(e=>{console.error(e);process.exit(1)});
