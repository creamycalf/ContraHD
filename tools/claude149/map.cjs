/* Replay a stage route, stitch the real on-screen background, live native collision and grounded feet positions.
   node map.cjs <stateDir> <stage> [overrides] [tag] */
const {open,begin,inputs}=require('./lib.cjs'),fs=require('fs');const [,,DIR,ST,ov,TAG='']=process.argv;const st=+ST;
(async()=>{const s0=JSON.parse(fs.readFileSync(`${DIR}/stage${st}.json`)).start;const override={};for(const f of (ov||'').split(',').filter(Boolean))override[f]='pc-app/'+f;
const g=await open({w:892,h:502,dpr:1.1,override});try{await begin(g.p,st-1,s0.state);await g.p.evaluate(k=>{window.skip=k},s0.skip);
const r=await g.p.evaluate(async({inputs,st,from})=>{const V=st===3,S=4,ws=renderer.worldStages[st-1],W=V?256:ws.dimensions[0],H=V?2160:240,S2=V?3:2;const c=document.createElement('canvas');c.width=W*S2;c.height=H*S2;const x=c.getContext('2d');const code={},feet=[],tops={};let last=null,prevY=-1;

 for(let i=from;i<inputs.length;i++){if(skip>0){skip--;continue}const h=inputs[i],b4=frame;for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);deferFramePaint=true;tick();deferFramePaint=false;skip=frame-b4-1;if(level!==st-1){if(last)break;continue}if(nes.cpu.mem[0x2c]!==4)continue;
  const m=nes.cpu.mem,o=renderer.getOrigin(ws,nes.ppu),pos=V?o.y:o.x;
  if(!m[0xa0]&&m[0x31a]===prevY&&m[0x90]===1)feet.push([o.x+m[0x334],o.y+m[0x31a],i]);prevY=m[0x31a];
  if(last===null||Math.abs(pos-last)>=(V?100:110)){last=pos;paint();await new Promise(r=>setTimeout(r,0));paint();const b=renderer.canvas;x.drawImage(b,0,16/240*b.height,b.width,208/240*b.height,o.x*S2,(o.y+16)*S2,256*S2,208*S2);
   for(let y=16;y<224;y+=4)for(let q=2;q<256;q+=4){const v=surface.codeAt(m,q,y);const key=((o.x+q)>>4)+','+((o.y+y)>>4);code[key]=v}}}
 return {W,H,S2,code,feet,jpg:c.toDataURL('image/jpeg',.9)}},{inputs:inputs(st).inputs,st,from:s0.from||0});
 fs.writeFileSync(`${DIR}/map${st}${TAG}.jpg`,Buffer.from(r.jpg.split(',')[1],'base64'));delete r.jpg;fs.writeFileSync(`${DIR}/map${st}${TAG}.json`,JSON.stringify(r));console.log(st,r.feet.length,Object.keys(r.code).length);
}finally{await g.close()}})().catch(e=>{console.error(e);process.exit(1)});
