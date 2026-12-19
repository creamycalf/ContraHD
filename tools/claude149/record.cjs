/* Play recorded native inputs to stage 3 and save states along the climb and through the boss. */
const {open,begin,inputs}=require('./lib.cjs'),fs=require('fs');const OUT=process.argv[2];
(async()=>{const g=await open();try{await begin(g.p,0,inputs('initial-seed'));await g.p.evaluate(()=>{window.transitionFastForwardEnabled=true;verifying=true;window.skip=0});
for(let st=1;st<=3;st++){const r=await g.p.evaluate(({inputs,st})=>{const out=[];let last=-999;for(let i=0;i<inputs.length;i++){if(skip>0){skip--;continue}const h=inputs[i],b4=frame;for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);deferFramePaint=true;tick();deferFramePaint=false;skip=frame-b4-1;
 if(st===3&&level===2&&nes.cpu.mem[0x2c]===4&&i-last>=150){last=i;out.push({i,level,y:renderer.getOrigin(renderer.worldStages[2],nes.ppu).y,px:nes.cpu.mem[0x334],py:nes.cpu.mem[0x31a],state:nes.toJSON()});}}
 return {out,level,n:inputs.length,f:frame}},{inputs:inputs(st).inputs,st});console.log(st,r.n,r.level,r.f,r.out.map(o=>o.i+':'+o.y+':'+o.px+','+o.py).join(' '));if(st===3)fs.writeFileSync(OUT+'/states3.json',JSON.stringify(r.out));}
}finally{await g.close()}})().catch(e=>{console.error(e);process.exit(1)});
