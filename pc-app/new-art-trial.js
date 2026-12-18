/* New scene images use the existing state shader and actor ordering.
 * Large paintings upload only cached, visible atlas strips; no extra sampler.
 */
(()=>{
 const proto=SceneRenderer088.prototype,decorate=proto.decorateWholeFragment;
 proto.decorateWholeFragment=function(source){
  source=decorate.call(this,source);
  // Rewrite every existing painting sample, including nested clamp calls.
  const needle='texture2D(painting,';let at=0;
  while((at=source.indexOf(needle,at))>=0){let end=at+needle.length,depth=1;for(;end<source.length&&depth;end++){if(source[end]==='(')depth++;else if(source[end]===')')depth--;}const expression=source.slice(at+needle.length,end-1),replacement='trialPainting('+expression+')';source=source.slice(0,at)+replacement+source.slice(end);at+=replacement.length;}
  source=source.replace('uniform vec2 origin','uniform float trialPaged;uniform vec4 trialSource0,trialSource1,trialSource2,trialDest0,trialDest1,trialDest2;vec4 trialPainting(vec2 at);uniform vec2 origin');
  return source+`\nvec4 trialPainting(vec2 at){
   if(trialPaged<.5)return texture2D(painting,at);
   vec4 s=trialSource0,d=trialDest0;
   if(at.y>=trialSource1.y&&at.y<=trialSource1.y+trialSource1.w&&trialSource1.w>0.){s=trialSource1;d=trialDest1;}
   if(at.y>=trialSource2.y&&at.y<=trialSource2.y+trialSource2.w&&trialSource2.w>0.){s=trialSource2;d=trialDest2;}
   return texture2D(painting,d.xy+clamp((at-s.xy)/max(s.zw,vec2(.000001)),vec2(0.),vec2(1.))*d.zw);
  }`;
 };
 const image=async url=>{const response=await fetch(url);if(!response.ok)throw Error('候选图片加载失败');return createImageBitmap(await response.blob());};
 const loadManifest=()=>fetch('../art/new-art-trial/manifest.json').then(r=>{if(!r.ok)throw Error('候选清单加载失败');return r.json();});
 class TrialScenes{
  constructor(renderer){this.r=renderer;this.enabled=false;this.assets=new Map();this.originals=new Map();this.loading=new Set();this.failures={};this.manifest=null;}
  async load(stage){
   if(stage===8)return {stage,uniformOriginal:true,full:true};
   if(this.assets.has(stage))return this.assets.get(stage);
   const promise=(async()=>{
    const stageOneRoot='../art/stage1-layered-redraw/runtime-r6/';
    const manifest=await(this.manifest??=loadManifest()),entry=stage===1?await fetch(stageOneRoot+'manifest.json').then(r=>{if(!r.ok)throw Error('第一关画稿清单加载失败');return r.json();}):manifest.stages.find(s=>s.stage===stage);if(!entry)throw Error('缺少关卡画稿');
    const root=stage===1?stageOneRoot:'../art/new-art-trial/';
    const chunks=await Promise.all(entry.chunks.map(async c=>({...c,image:await image(root+c.file)})));
    if(chunks.some(c=>c.image.width>4096||c.image.height>4096))throw Error('手机候选图片超过4096');
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
    return {...entry,chunks,canvas,originalImage:entry.originalFile?await image(root+entry.originalFile):null,destroyedImage:entry.destroyedFile?await image(root+entry.destroyedFile):null,key:null,rects:[]};
   })();this.assets.set(stage,promise);return promise;
  }
  copy(asset,context,box,dx,dy){
   for(const c of asset.chunks){const x=Math.max(box[0],c.box[0]),y=Math.max(box[1],c.box[1]),right=Math.min(box[2],c.box[2]),bottom=Math.min(box[3],c.box[3]);if(right<=x||bottom<=y)continue;context.drawImage(c.image,x-c.box[0],y-c.box[1],right-x,bottom-y,dx+x-box[0],dy+y-box[1],right-x,bottom-y);}
  }
  async apply(stage){
   if(stage===8){window.uniformOriginalArtStages=[8];return;}
   const r=this.r,s=r.worldStages[stage-1];if(this.originals.has(stage)||this.loading.has(stage)||this.failures[stage])return;this.loading.add(stage);
   try{
    const a=await this.load(stage);if(!this.enabled)return;
    const old={destroyedTexture:stage===1?r.destroyedTexture:null,image:s.image,originalImage:s.originalImage,unifiedOriginal:r.unifiedStageOne?.originalImage,previousOriginal:r.previousStageOne?.originalImage,unified:stage===1?r.unifiedStageOne.image:null,previous:stage===1?r.previousStageOne.image:null,snow:stage===5?[r.snowOriginal062,r.snowComposed062]:null,guardian:stage===3?r.guardianStates066:null};this.originals.set(stage,old);
    if(stage===3){
     if(!a.full){a.canvas.width=a.width;a.canvas.height=a.height;this.copy(a,a.canvas.getContext('2d'),[0,0,a.width,a.height],0,0);a.full=true;}
     if(!a.guardian115)await registerFalls117(a.canvas);
     r.guardianStates066=a.guardian115||old.guardian.map(original=>{const c=document.createElement('canvas');c.width=a.width;c.height=a.height;const x=c.getContext('2d');x.drawImage(a.canvas,0,0);x.drawImage(original,0,0,original.width/3,original.height*320/896,0,0,c.width/3,c.height*320/896);return c;});
     // Stage 3 samples the composed states exclusively. Keep them for HD toggles
     // and release the extra full-size working surface after composition.
     a.guardian115=r.guardianStates066;
     a.canvas=s.image=r.guardianStates066[0];
    }else{s.image=a.canvas;s.trialAsset=a;if(stage===1){r.unifiedStageOne.image=a.canvas;r.previousStageOne.image=a.canvas;s.originalImage=r.unifiedStageOne.originalImage=r.previousStageOne.originalImage=a.originalImage;}if(stage===5)r.snowOriginal062=r.snowComposed062=a.canvas;}
    // Keep a complete registered sheet on mobile. A three-row scrolling
    // window can exceed 4096 on long displays even at viewport height 420.
    if(!a.full&&(!window.CONTRA_PC_FULL_ATLAS||Math.max(a.width,a.height)>r.gl.getParameter(r.gl.MAX_TEXTURE_SIZE))&&stage>=5&&stage<=7){
     const max=Math.min(4096,r.gl.getParameter(r.gl.MAX_TEXTURE_SIZE));
     const scale=Math.min(.6666666667,max/Math.max(a.width,a.height));
     const rows=s.packing.rows;
     a.canvas.width=Math.floor(a.width*scale);
     a.canvas.height=Math.floor(a.height*scale/rows)*rows;
     const g=a.canvas.getContext('2d');
     for(const c of a.chunks){
      const [l,t,x,y]=c.box.map((n,i)=>Math.round(n*(i%2?a.canvas.height/a.height:a.canvas.width/a.width)));
      g.drawImage(c.image,l,t,x-l,y-t);
      c.image.close();
     }
     a.chunks=null;a.full=true;
    }
    const limit=window.CONTRA_PC_FULL_ATLAS?Math.min(r.gl.getParameter(r.gl.MAX_TEXTURE_SIZE),16384):4096;
    if(a.width<=limit&&a.height<=limit&&a.width*a.height<=64000000&&!a.full){a.canvas.width=a.width;a.canvas.height=a.height;this.copy(a,a.canvas.getContext('2d'),[0,0,a.width,a.height],0,0);a.full=true;}
    if(a.full&&a.chunks){
     // The cached canvas owns every pixel now, including on a later HD toggle.
     for(const c of a.chunks)c.image.close();
     a.chunks=null;
    }
    if(a.full&&stage!==1&&!a.bands115){
     for(const atlas of stage===3?r.guardianStates066:[a.canvas])matchBands111(atlas,s.packing,stage);
     if(stage===3)a.bands115=true;
    }
    if(stage===1&&a.full){
     await cliffReady118;
     const corrected=registerR6111(a.canvas);
     a.canvas.getContext('2d').drawImage(corrected,0,0);
     a.originalImage=registerR6111(a.originalImage);
     s.originalImage=r.unifiedStageOne.originalImage=r.previousStageOne.originalImage=a.originalImage;
    }
    if(stage===1&&a.destroyedImage){
     const gl=r.gl;a.destroyedTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,a.destroyedTexture);
     for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR);
     for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,a.destroyedImage);r.destroyedTexture=a.destroyedTexture;
    }
    r.boundPainting=null;r.detailBoundTarget=null;window.newArtTrialAudit={enabled:true,loaded:[...this.originals.keys()],failures:this.failures};if(!booting)paint();
   }catch(e){this.failures[stage]=e.message;window.newArtTrialAudit={enabled:this.enabled,loaded:[...this.originals.keys()],failures:this.failures};}finally{this.loading.delete(stage);}
  }
  restore(){const r=this.r;for(const [stage,o]of this.originals){const s=r.worldStages[stage-1];s.image=o.image;s.originalImage=o.originalImage;if(stage===1){if(o.destroyedTexture){const active=r.destroyedTexture;r.destroyedTexture=o.destroyedTexture;if(active&&active!==o.destroyedTexture)r.gl.deleteTexture(active);}r.unifiedStageOne.originalImage=o.unifiedOriginal;r.previousStageOne.originalImage=o.previousOriginal;}delete s.trialAsset;if(o.unified)r.unifiedStageOne.image=o.unified;if(o.previous)r.previousStageOne.image=o.previous;if(o.snow)[r.snowOriginal062,r.snowComposed062]=o.snow;if(o.guardian)r.guardianStates066=o.guardian;}this.originals.clear();r.boundPainting=null;r.detailBoundTarget=null;}
  set(enabled){this.enabled=!!enabled;if(!enabled)this.restore();else this.apply((window.level||0)+1);window.newArtTrialAudit={enabled:this.enabled,loaded:[...this.originals.keys()],failures:this.failures};}
  bind(s,boss,origin,art){
   const r=this.r,gl=r.gl,p=r.wholeProgram,u=n=>gl.getUniformLocation(p,n),a=s.trialAsset;
   if(!this.enabled||boss||!a||art.image!==a.canvas||a.full){gl.uniform1f(u('trialPaged'),0);return;}
   const ref=art.registration.reference,pack=s.packing,scaleX=a.width/ref[0],scaleY=a.height/ref[1],anchor=Math.floor(origin.x/64)*64,low=anchor-288,high=anchor+Math.max(608,Math.ceil((document.querySelector('.stage-frame').clientWidth/document.querySelector('.stage-frame').clientHeight*240+128)/64)*64),rects=[];
   for(let row=0;row<pack.rows;row++){
    const left=Math.max(0,low-row*pack.core+pack.overlap),right=Math.min(pack.width,high-row*pack.core+pack.overlap);if(right<=left)continue;
    rects.push([Math.floor(left*scaleX),Math.round(row*240*scaleY),Math.ceil(right*scaleX),Math.round((row+1)*240*scaleY)]);
   }
   if(rects.length>3)throw Error('候选可见纹理页超过3');
   const key=JSON.stringify(rects);if(a.key!==key){
    const w=Math.max(...rects.map(b=>b[2]-b[0])),h=rects.reduce((n,b)=>n+b[3]-b[1],0);if(w>4096||h>4096||w>gl.getParameter(gl.MAX_TEXTURE_SIZE)||h>gl.getParameter(gl.MAX_TEXTURE_SIZE))throw Error('候选可见页超过手机纹理上限');
    a.canvas.width=w;a.canvas.height=h;const x=a.canvas.getContext('2d');let dy=0;a.rects=rects.map(b=>{this.copy(a,x,b,0,dy);const d=[0,dy,w===0?0:(b[2]-b[0])/w,(b[3]-b[1])/h];d[1]/=h;dy+=b[3]-b[1];return {source:[b[0]/a.width,b[1]/a.height,(b[2]-b[0])/a.width,(b[3]-b[1])/a.height],dest:d};});
    gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,r.wholeTextures[2]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,a.canvas);a.key=key;
   }
   gl.uniform1f(u('trialPaged'),1);for(let i=0;i<3;i++){gl.uniform4fv(u('trialSource'+i),a.rects[i]?.source||[0,0,0,0]);gl.uniform4fv(u('trialDest'+i),a.rects[i]?.dest||[0,0,0,0]);}
   window.newArtTrialPaging={stage:s.stage,width:a.canvas.width,height:a.canvas.height,rects:a.rects.length};
  }
 }
 const init=proto.init;proto.init=async function(){await init.call(this);this.trialScenes=new TrialScenes(this);};
 const draw=proto.draw;proto.draw=function(...args){if(this.trialScenes?.enabled)this.trialScenes.apply(args[2]+1);return draw.apply(this,args);};
 const extras=proto.bindWholeExtras;proto.bindWholeExtras=function(ppu,s,boss,origin,art,...rest){if(extras)extras.call(this,ppu,s,boss,origin,art,...rest);this.trialScenes?.bind(s,boss,origin,art);};
 window.setNewArtTrial=enabled=>{
  renderer.trialScenes?.set(enabled);
  window.trialBossArtPending=Promise.resolve(window.setTrialBossArt?.(enabled)).catch(e=>{window.newArtTrialActorError=e.message;});
 };
 // Start loading on the native stage change, while its intermission runs,
 // rather than waiting for the first visible gameplay background draw.
 window.prepareNewArtStage=stage=>{
  const trial=renderer.trialScenes;if(trial?.enabled)return trial.apply(stage);
 };
 window.CONTRA_FIRST_FIRE_CANDIDATE=!!window.CONTRA_WORLD_CONTINUITY_DEFAULT;
 const installUI=()=>campaignReady059.then(()=>{
  const settings=campaign059.profile.settings,container=$('settings-menu').querySelector('.settings');
  for(const [id,label,checked,change]of [['new-art-trial','新版美术（试玩，可切回原版）',settings.newArtTrial??!!window.CONTRA_NEW_ART_TRIAL_DEFAULT,value=>{setNewArtTrial(value);settings.newArtTrial=value;}],['first-fire-candidate','首次开火距离（候选）',!!window.CONTRA_FIRST_FIRE_CANDIDATE,value=>{window.CONTRA_FIRST_FIRE_CANDIDATE=value;}]]){
   const l=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.id=id;input.checked=checked;l.append(input,document.createTextNode(' '+label));container.append(l);input.onchange=()=>{change(input.checked);campaign059.persist(false);paint();};if(checked){const ready=()=>{if(renderer.trialScenes)change(input.checked);else setTimeout(ready,100);};ready();}
  }
 });
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installUI,{once:true});else installUI();
})();
