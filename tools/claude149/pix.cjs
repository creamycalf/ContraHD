/* Same recorded input, two file sets: compare the shown canvases pixel by pixel.
   node pix.cjs <dir> <stage> <index> <frames> <ovA> <ovB> [shotDir] */
const {open,begin,inputs}=require('./lib.cjs'),fs=require('fs');const [,,DIR,ST,IDX,N,A,B,OUT]=process.argv,st=+ST;
const j=JSON.parse(fs.readFileSync(`${DIR}/stage${st}.json`)),e=j.out[+IDX];
const run=async(ov,old)=>{const override={};for(const f of ov.split(',').filter(Boolean)){const [n,src]=f.split('=');override[n]=src||(n.includes('/')?n:'pc-app/'+n);}
 const g=await open({override,dpr:1});try{await begin(g.p,st-1,e.state);return await g.p.evaluate(async({inp,n,off,old})=>{const now0=performance.now();let fake=1e5;performance.now=()=>fake;Math.random=()=>.5;
  const shots=[],res=[];for(let f=0;f<n;f++){fake+=1000/60;const q=inp[off+f]||[];for(let b=0;b<8;b++)q.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);deferFramePaint=true;tick();deferFramePaint=false;paint();
   if(f%15===14){const c=document.createElement('canvas');c.width=909;c.height=420;const x=c.getContext('2d',{willReadFrequently:true});for(const v of document.querySelectorAll('canvas')){const r=v.getBoundingClientRect();if(!v.width||r.width<300||getComputedStyle(v).display==='none')continue;x.drawImage(v,0,0,909,420);}
    if(old){const i=new Image();i.src=old[shots.length];await i.decode();const d=document.createElement('canvas');d.width=909;d.height=420;const y=d.getContext('2d',{willReadFrequently:true});y.drawImage(i,0,0);const a=x.getImageData(0,0,909,420).data,b=y.getImageData(0,0,909,420).data;let max=0,cnt=0;for(let k=0;k<a.length;k++){const v=Math.abs(a[k]-b[k]);if(v>max)max=v;if(v>2)cnt++;}res.push([max,cnt]);}
    shots.push(c.toDataURL('image/png'));}}
  return {shots,res};},{inp:inputs(st).inputs.slice(0),n:+N,off:e.i,old});}finally{await g.close()}};
(async()=>{const a=await run(A),b=await run(B,a.shots);if(OUT){const k=b.res.reduce((m,v,i)=>v[1]>b.res[m][1]?i:m,0);for(const [n,s]of [['a',a],['b',b]])fs.writeFileSync(`${OUT}/pix${st}-${n}.png`,Buffer.from(s.shots[k].split(',')[1],'base64'));}
 console.log(`stage ${st}/${IDX} [max,count>2] `+JSON.stringify(b.res));})().catch(x=>{console.error(x);process.exit(1)});
