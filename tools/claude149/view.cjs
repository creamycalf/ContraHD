/* Render saved stage 3 states: stretched picture, same with native collision cells, and the native frame. */
const {open,begin}=require('./lib.cjs'),fs=require('fs');const [,,DIR,TAG,which,ov]=process.argv;
(async()=>{const all=JSON.parse(fs.readFileSync(DIR+'/states3.json')),pick=which&&which!=='all'?which.split(',').map(Number):all.map((_,i)=>i);
const override={};for(const f of (ov||'').split(',').filter(Boolean))override[f]='pc-app/'+f;
const g=await open({override});try{let first=true;for(const k of pick){const s=all[k];if(first){await begin(g.p,2,s.state);first=false}
 const r=await g.p.evaluate(async st=>{ContraJP.restoreState(nes,st);actors.reset();lastLevel=-1;camera={x:0,y:0};updateLevel();nes.wideGeneration088=(nes.wideGeneration088||0)+1;for(let b=0;b<8;b++)nes.buttonUp(1,b);tick();paint();await new Promise(r=>setTimeout(r,60));paint();
  const o=renderer.getOrigin(renderer.worldStages[2],nes.ppu),box=screen.parentElement.getBoundingClientRect(),W=1071,H=Math.round(W*box.height/box.width),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillRect(0,0,W,H);
  const els=[...document.querySelectorAll('canvas')].filter(e=>!e.hidden&&getComputedStyle(e).opacity!=='0'&&e.clientWidth).sort((a,b)=>(+getComputedStyle(a).zIndex||0)-(+getComputedStyle(b).zIndex||0));
  const list=els.map(e=>{const q=e.getBoundingClientRect();return [e.id||e.className,e.width,e.height,Math.round(q.width),Math.round(q.height),getComputedStyle(e).objectFit]});
  for(const e of els){const q=e.getBoundingClientRect();x.drawImage(e,(q.left-box.left)/box.width*W,(q.top-box.top)/box.height*H,q.width/box.width*W,q.height/box.height*H);}
  const a=c.toDataURL('image/jpeg',.9);const au=window.sceneStretchAudit||{},left=au.sidePixels/au.width*W,ww=W-2*left;
  for(let cy=0;cy<16;cy++)for(let cx=0;cx<16;cx++){const wy=Math.floor(o.y/16)*16+cy*16,t=renderer.wideWorld.terrain(2,cx*16,wy);if(!t)continue;x.fillStyle={1:'rgba(0,255,0,.35)',2:'rgba(0,90,255,.35)',3:'rgba(255,0,0,.4)'}[t];x.fillRect(left+cx*ww/16,(wy-o.y)*H/240,ww/16-1,16*H/240-1);}
  const px=nes.cpu.mem[0x334],py=nes.cpu.mem[0x31a];x.fillStyle='#ff0';x.fillRect(left+px/256*ww-2,py/240*H-2,5,5);
  const b=c.toDataURL('image/jpeg',.85);const n=document.createElement('canvas');n.width=256;n.height=240;const im=n.getContext('2d').createImageData(256,240);const u=new Uint32Array(im.data.buffer),fb=nes.ppu.buffer;for(let i=0;i<u.length;i++)u[i]=fb[i]|0xff000000;n.getContext('2d').putImageData(im,0,0);
  return {a,b,n:n.toDataURL(),list,au,o,px,py}},s.state);
 for(const t of ['a','b'])fs.writeFileSync(`${DIR}/${TAG}-${String(k).padStart(2,'0')}${t}.jpg`,Buffer.from(r[t].split(',')[1],'base64'));fs.writeFileSync(`${DIR}/${TAG}-${String(k).padStart(2,'0')}n.png`,Buffer.from(r.n.split(',')[1],'base64'));
 if(k===pick[0])console.log(JSON.stringify({list:r.list,au:r.au}));console.log(k,r.o.y,r.px,r.py);}
}finally{await g.close()}})().catch(e=>{console.error(e);process.exit(1)});
