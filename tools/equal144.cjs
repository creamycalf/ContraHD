const fs=require('fs');
function compile(v){
 const read=f=>fs.readFileSync('build-cache/mobile'+v+'/assets/www/pc-app/'+f+'.js','utf8');
 const m=read('scene-integration-v062'),a=read('campaign-atmosphere-v043');
 return {
  mask:new Function('meta','surface','c','mc',m.slice(m.indexOf('  const x=c.getContext',m.indexOf('this.sceneMask062??=')),m.indexOf('  mx.putImageData(mask'))+';return mask.data'),
  shadow:new Function(a.slice(a.indexOf('  const data=this.environmentData,codes='),a.indexOf('  this.contactStats='))+';return data')
 };
}
const old=compile(143),now=compile(144),n=256*240,buf=()=>new Uint8ClampedArray(n*4);
const c={getContext:()=>({createImageData:()=>({data:buf()})})};
let seed=1;const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
for(let t=0;t<40;t++){
 const meta=buf(),s={codes:new Uint8Array(n),edges:new Uint8Array(n)};
 for(let i=0;i<n;i++){
  meta[4*i]=t%5===1||t%5>1&&rand()<.07?0:255;
  if(t%5>1){meta[4*i+2]=rand()*4;s.codes[i]=rand()*4;s.edges[i]=rand()<.1}
 }
 for(const o of [old,now])Object.assign(o,{environmentData:buf(),sourceSurface:s,worldMeta:meta,cinematicEnabled:true,reliefActive:t%7!==6});
 for(const k of ['mask','shadow'])if(Buffer.compare(Buffer.from(old[k](meta,s,c,c)),Buffer.from(now[k](meta,s,c,c))))throw Error(k+' '+t);
}
console.log('40 pairs identical');


