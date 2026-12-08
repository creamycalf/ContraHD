/* One world-space environment field across the entire viewport. */
window.CONTRA_WORLD_CONTINUITY_DEFAULT=true;
window.buildWideEnvironment083=(renderer,s,origin,left,width,meta)=>{
 const n=width*240;if(!renderer.environmentActive){if(renderer.emptyWideEnvironment083?.length!==n*4)renderer.emptyWideEnvironment083=new Uint8Array(n*4);return renderer.emptyWideEnvironment083;}const env=new Uint8Array(n*4);const solid=new Uint8Array(n),water=new Uint8Array(n),tops=new Uint16Array(width);tops.fill(240);
 // Terrain is constant within native16px collision cells. Query each once,
 // rather than allocating world-map keys for every displayed native pixel.
 const first=Math.floor(left/16),cols=Math.ceil((left+width)/16)-first,codes=new Uint8Array(cols*15);
 for(let y=0;y<15;y++)for(let x=0;x<cols;x++)codes[y*cols+x]=renderer.wideWorld.terrain(s.stage-1,(first+x)*16,y*16)??0;
 const codeAt=(x,y)=>codes[(y>>4)*cols+Math.floor((left+x)/16)-first];
 for(let y=0;y<240;y++)for(let x=0;x<width;x++){
  const i=y*width+x,code=codeAt(x,y);solid[i]=y<24||code===1||code===3?1:0;water[i]=!solid[i]&&code===2?1:0;
  if(y>=24&&(code===1||code===3)&&tops[x]===240)tops[x]=y;
 }
 const distance=seed=>{const d=new Uint8Array(n);for(let i=0;i<n;i++)d[i]=seed[i]?0:16;for(let y=0;y<240;y++)for(let x=0;x<width;x++){const i=y*width+x;d[i]=Math.min(d[i],x?d[i-1]+1:16,y?d[i-width]+1:16);}for(let y=239;y>=0;y--)for(let x=width-1;x>=0;x--){const i=y*width+x;d[i]=Math.min(d[i],x<width-1?d[i+1]+1:16,y<239?d[i+width]+1:16);}return d;};
 const near=distance(solid),inside=distance(Uint8Array.from(water,v=>v?0:1));
 for(let y=0;y<240;y++)for(let x=0;x<width;x++){
  const i=y*width+x,o=i*4;
  if(water[i])env[o]=Math.round(Math.max(0,Math.min(inside[i]-1,near[i]-2,7))/7*255);
  env[o+3]=Math.round(near[i]/16*255);
  // Blue is unused by far scenery in stage1. Keep the grass/platform strip
  // fixed; only canopy pixels at least18px above the local ledge may sway.
  if(s.stage===1&&meta[o+2]<3)env[o+2]=Math.round(Math.max(0,Math.min(1,(tops[x]-y-18)/10))*Math.max(0,Math.min(1,(y-2)/6))*255);
 }
 for(let y=0;y<240;y++)for(let x=0;x<width;x++){const o=(y*width+x)*4;if(!env[o])continue;let down=16;for(let k=1;k<16&&y+k<240;k++)if(!env[((y+k)*width+x)*4]){down=k;break;}env[o+1]=Math.round(Math.max(0,(12-down)/12)*env[o]);}
 window.wideEnvironmentAudit={width,nativeBoundarySpecialCase:false,terrainQueries:codes.length};return env;
};
