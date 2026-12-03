/* Generated from v011/v020 initializers. Artwork, recipes, slots and insertion
 * order stay unchanged; only independent image/stage reads run concurrently. */
class ParallelMaterialInit047 extends MaterialRenderer {
 async init(){
  await super.init();if(!this.gl)return;this.ready=false;
  const gl=this.gl,base='../art/v011-campaign/',[pages,records,animatedPages,animatedRecords]=await Promise.all(['background-pages','background-records','animated-tile-pages','animated-tile-records'].map(name=>fetch(base+'reference/'+name+'.json').then(r=>r.json())));
  this.stageAtlases=Array.from({length:8},()=>{const art=document.createElement('canvas'),colors=document.createElement('canvas');art.width=art.height=2048;colors.width=colors.height=512;return {art,colors,recipes:new Map(),keys:new Map(),count:0}});
  const locations=new Map();for(const page of pages)for(const r of page.records)locations.set(r.key,{page,r});
  // Retain the existing reviewed first-stage cells at their original resolution.
  for(const list of this.recipes.values())for(const r of list){const s=this.stageAtlases[0],slot=s.count++;s.art.getContext('2d').drawImage(this.atlas,r.slot%8*256,Math.floor(r.slot/8)*256,256,256,slot%16*128,Math.floor(slot/16)*128,128,128);const record={...r,slot,hashes:r.tiles.map(id=>this.patterns[id]),legacy:true};const l=s.recipes.get(r.tiles[0])||[];l.push(record);s.recipes.set(r.tiles[0],l);s.keys.set('v010/'+r.id,slot)}
  for(const list of this.stageAtlases[0].recipes.values())for(const r of list){const source=records.find(s=>s.config===0&&s.id===r.id);if(source)this.sourceCell(this.stageAtlases[0],r.slot,source)}
  const images=new Map();
  await Promise.all(pages.map(async page=>{const im=await this.load(base+page.name+'.png');images.set(page.name,im)}));
  for(const r of records){if(r.config===0)continue;const s=this.stageAtlases[r.stage-1],key=r.reuse||r.key,location=locations.get(key);if(!location)throw Error('缺少背景资源 '+key);let slot=s.keys.get(key);
   if(slot===undefined){slot=s.count++;if(slot>=255)throw Error('关卡画集超过255格');s.keys.set(key,slot);const {page,r:source}=location,im=images.get(page.name),pad=page.padding,cell=source.cell;s.art.getContext('2d').drawImage(im,(cell%8+pad)*im.width/8,(Math.floor(cell/8)+pad)*im.height/8,(1-pad*2)*im.width/8,(1-pad*2)*im.height/8,slot%16*128,Math.floor(slot/16)*128,128,128);this.sourceCell(s,slot,source);}
   const record={...r,slot,hashes:r.patterns.map(p=>this.hash(p)),kind:1,page:location.page.name};const list=s.recipes.get(r.tiles[0])||[];list.push(record);s.recipes.set(r.tiles[0],list);
  }
  for(const s of this.stageAtlases)this.tileCells(s);
  const animatedLocations=new Map(),animatedImages=await Promise.all(animatedPages.map(page=>this.load(base+page.name+'.png')));for(let n=0;n<animatedPages.length;n++){const page=animatedPages[n],image=animatedImages[n];for(const r of page.records)animatedLocations.set(r.key,{page,r,image})}
  for(const r of animatedRecords){const s=this.stageAtlases[r.stage-1],key=r.hash+'/'+r.palette;if(s.tiles.has(key))continue;const location=animatedLocations.get(r.reuse||r.key);if(!location)throw Error('缺少动态画稿');const slot=s.tiles.size;if(slot>=1024)throw Error('动态局部画集超过1024格');s.tiles.set(key,slot);const {image,page,r:source}=location,pad=page.padding,cell=source.cell;s.tileArt.getContext('2d').drawImage(image,(cell%8+pad)*image.width/8,(Math.floor(cell/8)+pad)*image.height/8,(1-pad*2)*image.width/8,(1-pad*2)*image.height/8,slot%32*32,Math.floor(slot/32)*32,32,32);
   const cx=s.tileColors.getContext('2d'),data=cx.createImageData(8,8);for(let i=0;i<64;i++){const c=r.colors[r.palette+r.pattern[i]];data.data[i*4]=c&255;data.data[i*4+1]=c>>8&255;data.data[i*4+2]=c>>16&255;data.data[i*4+3]=255}cx.putImageData(data,slot%32*8,Math.floor(slot/32)*8);
  }
  this.sourceTexture=this.extraTexture(4,'sourceColors',false);this.tileTexture=this.extraTexture(5,'tileAtlas',true);this.tileColorTexture=this.extraTexture(6,'tileColors',false);gl.uniform1f(gl.getUniformLocation(this.program,'campaign'),1);gl.uniform2f(gl.getUniformLocation(this.program,'atlasGrid'),16,16);this.activeStage=-1;this.ready=true;
 }
}
class ParallelWorldInit047 extends UnifiedStageOneRenderer {
 async init(){
  await super.init();if(!this.gl)return;this.ready=false;
  const root='../art/v018-worlds/';
  const [campaign,records,layers]=await Promise.all([...['campaign','source-topology'].map(n=>fetch(root+n+'.json').then(r=>r.json())),fetch('../art/v033-campaign/layers.json').then(r=>r.json())]);
  this.liveLayerPolicy=layers;this.liveLayerConfigs=new Map(Object.entries(layers.configs).map(([key,value])=>[Number(key),{...value,ids:new Set(value.ids),continuousIds:new Set(value.continuousIds),surfaceKeys:new Set(value.surfaceKeys),partKeys:new Set(value.partKeys)}]));
  this.campaign=campaign;this.sourceRecords=records;this.sourceLookup=new Map(records.map((r,i)=>[r.config+'/'+r.id,i]));
  this.waterfallCliffCaps=new Map();for(const r of records)if(r.config===2)r.tiles.forEach((id,k)=>{if(id>=64&&id<=67){const values=this.waterfallCliffCaps.get(id)||new Set();values.add(r.hashes[k]);this.waterfallCliffCaps.set(id,values);}});
  await this.installBaseMechanisms(root);await this.installBaseStateArt();await this.installAuditedFlames();
  this.worldStages=await Promise.all(campaign.stages.map(async s=>{
   const [image,field]=await Promise.all([this.load(root+s.art),fetch(root+s.registration.name+'-uv.bin').then(r=>r.arrayBuffer())]);const info={...s,image,field:new Uint8Array(field)};info.originalImage=image;
   const layer=layers.stages[s.stage];if(layer?.cleanArt)info.image=await this.load('../art/'+layer.cleanArt);
   info.maps=s.screens.map(p=>this.makeSource(p,s.kind==='vertical'?256:240));
   if(s.boss)info.boss={...s.boss,image:await this.load(layer?.bossArt?'../art/'+layer.bossArt:root+s.boss.art),originalImage:await this.load(root+s.boss.art),field:new Uint8Array(await fetch(root+s.boss.registration.name+'-uv.bin').then(r=>r.arrayBuffer())),map:this.makeSource(s.boss,240)};
   return info;
  }));
  this.worldMeta=new Uint8Array(256*240*4);this.setupWholePass();this.activeStage=-1;this.ready=true;
 }
}
CampaignMaterialRenderer.prototype.init=ParallelMaterialInit047.prototype.init;
WholeCampaignRenderer.prototype.init=ParallelWorldInit047.prototype.init;
MaterialRenderer.prototype.load=function(src){return FastAssets047.image(src);};
RefinedCampaignRenderer.prototype.load=function(src){return FastAssets047.image(src);};

async function setupBakedBase047(){const gl=this.gl,atlas=document.createElement('canvas'),water=await this.load('../art/v013-stage1/water.png');atlas.width=atlas.height=1;
  const vs='attribute vec2 p;varying vec2 uv;void main(){uv=(p+1.)*.5;gl_Position=vec4(p.x,-p.y,0.,1.);}';
  const fs=`precision highp float;varying vec2 uv;uniform sampler2D original,metadata,atlas,paintedWater,sourceColors,tileAtlas,tileColors;uniform float stage,time,effects,terrainHD,actorsHD,campaign;uniform vec2 scroll,atlasGrid;
   vec3 pixel(vec2 p){return texture2D(original,(clamp(p,vec2(0.),vec2(255.,239.))+.5)/vec2(256.,240.)).rgb;}
   bool eq(vec3 a,vec3 b){return distance(a,b)<.025;}
   vec3 upscale(vec2 p){vec2 q=floor(p),f=fract(p);vec3 c=pixel(q),n=pixel(q+vec2(0.,-1.)),s=pixel(q+vec2(0.,1.)),w=pixel(q+vec2(-1.,0.)),e=pixel(q+vec2(1.,0.));if(!eq(n,s)&&!eq(w,e)){vec3 a=f.y<.5?n:s,b=f.x<.5?w:e;float corner=(f.x<.5?f.x:1.-f.x)+(f.y<.5?f.y:1.-f.y);if(eq(a,b)&&corner<.48)return a;}return c;}
   void main(){vec2 p=uv*vec2(256.,240.),q=floor(p);vec3 c=pixel(q);vec4 m=texture2D(metadata,(q+.5)/vec2(256.,240.));bool sprite=m.a>.9;vec3 result=(sprite?actorsHD:terrainHD)>.5?upscale(p):c;
    if(terrainHD>.5&&!sprite&&m.r>.001){float id=floor(m.r*255.+.5)-1.;vec2 local=floor(m.gb*255.+.5)+fract(p);float flags=floor(m.a*255.+.5),kind=mod(flags,8.);
     if(kind==2.&&effects>.5){float envelope=sin(local.x*3.14159265/32.);float leaves=clamp((c.g-c.r)*6.,0.,1.);local.x+=sin((p.x+scroll.x)*.045+time*1.65)*envelope*leaves*1.15;local.y+=sin(p.x*.04+time*1.2)*envelope*leaves*.35;}
     vec3 ref;vec2 cell=vec2(mod(id,atlasGrid.x),floor(id/atlasGrid.x));
     if(campaign>.5&&kind>=5.){id+=(floor(flags/8.)-1.)*255.;cell=vec2(mod(id,32.),floor(id/32.));result=texture2D(tileAtlas,(cell+clamp(local,vec2(.04),vec2(7.96))/8.)/32.).rgb;ref=texture2D(tileColors,(cell+(floor(m.gb*255.+.5)+.5)/8.)/32.).rgb;}
     else {vec2 tc=(cell+clamp(local,vec2(.04),vec2(31.96))/32.)/atlasGrid;result=texture2D(atlas,tc).rgb;ref=texture2D(sourceColors,(cell+(floor(m.gb*255.+.5)+.5)/32.)/atlasGrid).rgb;}
     if(campaign>.5&&distance(ref,c)>.05){result=clamp(c+(result-ref)*.7,0.,1.);if(max(c.r,max(c.g,c.b))<.005&&max(ref.r,max(ref.g,ref.b))>.02)result=vec3(0.);}
    }
    // Only native river pixels move. Original banks stay at the same pixels.
    if(stage<.5&&terrainHD>.5&&!sprite&&(mod(floor(m.a*255.+.5),8.)==4.||mod(floor(m.a*255.+.5),8.)==6.)&&c.b>c.r*2.&&c.b>c.g*1.6&&q.y>100.){vec2 wuv=fract(vec2((p.x+scroll.x)/160.-time*.075*effects,p.y/60.+time*.027*effects));result=texture2D(paintedWater,wuv).rgb;}
    gl_FragColor=vec4(clamp(result,0.,1.),1.);
   }`;
  const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};this.program=gl.createProgram();gl.attachShader(this.program,compile(gl.VERTEX_SHADER,vs));gl.attachShader(this.program,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(this.program);if(!gl.getProgramParameter(this.program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(this.program));gl.useProgram(this.program);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(this.program,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  this.textures=[];for(let i=0;i<4;i++){const t=gl.createTexture();this.textures.push(t);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i>=2?gl.LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,i>=2?gl.LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(this.program,['original','metadata','atlas','paintedWater'][i]),i);if(i>=2)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i===2?atlas:water);}
  gl.uniform2f(gl.getUniformLocation(this.program,'atlasGrid'),8,16);this.ready=true;
}
/* Load the same build-time-composed canvas pixels and object graph. No atlas
 * recipe, matching priority, CHR key or runtime source-state rule changes. */
(function(){
 const fallback=UnifiedStageOneRenderer.prototype.init;
 UnifiedStageOneRenderer.prototype.init=async function(...args){
  if(!this.gl)return;
  try{
   const start=performance.now(),root='../art/v047-runtime/',g=await fetch(root+'atlas-state.json').then(r=>r.json());
   if(g.format!==1||!Array.isArray(g.nodes)||!Array.isArray(g.fields)||g.nodes.length>100000)throw Error('Invalid prepared atlas metadata');
   const values=new Array(g.nodes.length);
   await Promise.all(g.nodes.map(async(n,i)=>{
    if(n.type==='canvas'){
     if(!/^canvas-\d+\.png$/.test(n.name)||n.width>8192||n.height>8192)throw Error('Invalid prepared atlas image');
     const im=await this.load(root+n.name);if(im.width!==n.width||im.height!==n.height)throw Error('Prepared atlas dimensions changed');
     const c=document.createElement('canvas');c.width=n.width;c.height=n.height;c.getContext('2d').drawImage(im,0,0);values[i]=c;
    }else if(n.type==='image')values[i]=await this.load(n.url);
    else if(n.type==='map')values[i]=new Map();else if(n.type==='set')values[i]=new Set();
    else if(n.type==='array')values[i]=[];
    else if(n.type==='object')values[i]={};
    else if(['Uint8Array','Int8Array','Uint16Array','Int16Array','Uint32Array','Int32Array','Float32Array'].includes(n.type))values[i]=new window[n.type](n.items);
    else throw Error('Unsupported prepared atlas node');
   }));
   const get=v=>v&&typeof v==='object'?'$ref'in v?values[v.$ref]:'$undefined'in v?undefined:v:v;
   for(let i=0;i<g.nodes.length;i++){
    const n=g.nodes[i],v=values[i];if(n.type==='map')for(const[k,a]of n.items)v.set(get(k),get(a));
    else if(n.type==='set')for(const a of n.items)v.add(get(a));
    else if(n.type==='array')for(const a of n.items)v.push(get(a));
    else if(n.type==='object')for(const[k,a]of n.items){if(['__proto__','constructor','prototype'].includes(k))throw Error('Invalid graph key');v[k]=get(a);}
   }
   const state=get(g.root);if(state.stageAtlases?.length!==8||!(state.recipes instanceof Map))throw Error('Prepared atlas graph incomplete');
   Object.assign(this,state);await setupBakedBase047.call(this);
   const gl=this.gl;
   this.sourceTexture=this.extraTexture(4,'sourceColors',false);this.tileTexture=this.extraTexture(5,'tileAtlas',true);this.tileColorTexture=this.extraTexture(6,'tileColors',false);
   gl.uniform1f(gl.getUniformLocation(this.program,'campaign'),1);gl.uniform2f(gl.getUniformLocation(this.program,'atlasGrid'),16,16);
   this.activeStage=-1;this.ready=true;this.preparedAtlas={ready:true,ms:performance.now()-start,canvases:g.images.length};
  }catch(error){
   this.preparedAtlas={ready:false,fallback:true,error:String(error)};
   this.samples=[];await fallback.apply(this,args);
  }
 };
})();
