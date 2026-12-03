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
