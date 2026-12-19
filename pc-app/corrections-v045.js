/* Presentation only. Native RAM, CHR, OAM, collision and timing stay read-only. */
class CorrectedCampaignRenderer extends DetailedCampaignRenderer {
 async init(){
  await super.init();if(!this.gl)return;if(!this.detailReady)this.detailEnabled=false;
  try{
   this.guardianMaterial=await this.load('../art/v045-corrections/stage-3-material-original.png');
   const s=this.worldStages[2],old=s.originalImage,c=document.createElement('canvas');c.width=old.width;c.height=old.height;
   const x=c.getContext('2d');x.drawImage(old,0,0);
   // Only the guardian's existing atlas region changes; the other two
   // columns and the rest of the level retain the previous original art.
   const w=old.width/3,h=old.height*320/896;
   x.drawImage(this.guardianMaterial,0,0,this.guardianMaterial.width/3,this.guardianMaterial.height*320/896,0,0,w,h);
   s.originalImage=c;this.guardianMaterialReady=true;
  }catch(e){this.guardianMaterialError=String(e);}
  this.buildWaterField();
  const fort=this.unifiedStageOne?.originalImage;if(fort){
   const c=document.createElement('canvas');c.width=c.height=960;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(fort,0,0,960,960);const a=x.getImageData(0,0,960,960).data,mask=new Uint8Array(256*240),outside=new Uint8Array(mask.length),q=[];
   for(let y=24;y<201;y++)for(let xx=128;xx<256;xx++){
    const o=((720+y)*960+640+xx)*4,r=a[o],g=a[o+1],b=a[o+2];mask[y*256+xx]=Math.max(r,g,b)>28&&(r>=g*.93&&b>=g*.68||b>r*1.12&&b>g*.90||r>g*1.4&&r>b*1.1)?1:0;
   }
   const add=i=>{if(!mask[i]&&!outside[i]){outside[i]=1;q.push(i);}};for(let i=0;i<256;i++){add(i);add(239*256+i);}for(let y=0;y<240;y++){add(y*256);add(y*256+255);}
   for(let j=0;j<q.length;j++){const i=q[j],xx=i%256;if(xx)add(i-1);if(xx<255)add(i+1);if(i>=256)add(i-256);if(i<256*239)add(i+256);}
   this.fortSilhouette=Uint8Array.from(outside,v=>v?0:1);
  }
  this.coreFrames=(await fetch('../art/v035-audit/frames.json').then(r=>r.json())).frames.filter(r=>[0,1,5,6].includes(r.cell));this.coreAliasCache=new Map();this.coreAliases=0;
  this.jawFrames=new Map();const atlas=this.stageAtlases[7];
  this.jawRecipes=[...atlas.recipes.values()].flat().filter(r=>r.config===7&&[89,90,91,92,93].includes(r.id));
  for(const id of [89,90,91,92,93]){
   const key='c07-'+id.toString(16).padStart(2,'0'),slot=atlas.keys.get(key);if(slot===undefined)continue;
   const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(atlas.art,slot%16*128,Math.floor(slot/16)*128,128,128,0,0,128,128);
   const im=x.getImageData(0,0,128,128),a=im.data,out=new Uint8Array(16384),q=[];
   const add=i=>{if(!out[i]&&Math.max(a[i*4],a[i*4+1],a[i*4+2])<29){out[i]=1;q.push(i);}};
   for(let i=0;i<128;i++){add(i);add(16256+i);add(i*128);add(i*128+127);}
   for(let j=0;j<q.length;j++){const i=q[j],xx=i%128;if(xx)add(i-1);if(xx<127)add(i+1);if(i>=128)add(i-128);if(i<16256)add(i+128);}
   for(let i=0;i<out.length;i++)if(out[i])a[i*4+3]=0;
   const seen=new Uint8Array(16384),components=[];let largest=0;
   for(let i=0;i<16384;i++)if(!seen[i]&&a[i*4+3]&&Math.max(a[i*4],a[i*4+1],a[i*4+2])>35){
    const q=[i];seen[i]=1;for(let j=0;j<q.length;j++){const n=q[j],xx=n%128;for(const k of [xx?n-1:-1,xx<127?n+1:-1,n-128,n+128])if(k>=0&&k<16384&&!seen[k]&&a[k*4+3]&&Math.max(a[k*4],a[k*4+1],a[k*4+2])>35){seen[k]=1;q.push(k);}}
    largest=Math.max(largest,q.length);components.push(q);
   }
   for(const q of components)if(q.length<largest*.02)for(const i of q)a[i*4+3]=0;
   const recipe=this.jawRecipes.find(r=>r.id===id),distance=new Uint8Array(1024);
   for(let yy=0;yy<32;yy++)for(let xx=0;xx<32;xx++){const k=(yy>>3)*4+(xx>>3);distance[yy*32+xx]=recipe?.patterns[k][(yy&7)*8+(xx&7)]?0:8;}
   for(let yy=0;yy<32;yy++)for(let xx=0;xx<32;xx++){const i=yy*32+xx;distance[i]=Math.min(distance[i],xx?distance[i-1]+1:8,yy?distance[i-32]+1:8);}
   for(let yy=31;yy>=0;yy--)for(let xx=31;xx>=0;xx--){const i=yy*32+xx;distance[i]=Math.min(distance[i],xx<31?distance[i+1]+1:8,yy<31?distance[i+32]+1:8);}
   for(let yy=0;yy<128;yy++)for(let xx=0;xx<128;xx++){
    const o=(yy*128+xx)*4,d=distance[(yy>>2)*32+(xx>>2)],t=Math.max(0,Math.min(1,(3-d)/1.5));a[o+3]*=t*t*(3-2*t);
    if(a[o]>a[o+1]*1.35&&a[o]>a[o+2]*1.1){const grain=(Math.sin(xx*2.31+yy*4.7)*Math.sin(xx*5.71-yy*.73))*.035+.78;a[o]*=grain;a[o+1]*=grain*.93;a[o+2]*=grain*.97;}
   }
   x.putImageData(im,0,0);this.jawFrames.set(id,c);
  }
 }
 metadata(ppu,stage){
  if([1,3].includes(stage)&&this.coreFrames&&this.baseStateKeys){
   const base=ppu.f_bgPatternTable?256:0,frameHashes=actors.tileHashes(ppu);
   for(let y=24;y<216;y+=8)for(let x=0;x<248;x+=8){
    const cells=[0,1,2,3].map(k=>{const j=(y+(k>>1)*8)*320+x+(k&1)*8+32;return {id:ppu.bgTileContext[j],pal:ppu.bgAttrContext[j]};});if(cells.some(c=>c.pal!==cells[0].pal))continue;
    const hashes=cells.map(c=>frameHashes[base+c.id]),keys=hashes.map(h=>h+'/'+cells[0].pal);if(keys.every(k=>this.baseStateKeys.has(k)))continue;
    const key=hashes.join('/');let matched=this.coreAliasCache.get(key);
    if(matched===undefined){
     matched=null;
     for(const f of this.coreFrames){
      // A bijective palette-index permutation preserves every source pixel
      // and every state shape; it is the same native core flash, not a guess
      // based on tile number, a circular effect, or a neighboring mechanism.
      const map=new Map([[0,0]]),reverse=new Map([[0,0]]);let valid=true;
      for(let k=0;k<4&&valid;k++){const p=ppu.ptTile[base+cells[k].id].pix;for(let i=0;i<64;i++){
       const a=f.patterns[k][i],b=p[i];if(map.has(a)&&map.get(a)!==b||reverse.has(b)&&reverse.get(b)!==a){valid=false;break;}map.set(a,b);reverse.set(b,a);
      }}if(valid){matched=f;break;}
     }this.coreAliasCache.set(key,matched);
    }
    if(!matched)continue;
    for(let k=0;k<4;k++)for(const si of [1,3]){const atlas=this.stageAtlases[si],slot=atlas.tiles.get(matched.keys[k]);if(slot!==undefined&&!atlas.tiles.has(keys[k])){atlas.tiles.set(keys[k],slot);this.baseStateKeys.add(keys[k]);this.coreAliases++;}}
   }
  }
  return super.metadata(ppu,stage);
 }
 draw(...args){
  const nes=args[1].nes,input=args[3];
  if(this.visualClock?.nes!==nes||input<this.visualClock.input)this.visualClock={nes,input,value:input};
  else{if(!nes.cpu.mem[0x25])this.visualClock.value+=input-this.visualClock.input;this.visualClock.input=input;}
  args[3]=this.presentationTime=this.visualClock.value;
  this.jawOverlay106=null;
  const rendered=super.draw(...args),stage=args[2],surface=args[6];
  if(!this.reliefActive||stage!==7)return rendered;
  this.compositeCanvas??=document.createElement('canvas');const c=this.compositeCanvas;c.width=1024;c.height=960;const x=c.getContext('2d');const separateJaw=window.wideBackgroundOnly088||document.body.dataset.display==='stretch';if(!separateJaw)x.drawImage(rendered,0,0);
  if(stage===7)for(const cell of this.jawCells||[]){
   const art=this.jawFrames?.get(cell.id);if(!art)continue;x.save();x.beginPath();
   for(let yy=Math.max(0,cell.y);yy<Math.min(240,cell.y+32);yy++){let start=-1;for(let xx=Math.max(0,cell.x);xx<=Math.min(256,cell.x+32);xx++){
    const on=xx<Math.min(256,cell.x+32)&&this.worldMeta[(yy*256+xx)*4]===255;
    if(on&&start<0)start=xx;if(!on&&start>=0){x.rect(start*4,yy*4,(xx-start)*4,4);start=-1;}
   }}x.clip();x.drawImage(art,cell.x*4,cell.y*4,128,128);x.restore();
  }
  if(separateJaw){this.jawOverlay106=c;return rendered;}
  return c;
 }
 decorateWholeFragment(source){
  source=super.decorateWholeFragment(source);
  source=source.replace('vec2 at=clamp(p,lo+.15,hi-.15)/referenceSize;',`if(sceneStage==5.){
    float shiftCode=floor(texture2D(stateMap,(floor(uv*vec2(256.,240.))+.5)/vec2(256.,240.)).g*255.+.5);
    if(shiftCode>=128.)p.y+=(shiftCode-128.)/4.;
   }
   vec2 at=clamp(p,lo+.15,hi-.15)/referenceSize;`);
  source=source.replace('float wet=m.r*blue;', 'float wet=m.r*(sceneStage==3.?1.:blue);');
  source=source.replace('clamp(layerTint3,vec3(.6),vec3(1.6)),.35)*min(globalFade,fade),detail.a);','clamp(pal<1.?layerTint0:pal<2.?layerTint1:pal<3.?layerTint2:layerTint3,vec3(.6),vec3(1.6)),.35)*min(globalFade,fade),detail.a);');
  // The source silhouette, not the 8/32-pixel state cell boundary, supplies
  // the outer contour. Changed eraser tiles still select the clean plate.
  source=source.replace('if(detailOn>.5&&sceneStage==8.){','if(detailOn>.5&&(sceneStage==8.||sceneStage==3.)){');
  source=source.replace('coverage*=smoothstep(0.,3.,edge);','/* Outer silhouette is already feathered in source space. */');
  return source;
 }
 buildWaterField(){
  const s=this.worldStages[2],c=document.createElement('canvas');c.width=s.reference_dimensions[0];c.height=s.reference_dimensions[1];
  const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(s.image,0,0,c.width,c.height);const a=cx.getImageData(0,0,c.width,c.height).data;
  const h=s.screen_count*240,n=256*h,blue=new Uint8Array(n),light=new Uint8Array(n),field=new Uint8Array(n),foam=new Uint8Array(n);
  for(let y=0;y<h;y++)for(let x=0;x<256;x++){
   const sy=Math.floor(y/240)*256+y%240,col=Math.min(2,Math.floor(sy/768)),ax=col*256+x,ay=sy-col*768+64;
   const i=y*256+x,o=(Math.max(0,Math.min(c.height-1,ay))*c.width+ax)*4,r=a[o],g=a[o+1],b=a[o+2];
   blue[i]=b>r*1.12+9&&b>g*.96+2&&b>42?1:0;
   light[i]=b>=r*.92&&b>=g*.95&&b>112?1:0;
  }
  // Expand bright foam only from actual blue water, across the complete
  // world. No camera-entry classification and no viewport-edge foam band.
  for(let y=0;y<h;y++)for(let x=0;x<256;x++){
   const i=y*256+x;let on=blue[i];
   if(!on&&light[i])for(let dy=-3;dy<=3&&!on;dy++)for(let dx=-3;dx<=3;dx++)if(x+dx>=0&&x+dx<256&&y+dy>=0&&y+dy<h&&blue[(y+dy)*256+x+dx]){on=1;break;}
   field[i]=on?255:0;
  }
  const distance=new Uint8Array(n);for(let i=0;i<n;i++)distance[i]=field[i]?5:0;
  for(let y=0;y<h;y++)for(let x=0;x<256;x++){const i=y*256+x;distance[i]=Math.min(distance[i],x?distance[i-1]+1:5,y?distance[i-256]+1:5);}
  for(let y=h-1;y>=0;y--)for(let x=255;x>=0;x--){const i=y*256+x;distance[i]=Math.min(distance[i],x<255?distance[i+1]+1:5,y<h-1?distance[i+256]+1:5);field[i]=Math.round(Math.min(1,distance[i]/2)*255);}
  for(let y=0;y<h;y++)for(let x=0;x<256;x++){const i=y*256+x;if(!field[i])continue;let down=16;for(let k=1;k<16&&y+k<h;k++)if(!field[i+k*256]){down=k;break;}foam[i]=Math.round(Math.max(0,(12-down)/12)*field[i]);}
  this.waterField={height:h,field,foam};
 }
 packDetail(image){
  const cached=this.detailPackCache.get(image);if(cached)return cached;
  const c=super.packDetail(image);if(!c||image!==this.worldStages?.[2]?.originalImage)return c;
  const w=image.width,h=image.height,x=c.getContext('2d',{willReadFrequently:true}),im=x.getImageData(0,0,w,h),a=im.data;
  // Bronze/steel guardian silhouette only. Its blue-black cave is supplied
  // by the same clean plate outside the contour, so there is no square card.
  const mask=new Uint8Array(w*h),outside=new Uint8Array(w*h),q=new Int32Array(w*h);let tail=0;
  for(let y=0;y<h*320/896;y++)for(let xx=0;xx<w/3;xx++){const i=y*w+xx,o=i*4;mask[i]=a[o]>a[o+2]*.91+3&&a[o+1]>a[o+2]*.88&&a[o]+a[o+1]+a[o+2]>60?1:0;}
  const add=i=>{if(!mask[i]&&!outside[i]){outside[i]=1;q[tail++]=i;}};
  for(let i=0;i<w;i++){add(i);add((h-1)*w+i);}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1);}
  for(let k=0;k<tail;k++){const i=q[k],xx=i%w;if(xx)add(i-1);if(xx<w-1)add(i+1);if(i>=w)add(i-w);if(i<w*(h-1))add(i+w);}
  for(let i=0;i<w*h;i++)a[i*4+3]=outside[i]?128:255;
  x.putImageData(im,0,0);return c;
 }
 buildWholeState(ppu,s,boss,origin){
  super.buildWholeState(ppu,s,boss,origin);if(!this.reliefActive||!this.detailEnabled)return;
  const m=this.worldMeta,base=ppu.f_bgPatternTable?256:0,hidden=ppu.hdEntitySet?.()||new Set(),hud=ppu.hdSpriteIndices?.()||new Set();
  const hashes=Array.from({length:256},(_,i)=>this.hash(ppu.ptTile[base+i].pix));let coherent=0,cavity=0,water=0;
  this.jawCells=[];
  if(s.stage===8&&!boss){
   const records=this.jawRecipes||[],phaseX=origin.x%32;
   for(let y=16;y<224;y+=32)for(let x=-phaseX;x<256;x+=32){
    for(const record of records){let samples=0,match=true;
     for(let k=0;k<16;k++){const xx=x+k%4*8,yy=y+Math.floor(k/4)*8;if(xx<0||xx>=256||yy>=240)continue;const j=yy*320+xx+32,id=ppu.bgTileContext[j],pal=(record.palette>>(((k>>2)>=2?2:0)+((k&3)>=2?1:0))*2&3)*4;
      samples++;if(id!==record.tiles[k]||ppu.bgAttrContext[j]!==pal||hashes[id]!==record.hashes[k]){match=false;break;}}
     if(match&&samples>=8){this.jawCells.push({x,y,id:record.id});break;}
    }
   }
  }
  const dead=new Uint8Array(256*240),alive=new Uint8Array(256*240),expected=new Uint8Array(256*240);
  for(let y=24;y<240;y++)for(let x=0;x<256;x++){
   const i=y*256+x,o=i*4,j=y*320+x+32,owner=ppu.pixrendered[i]&255;
   if(owner<65&&!hidden.has(ppu.entityOwners?.[owner])&&!hud.has(owner))continue;
   const src=this.sourceAt(s,origin.x+x,origin.y+y,boss);if(!src)continue;
   const r=this.sourceRecords[src.map.recs[src.index]],policy=this.liveLayerConfigs.get(r?.config);if(!r)continue;
   const id=ppu.bgTileContext[j],pal=ppu.bgAttrContext[j],k=(((src.yy-(src.map.height===240?16:0))%32)>>3)*4+((src.xx%32)>>3);
   const same=id===src.map.ids[src.index]&&pal===src.map.pals[src.index]&&hashes[id]===r.hashes[k];
   // The original drawing contains deliberate empty tiles within intact
   // large bodies. Treat unchanged ones as part of the same body, even at a
   // 32-pixel record edge. Truly changed blank erasers remain clean.
   const fx=Math.floor(origin.x+x)-3072;
   const body=(s.stage===1&&r.config===13&&fx>=0&&fx<256&&this.fortSilhouette?.[y*256+fx])||(s.stage===3&&r.config===14)||(s.stage===8&&(policy?.continuousIds.has(r.id)||r.id===105));
   if(body&&same&&m[o+2]!==3&&m[o+2]!==6){m[o]=255;m[o+2]=5;coherent++;}
   if(s.stage===1&&this.depthStats.enabled&&r.config===13&&policy?.continuousIds.has(r.id)){
    expected[i]=1;const blank=ppu.ptTile[base+id].pix.every(v=>!v||policy.backgroundValues[pal]?.includes(v));
    if(!same&&blank){dead[i]=1;m[o]=255;m[o+2]=0;cavity++;}
    else if(m[o+2]===5)alive[i]=1;
   }
  }
  if(cavity){
   const distance=seed=>{const d=new Uint8Array(seed.length);for(let i=0;i<d.length;i++)d[i]=seed[i]?0:16;for(let y=0;y<240;y++)for(let x=0;x<256;x++){const i=y*256+x;d[i]=Math.min(d[i],x?d[i-1]+1:16,y?d[i-256]+1:16);}for(let y=239;y>=0;y--)for(let x=255;x>=0;x--){const i=y*256+x;d[i]=Math.min(d[i],x<255?d[i+1]+1:16,y<239?d[i+256]+1:16);}return d;};
   const dd=distance(dead),da=distance(alive);for(let i=0;i<dead.length;i++)if(expected[i])m[i*4+1]=dead[i]?128-Math.min(16,da[i])*4:alive[i]?128+Math.min(16,dd[i])*4:0;
   this.gl.uniform1f(this.gl.getUniformLocation(this.wholeProgram,'unifiedBossDamage'),1);
  }
  for(const cell of this.jawCells)for(let yy=Math.max(24,cell.y);yy<Math.min(240,cell.y+32);yy++)for(let xx=Math.max(0,cell.x);xx<Math.min(256,cell.x+32);xx++){
   const i=yy*256+xx,o=i*4,owner=ppu.pixrendered[i]&255;if(owner<65&&!hidden.has(ppu.entityOwners?.[owner])&&!hud.has(owner))continue;
   m[o]=255;m[o+2]=0;
  }
  if(s.stage===5&&this.paintAnalysis?.[5]){
   const a=this.paintAnalysis[5],codes=this.sourceSurface?.codes;let corrected=0,maxShift=0;this.snowOffsets??=new Map();
   for(let edge=32;edge<224;edge++){
    const cy=edge-4,edgeAt=x=>[1,3].includes(codes?.[cy*256+x])&&![1,3].includes(codes?.[(cy-1)*256+x]);
    for(let left=0;left<256;left++){
     if(!edgeAt(left))continue;let right=left+1;while(right<256&&edgeAt(right))right++;
     if(right-left<48){left=right-1;continue;}
     const known=[],candidates=[];
     for(let x=left;x<right;x++){
      const wx=Math.floor(origin.x)+x,key=wx+'/'+edge;if(this.snowOffsets.has(key))known.push(this.snowOffsets.get(key));
      const row=Math.min(a.pack.rows-1,Math.floor(wx/a.pack.core)),ax=Math.floor(wx-row*a.pack.core+a.pack.overlap);
      for(let y=edge-4;y<Math.min(224,edge+11);y++){const o=((row*240+y)*a.width+ax)*4;if(a.pixels[o]>165&&a.pixels[o+1]>185&&a.pixels[o+2]>195){candidates.push(Math.max(0,Math.min(8,y-edge)));break;}}
     }
     const values=(known.length?known:candidates).sort((a,b)=>a-b),shift=candidates.length>=(right-left)*.65&&values.length?values[Math.floor(values.length/2)]:0;
     for(let x=left;x<right;x++){
      this.snowOffsets.set((Math.floor(origin.x)+x)+'/'+edge,shift);
      for(let y=edge;y<224;y++){
       const o=(y*256+x)*4;if(m[o]!==255||m[o+2]>=3)continue;
       const t=Math.max(0,Math.min(1,(y-edge-8)/28)),offset=shift*(1-t*t*(3-2*t));
       m[o+1]=offset>.125?128+Math.round(offset*4):0;if(offset>.125)corrected++;
      }
     }maxShift=Math.max(maxShift,shift);left=right-1;
    }
   }this.groundStats={staticSnowRegistration:true,rigidPlatformSegments:true,shiftedPixels:corrected,maxSourceShift:maxShift,actorOffset:0,nativeCollisionEdge:true};
  }
  if(s.stage===3&&!boss&&this.waterField&&this.environmentActive){
   const {field,foam,height}=this.waterField,d=this.environmentData,codes=this.sourceSurface?.codes;
   for(let y=0;y<240;y++)for(let x=0;x<256;x++){
    const i=y*256+x,o=i*4,wy=Math.floor(origin.y+y),wi=wy*256+x;
    d[o]=d[o+1]=0;
    if(wy<0||wy>=height||m[o]!==255||m[o+2]>=3||codes?.[i]===1||codes?.[i]===3)continue;
    d[o]=field[wi];d[o+1]=foam[wi];if(d[o])water++;
   }
  }
  this.correctionStats={coherentPixels:coherent,cavityPixels:cavity,waterPixels:water,jawFrames:this.jawCells.map(c=>c.id),coreAliases:this.coreAliases,fullWorldWater:!!this.waterField,environmentUVDisplacement:0,staticSnowMaxShift:s.stage===5?this.groundStats?.maxSourceShift||0:0};
 }
}

/* The original transition routine owns entry/exit and duration. */
class CompleteCampaignPresentation extends AuditedCampaignPresentation {
 drawCinematic(ctx,nes,buffer){
  const m=nes.cpu.mem,b=nes.mmap.toJSON().jpChrBanks;
  if(!this.ready||m[0x18]!==5||m[0x2c]>3||![49,50].includes(b[0]))return super.drawCinematic(ctx,nes,buffer);
  const stage=m[0x30]+1,s=renderer.worldStages[stage-1];if(!s)return super.drawCinematic(ctx,nes,buffer);
  // Retain native fade/black intervals. No invented transition time.
  let visible=0;for(let y=24;y<224;y+=8)for(let x=8;x<248;x+=8)if(buffer[y*256+x])visible++;
  if(visible<6)return false;
  const titles=['丛林突袭','第一基地','瀑布攀登','第二基地','雪原突破','能源工厂','机械机库','异形巢穴'];
  ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,1024,960);
  const peak=Math.max(...nes.ppu.imgPalette.map(c=>Math.max(c&255,c>>8&255,c>>16&255)));ctx.globalAlpha=Math.min(1,peak/255);
  const g=ctx.createLinearGradient(0,0,1024,960);g.addColorStop(0,'#16353c');g.addColorStop(1,'#070a13');ctx.fillStyle=g;ctx.fillRect(32,44,960,872);
  ctx.save();ctx.beginPath();ctx.roundRect(64,240,896,470,16);ctx.clip();ctx.globalAlpha*=.78;
  const image=s.image,rw=s.reference_dimensions[0],rh=s.reference_dimensions[1];
  const sx=s.kind==='vertical'?512/rw*image.width:s.kind==='rooms'?0:64/rw*image.width,sy=s.kind==='vertical'?576/rh*image.height:0;
  ctx.drawImage(image,sx,sy,256/rw*image.width,224/rh*image.height,64,240,896,470);ctx.restore();
  ctx.fillStyle='#98cbd0';ctx.font='24px "Microsoft YaHei",sans-serif';ctx.fillText('OPERATION RED FALCON  /  MISSION '+String(stage).padStart(2,'0'),66,108);
  ctx.fillStyle='#f3f1dd';ctx.font='bold 57px "Microsoft YaHei",sans-serif';ctx.fillText(titles[stage-1],64,189);
  ctx.strokeStyle='#94c6c5';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(85,780);ctx.lineTo(938,780);ctx.stroke();
  for(let i=0;i<8;i++){const x=85+i*122;ctx.fillStyle=i===stage-1?'#ffe0a1':i<stage-1?'#8eb8a9':'#3f525d';ctx.beginPath();ctx.arc(x,780,i===stage-1?12:6,0,Math.PI*2);ctx.fill();ctx.font='19px sans-serif';ctx.fillText(String(i+1),x-6,818);}
  ctx.fillStyle='#d8e3df';ctx.font='24px "Microsoft YaHei",sans-serif';ctx.fillText('剩余生命  '+(m[0x32]+1),66,878);ctx.fillText('得分  '+((m[0x7e3]*256+m[0x7e2])*100),350,878);ctx.textAlign='right';ctx.fillText('第 '+stage+' / 8 关',956,878);ctx.restore();
  this.last={cinematic:true,missionMap:true,stage,nativeRoutine:m[0x2c],nativeDuration:true};return true;
 }
}

class StateVisibleCampaignActors extends ShapeAwareCombatActors {
 paletteArt(s,ppu){
  const art=super.paletteArt(s,ppu);
  if(ppu.nes.cpu.mem[0x30]!==2||![121,122,123].includes(s.code)||s.config!==2)return art;
  this.bronzeJoints??=new Map();const key=s.index+'/'+art.sx+'/'+art.sy+'/'+[...ppu.sprPalette].join(',');let c=this.bronzeJoints.get(key);if(c)return {image:c,sx:0,sy:0,sw:c.width,sh:c.height};
  c=document.createElement('canvas');c.width=art.sw;c.height=art.sh;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(art.image,art.sx,art.sy,art.sw,art.sh,0,0,c.width,c.height);const im=x.getImageData(0,0,c.width,c.height),a=im.data;
  for(let i=0;i<a.length;i+=4){const lum=a[i]*.213+a[i+1]*.715+a[i+2]*.072;a[i]=Math.min(255,lum*1.16+6);a[i+1]=Math.min(255,lum*.95+4);a[i+2]=lum*.59;}
  x.putImageData(im,0,0);this.bronzeJoints.set(key,c);return {image:c,sx:0,sy:0,sw:c.width,sh:c.height};
 }
 barrierSource143(ctx,nes){
  const campaign=window.campaign059;
  if(campaign?.drawTinted143)return campaign.drawTinted143(ctx,(x,n)=>super.player(x,n),nes);
  return super.player(ctx,nes);
 }
 player(ctx,nes){
  const p=ContraJP.getPlayer(nes.ppu),timer=nes.cpu.mem[0xb0];
  this.barrierStats={active:timer>0,timer,visible:!!p};
  if(!timer||!p||!this.resolve(nes,p))return super.player(ctx,nes);
  // Draw the exact existing HD pose once into an isolated layer. A colored
  // contour is derived from its alpha and native visible rows, never a new
  // animation or an actor restored during the ROM's invisible frames.
  const layer=()=>{const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=960;return canvas;};
  const c=this.barrierPlayer143??=layer(),x=c.getContext('2d');
  x.clearRect(0,0,1024,960);x.save();try{this.barrierSource143(x,nes)}finally{x.restore()}
  const glow=this.barrierGlow143??=layer(),gx=glow.getContext('2d');
  gx.clearRect(0,0,1024,960);gx.drawImage(c,0,0);gx.globalCompositeOperation='source-in';gx.fillStyle='#a8ecff';gx.fillRect(0,0,1024,960);gx.globalCompositeOperation='source-over';
  ctx.save();this.clipRaster(ctx,nes.ppu,p);ctx.globalAlpha=.38+.12*Math.sin(nes.cpu.mem[0x1a]*.32);ctx.shadowColor='#92e5ff';ctx.shadowBlur=12;ctx.drawImage(glow,0,0);ctx.restore();ctx.drawImage(c,0,0);
  ctx.save();this.clipRaster(ctx,nes.ppu,p);ctx.globalAlpha=.18+.1*Math.sin(nes.cpu.mem[0x1a]*.32);ctx.drawImage(glow,0,0);ctx.restore();
 }
}

class DreadCampaignParticles extends CampaignWeatherParticles {
 paint(ctx,stage,time,camera,nes,surface,renderer){
  time=renderer.presentationTime??time;
  super.paint(ctx,stage,time,camera,nes,surface,renderer);
  if(!this.enabled||!renderer.weatherEnabled||!renderer.cinematicEnabled||nes.cpu.mem[0x2c]!==4||![2,5,6,7].includes(stage))return;
  const meta=renderer.worldMeta,origin=renderer.wholeStats?.origin;if(!origin)return;
  const guardian=stage===2&&origin.y<240&&renderer.correctionStats?.coherentPixels>600;
  if(guardian&&this.guardianEncounter?.nes!==nes)this.guardianEncounter={nes,start:time};
  const safe=(x,y)=>{
   x=Math.floor(x);y=Math.floor(y);if(x<8||x>247||y<28||y>220)return false;const i=y*256+x,o=i*4;
   if(meta[o]!==255||[1,3].includes(surface.codes[i]))return false;
   if(meta[o+2]<3)return true;
   // A continuous body cell also contains intentional transparent cave
   // pixels. Its cell label must not suppress all background lightning.
   if([2,7].includes(stage)&&meta[o+2]===5){const p=nes.ppu,j=y*320+x+32,id=p.bgTileContext[j];return p.ptTile[(p.f_bgPatternTable?256:0)+id].pix[p.bgUVContext[j]]===0;}
   return false;
  };
  const mod=(x,n)=>(x%n+n)%n;
  // These passes flash briefly. Build the costly clip only when one will draw.
  if(stage!==7){
   const age=guardian?time-this.guardianEncounter.start:-1,flash=mod(time,6.5);
   if(!(stage===2?flash<.48||age>=0&&age<1.5:[0,1,2].some(k=>mod(time+k*1.11,4.3)<.58))){this.lastWeather.dreadArcs=0;this.lastWeather.dreadSpores=0;return;}
  }
  ctx.save();ctx.beginPath();
  // Pixel-accurate background clipping also protects lower platforms; the
  // first ledge in a column is no longer mistaken for the whole floor.
  for(let y=28;y<220;y++){let start=-1;for(let x=8;x<=248;x++){const ok=x<248&&safe(x,y);if(ok&&start<0)start=x;if(!ok&&start>=0){ctx.rect(start*4,y*4,(x-start)*4,4);start=-1;}}}ctx.clip();
  let arcs=0,spores=0;
  if(stage===5||stage===6){
   for(let k=0;k<3;k++){
    const wx=Math.floor((origin.x+32+k*89)/256)*256+32+k*89,x=mod(wx-origin.x,256),phase=mod(time+k*1.11,4.3),power=phase<.58?Math.exp(-phase*5)*(.6+.4*Math.abs(Math.sin(time*67))):0;
    if(!power)continue;ctx.strokeStyle=stage===5?'#a2e4ff':'#e6b485';ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=9;ctx.globalAlpha=power*.8;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x*4,116);
    for(let j=1;j<=12;j++){const y=29+j*3.4,dx=Math.sin(j*2.5+Math.floor(time*32))*3;ctx.lineTo((x+dx)*4,y*4);}ctx.stroke();arcs++;
    for(let j=0;j<5;j++){const life=mod(time*1.8+j*.19,1),sx=x+Math.sin(j*7+life*4)*life*11,sy=57+life*35;ctx.globalAlpha=(1-life)*power;ctx.fillStyle='#d8f5ff';ctx.fillRect(sx*4,sy*4,2,5);}
   }
  }
  if(stage===7){
   for(let k=0;k<44;k++){const x=mod(k*61.3+Math.sin(time*.4+k)*7-origin.x*.38,240)+8,y=mod(k*31.7-time*(1.3+k%3*.4),188)+28;ctx.globalAlpha=.14+.14*Math.sin(time*.8+k)**2;ctx.fillStyle=k%3?'#ab73c8':'#88bd9d';ctx.beginPath();ctx.arc(x*4,y*4,(k%3?.43:.65)*4,0,Math.PI*2);ctx.fill();spores++;}
   for(let k=0;k<5;k++){const x=mod(k*83+time*2.1-origin.x*.25,280)-12,y=155+Math.sin(time*.23+k)*22;const g=ctx.createRadialGradient(x*4,y*4,0,x*4,y*4,105);g.addColorStop(0,'rgba(118,70,152,.055)');g.addColorStop(1,'rgba(118,70,152,0)');ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(x*4-105,y*4-105,210,210);}
  }
  if(stage===2||stage===7){
   const phase=mod(time,6.5),power=phase<.48?Math.exp(-phase*12)+.35*Math.exp(-Math.pow((phase-.23)/.035,2)):0;
   if(power>.02){ctx.globalAlpha=power*.64;ctx.strokeStyle=stage===2?'#cae8ff':'#c8ade8';ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=11;ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(740,112);for(const [x,y]of [[174,46],[181,60],[163,78],[170,74],[150,102]])ctx.lineTo(x*4,y*4);ctx.stroke();arcs++;}
  }
  if(guardian){
   const age=time-this.guardianEncounter.start;
   const power=age>=0&&age<1.5?Math.exp(-age*6)+.65*Math.exp(-Math.pow((age-.38)/.07,2))+.45*Math.exp(-Math.pow((age-.82)/.09,2)):0;
   if(power>.025){
    ctx.strokeStyle='#d1e9ff';ctx.shadowColor='#8eb6ec';ctx.shadowBlur=15;ctx.lineWidth=1.8;ctx.globalAlpha=power*.9;
    for(const side of [1,-1]){ctx.beginPath();const start=side>0?20:236;ctx.moveTo(start*4,112);for(let j=1;j<11;j++)ctx.lineTo((start+side*(Math.sin(j*2.7+Math.floor(time*24))*5+j*.9))*4,(28+j*9)*4);ctx.stroke();}arcs+=2;
   }
  }
  ctx.restore();this.lastWeather.dreadArcs=arcs;this.lastWeather.dreadSpores=spores;
 }
}
