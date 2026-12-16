/* Source geometry, native frames and live destruction remain authoritative. */
class CorrectedSceneRenderer065 extends IntegratedCampaignRenderer062 {
 async init(){
  await super.init();
  const [clean,far,guardian,field,water]=await Promise.all([
   this.load('../art/v065-repair/stage-5-native-clean.webp'),this.load('../art/v065-repair/stage-5-native-far.webp'),
   this.load('../art/v065-repair/guardian-atlas-original.png'),fetch('../art/v065-repair/stage-5-materials.bin').then(r=>{if(!r.ok)throw Error('Snow material field');return r.arrayBuffer();}),this.load('../art/v013-stage1/water.png')]);
  this.snowOriginal062=clean;this.snowComposed062=far;this.snowMaterial065=new Uint8Array(field);this.worldStages[4].image=far;this.worldStages[4].originalImage=water;
  const s=this.worldStages[2],old=s.originalImage,c=document.createElement('canvas');c.width=old.width;c.height=old.height;
  const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(old,0,0);const im=x.getImageData(0,0,c.width,c.height);x.drawImage(guardian,0,0,c.width,c.height);const fresh=x.getImageData(0,0,c.width,c.height);
  for(let y=0;y<c.height*391/1355;y++)for(let xx=0;xx<c.width/3;xx++){const o=(y*c.width+xx)*4;for(let k=0;k<3;k++)im.data[o+k]=fresh.data[o+k];const r=fresh.data[o],g=fresh.data[o+1],b=fresh.data[o+2];if(r>g*.90&&g>b*.94&&Math.max(r,g,b)>30)this.guardianContour.data[o+3]=255;}
  x.putImageData(im,0,0);this.guardianDesignedImage=c;s.originalImage=c;
  for(const jaw of this.jawFrames.values()){
   const jx=jaw.getContext('2d',{willReadFrequently:true}),im=jx.getImageData(0,0,jaw.width,jaw.height),a=im.data;
   for(let y=0;y<jaw.height;y++)for(let xx=0;xx<jaw.width;xx++){const o=(y*jaw.width+xx)*4,l=a[o]*.2126+a[o+1]*.7152+a[o+2]*.0722,edge=Math.min(xx,y,jaw.width-1-xx,jaw.height-1-y),ao=.74+.26*Math.min(1,edge/19),grain=1+.022*Math.sin(xx*3.7+y*6.1);a[o]=(a[o]*.59+l*.23)*ao*grain;a[o+1]=(a[o+1]*.68+l*.10)*ao*grain;a[o+2]=(a[o+2]*.38+l*.14)*ao*grain;}
   jx.putImageData(im,0,0);
  }
  this.repairsReady065=true;
 }
 decorateWholeFragment(source){
  source=super.decorateWholeFragment(source);
  const fade='float fade=pal<1.?paletteFade.x:pal<2.?paletteFade.y:pal<3.?paletteFade.z:paletteFade.w;';
  if(!source.includes(fade))throw Error('v065 live boss fade hook');
  source=source.replace(fade,fade+'if(sceneStage==4.&&mode>2.5&&cat>=3.)fade=max(fade,.55);');
  source=source.replace('   gl_FragColor=vec4(art,1.);',`if(sceneStage==8.&&m.g>.790&&m.g<.795&&(cat==3.||cat==4.)){
    float flesh=smoothstep(.035,.15,art.r-art.g)*smoothstep(.015,.10,art.b-art.g);
    vec3 wallFlesh=vec3(art.r*.62,art.g*.72+art.r*.075,art.b*.31+art.r*.10);
    art=mix(art,wallFlesh,flesh*.96);
    // Recess the projecting corners and tint the exposed wall tissue
    // with the surrounding violet light, keeping the live tile mask.
    vec2 cell=mod(origin+uv*vec2(256.,240.)-vec2(0.,16.),32.)-16.;
    float lip=1.-smoothstep(15.,21.,length(cell));
    art=mix(texture2D(painting,primaryAt).rgb*globalFade,art*vec3(1.,.85,1.12),lip);
   }
   if(sceneStage==5.){
    // The native tile atlas supplies only live machines. The newly registered
    // terrain/sky never switches back to an unregistered rectangular painting.
    if(cat>=3.){vec3 under=texture2D(painting,primaryAt).rgb*globalFade;float key=smoothstep(.018,.075,max(base.r,max(base.g,base.b)));art=mix(under,base,key);}
    if(cat==1.){vec2 wp=origin+p;vec2 flow=fract(wp/vec2(192.,64.)+vec2(-time*.045,time*.014)*effects);flow.x*=mix(1.,.5,detailPacked);vec3 river=texture2D(originalPainting,flow).rgb*vec3(.57,.82,.94);float wave=sin(wp.x*.22+wp.y*.61-time*4.8*effects);art=mix(art,river,.88)*(1.+wave*.055);}
   }
   gl_FragColor=vec4(art,1.);`);
  return source;
 }
 buildWholeState(ppu,s,boss,origin){
  super.buildWholeState(ppu,s,boss,origin);
  if(!this.reliefActive)return;
  const m=this.worldMeta,base=ppu.f_bgPatternTable?256:0,hidden=ppu.hdEntitySet?.()||new Set(),hud=ppu.hdSpriteIndices?.()||new Set();
  const protectedAt=i=>{const o=ppu.pixrendered[i]&255;return o<65&&!hidden.has(ppu.entityOwners?.[o])&&!hud.has(o);};
  if(s.stage===5&&this.snowMaterial065&&!this.statesReady066){
   let water=0;const partPolicy=this.liveLayerConfigs.get(4),hashes=Array.from({length:256},(_,i)=>this.hash(ppu.ptTile[base+i].pix));
   for(let y=16;y<240;y++)for(let xx=0;xx<256;xx++){
    const i=y*256+xx,o=i*4;if(protectedAt(i))continue;
    const wx=Math.max(0,Math.min(5375,Math.floor(origin.x+xx))),kind=this.snowMaterial065[y*5376+wx],j=y*320+xx+32,id=ppu.bgTileContext[j],part=(id>=128&&id<=178||id>=32&&id<=49)&&partPolicy.partKeys.has(hashes[id]+'/'+ppu.bgAttrContext[j]);
    m[o]=255;m[o+1]=0;
    if(!part)m[o+2]=kind===2?1:0;
    else m[o+2]=3;
    if(this.environmentData){this.environmentData[o]=kind===2?255:0;this.environmentData[o+1]=kind===2?96:0;}
    if(kind===2)water++;
   }
   this.groundStats={nativeRegisteredTerrain:true,maxSourceShift:0,actorOffset:0,waterPixels:water};
  }
  // The whole guardian pass already covers every pixel in this area.
  if(s.stage===3&&origin.y<208&&!(this.statesReady066&&this.reliefActive)){
   // Palette flashes are not destruction. Compare actual CHR occupancy with
   // the recorded body, retaining intentional negative space inside a cell.
   const groups=new Map(),blank=this.hash(new Uint8Array(64)),hashes=Array.from({length:256},(_,i)=>this.hash(ppu.ptTile[base+i].pix));
   for(let y=0;y<240&&origin.y+y<208;y++)for(let xx=0;xx<256;xx++){
    const src=this.sourceAt(s,xx,origin.y+y,false),r=src&&this.sourceRecords[src.map.recs[src.index]];if(r?.config!==14||!this.liveLayerConfigs.get(14)?.continuousIds.has(r.id))continue;
    const k=(((src.yy-(src.map.height===240?16:0))%32)>>3)*4+((src.xx%32)>>3),j=y*320+xx+32,id=ppu.bgTileContext[j],expected=r.hashes[k],actual=hashes[id],key=(xx>>5)+'/'+Math.floor((origin.y+y-16)/32),i=y*256+xx;
    let g=groups.get(key);if(!g){g={pixels:[],live:false};groups.set(key,g);}const foreground=actual!==blank;g.live||=expected!==blank&&foreground;g.pixels.push({i,same:actual===expected,emptyExpected:expected===blank,foreground});
   }
   let complete=0;
   for(const g of groups.values())for(const p of g.pixels){if(protectedAt(p.i))continue;const o=p.i*4;m[o]=255;if(g.live&&(p.same||p.foreground||p.emptyExpected)){m[o+1]=200;m[o+2]=5;complete++;}else{m[o+1]=0;m[o+2]=0;}}
   this.guardianRepair065={pixels:complete,groups:groups.size,paletteIndependent:true};
  }
  if(s.stage===3){
   // Every supertile record spans 32 horizontal pixels. Look it up
   // once per span, preserving sprite ownership per pixel.
   const ids=this.liveLayerConfigs.get(2)?.ids;
   for(let y=16;y<240;y++)for(let xx=0;xx<256;xx+=32){
    const r=this.sourceRecordAt(s,xx,origin.y+y,false);
    if(r?.config!==2||ids?.has(r.id))continue;
    for(let i=y*256+xx,end=i+32;i<end;i++){
     if(protectedAt(i))continue;
     const o=i*4;m[o]=255;if(m[o+2]>=3)m[o+2]=0;
    }
   }
  }
  if(s.stage===7){
   let erased=0;
   for(let y=16;y<240;y++)for(let xx=0;xx<256;xx++){
    const i=y*256+xx;if(protectedAt(i))continue;
    const j=y*320+xx+32,tile=ppu.ptTile[base+ppu.bgTileContext[j]],o=i*4;
    if(!tile.pix.some(v=>v)){m[o]=255;m[o+1]=0;m[o+2]=0;erased++;}
   }
   this.spikeErasure065={cleanPixels:erased};
  }
  if(s.stage===8){
   for(let y=16;y<240;y++)for(let xx=0;xx<256;xx++){
    const i=y*256+xx,o=i*4;if(m[o]!==255||![3,4].includes(m[o+2]))continue;
    const r=this.sourceRecordAt(s,origin.x+xx,y,false);
    if(r?.config===7&&[60,61,63,64,65,73].includes(r.id))m[o+1]=202;
   }
  }
 }
}
class CorrectedSceneActors065 extends RefinedCampaignActors {
 async init(){
  await super.init();const image=await FastAssets047.image('../art/v065-repair/robot-sheet-original.png'),old=this.campaign.find(r=>r.config===16&&r.source.includes('energy-boss-0'))?.image;if(!old)throw Error('Mechanical boss sheet');
  const c=document.createElement('canvas');c.width=old.width;c.height=old.height;const x=c.getContext('2d');x.drawImage(image,0,0,c.width,c.height);x.globalCompositeOperation='destination-in';x.drawImage(old,0,0);x.globalCompositeOperation='source-over';
  for(const r of this.campaign)if(r.config===16&&r.source.includes('energy-boss-0')){r.image=c;r.tints=new Map();r.material065=true;}
 }
 paletteArt(s,ppu){
  if(!s.material065)return super.paletteArt(s,ppu);
  // Keep authored steel/crimson instead of quantizing it to the old blue suit.
  const colors=[...(s.paletteMap?.values()||[])].flatMap(p=>ppu.sprPalette.slice(p*4+1,p*4+4)),peak=Math.max(0,...colors.map(c=>Math.max(c&255,c>>8&255,c>>16&255)));
  if(peak>80)return s;
  const key='dark-native-flash',cached=s.tints.get(key);if(cached)return cached;
  const c=document.createElement('canvas');c.width=s.sw;c.height=s.sh;const x=c.getContext('2d');x.drawImage(s.image,s.sx,s.sy,s.sw,s.sh,0,0,c.width,c.height);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(6,10,14,.48)';x.fillRect(0,0,c.width,c.height);const a={image:c,sx:0,sy:0,sw:c.width,sh:c.height};s.tints.set(key,a);return a;
 }
 clipRaster(ctx,ppu,p,s){
  const stage=ppu.nes.cpu.mem[0x30],complete=s&&(s.config===9&&[104,105,106,107,108,139].includes(s.code)||s.config===2&&[72,121,122,123].includes(s.code)||stage===2&&s.rockInactive!==undefined);
  if(!complete)return super.clipRaster(ctx,ppu,p,s);
  const full={...p,x:s.x,y:s.y,w:s.w,h:s.h,bottom:s.y+s.h};
  ActorPresenter.prototype.clipRaster.call(this,ctx,ppu,full,true);
  // Complete only these named mechanisms/Boss poses, retaining native
  // visibility, source-part bounds, background priority and earlier actors.
  ctx.beginPath();const first=Math.min(...p.parts.map(t=>t.oam)),ram=ppu.scanlineSecondaryOAM,hd=ppu.hdEntitySet?.()||new Set(),indices=new Map();
  for(let n=0;n<64;n++)indices.set(Array.from(ppu.spriteMem.slice(n*4,n*4+4)).join('/'),n);
  const opaque=(tile,attr,x,y)=>{const xx=attr&64?7-x:x,yy=attr&128?15-y:y,base=(tile&1)*256+(tile&254)+(yy>>3);return ppu.ptTile[base].pix[(yy&7)*8+xx];};
  for(let y=Math.max(0,s.y);y<Math.min(240,s.y+s.h);y++){
   const own=p.parts.filter(t=>y>=t.y&&y<t.y+16),behind=own.length&&own.every(t=>t.attr&32),earlier=[];let start=-1;
   for(let k=0;k<ppu.scanlineSpriteCount[y];k++){const o=y*32+k*4,values=Array.from(ram.slice(o,o+4)),index=indices.get(values.join('/'));if(index!==undefined&&index<first&&!hd.has(ppu.entityOwners?.[index]))earlier.push({x:values[3],y:values[0]+1,tile:values[1],attr:values[2]});}
   for(let xx=Math.max(0,s.x);xx<=Math.min(256,s.x+s.w);xx++){
    let on=xx<Math.min(256,s.x+s.w);
    if(on&&behind&&ppu.f_bgVisibility){const j=y*320+xx+32;if(ppu.ptTile[(ppu.f_bgPatternTable?256:0)+ppu.bgTileContext[j]].pix[ppu.bgUVContext[j]])on=false;}
    // Replaced HD actors are painted in OAM order; do not cut their old
    // block silhouettes out of a smooth mechanical replacement.
    if(on&&earlier.some(t=>xx>=t.x&&xx<t.x+8&&opaque(t.tile,t.attr,xx-t.x,y-t.y)))on=false;
    if(on&&start<0)start=xx;if(!on&&start>=0){ctx.rect(start*4,y*4,(xx-start)*4,4);start=-1;}
   }
  }ctx.clip();this.completeMechanical065=(this.completeMechanical065||0)+1;
 }
}

// Keep native ending phase/position and crew pose, replacing the erroneous
// background-patch sampling. Vehicle accessories are not human entities.
const endingDraw065=EndingPresentation048.prototype.draw,endingArt065=EndingPresentation048.prototype.art;
EndingPresentation048.prototype.draw=function(ctx,nes,buffer){this.nativeNES065=nes;return endingDraw065.call(this,ctx,nes,buffer);};
EndingPresentation048.prototype.nativeFigures=function(ctx,nes){
 this.crew065=[];
 for(let id=10;id<=17;id++){
  const p=ContraJP.getEntity(nes.ppu,id);if(!p)continue;
  const s=actors.resolveEnemy(nes,p,id-10,[...actors.playerCampaign,...actors.basePlayerCampaign], 'ending-crew');
  if(s){actors.drawCampaignFrame(ctx,nes,p,s);this.crew065.push({id,index:s.index,x:s.x,y:s.y});}
 }
};
EndingPresentation048.prototype.art=function(ctx,name,x,y,w,h){
 if(name!=='helicopter'||!this.ready)return endingArt065.call(this,ctx,name,x,y,w,h);
 if(!this.helicopterBody065){
  const b=this.data.regions.helicopter,c=document.createElement('canvas');c.width=b[2];c.height=b[3];const cx=c.getContext('2d');cx.drawImage(this.image,...b,0,0,c.width,c.height);cx.clearRect(0,0,580,54);
  // Preserve the rotor mast and the complete tail/body from the original art.
  cx.drawImage(this.image,b[0]+250,b[1]+37,39,49,250,37,39,49);this.helicopterBody065=c;
 }
 const n=this.nativeNES065;if(!n)return endingArt065.call(this,ctx,name,x,y,w,h);
 ctx.save();ctx.translate(x,y);ctx.scale(w/611,h/241);ctx.drawImage(this.helicopterBody065,0,0);
 const angle=(n.cpu.mem[0x1a]&255)*Math.PI*.37,c=Math.cos(angle),s=Math.sin(angle);
 ctx.translate(263,38);ctx.transform(c,s*.075,-s,c*.075,0,0);
 for(let k=0;k<2;k++){ctx.save();ctx.rotate(k*Math.PI/2);const g=ctx.createLinearGradient(-262,0,300,0);g.addColorStop(0,'#455058');g.addColorStop(.46,'#a6aaa4');g.addColorStop(.52,'#272f31');g.addColorStop(1,'#92977b');ctx.fillStyle=g;ctx.fillRect(-262,-6,560,12);ctx.fillStyle='#b6ac67';ctx.fillRect(-262,-6,15,12);ctx.fillRect(282,-6,16,12);ctx.restore();}
 ctx.restore();this.rotor065={nativeFrame:n.cpu.mem[0x1a],angle};
};
