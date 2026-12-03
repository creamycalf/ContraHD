/* Stage-three material candidate; exact native collision masks, no core writes. */
(()=>{
 const p=SceneRenderer086.prototype,decorate=p.decorateWholeFragment,bind=p.bindWholeExtras;
 p.decorateWholeFragment=function(source){return decorate.call(this,source).replace('uniform float snowMaskEnabled;','uniform float rockMaterialEnabled;uniform sampler2D rockMaterial;uniform float snowMaskEnabled;').replace('   gl_FragColor=vec4(art,1.);',`
 if(rockMaterialEnabled>.5&&sceneStage==3.&&cat<3.){
  float solid=texture2D(registration,(q+.5)/vec2(256.,240.)).b;
  if(solid>.99){vec3 stone=texture2D(rockMaterial,fract((origin+p)/64.)).rgb;float light=clamp(dot(art,vec3(.2126,.7152,.0722))*2.+.45,.55,1.35);art=stone*light*min(globalFade,fade);}
 }
 gl_FragColor=vec4(art,1.);`);};
 p.loadRockMaterial=async function(){if(this.rockMaterialData)return this.rockMaterialData;const image=await this.load('../art/waterfall-rock-candidate/rock-0.png'),gl=this.gl,active=gl.getParameter(gl.ACTIVE_TEXTURE),prior=gl.getParameter(gl.TEXTURE_BINDING_2D),texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.bindTexture(gl.TEXTURE_2D,prior);gl.activeTexture(active);return this.rockMaterialData={texture,pixels:[image.width,image.height],density:Math.min(image.width,image.height)/64};};
 p.bindWholeExtras=function(ppu,s,boss,origin,...args){bind.call(this,ppu,s,boss,origin,...args);const gl=this.gl,u=n=>gl.getUniformLocation(this.wholeProgram,n),enabled=!!(this.rockMaterialData&&window.campaign059?.profile?.settings?.rockMaterial&&s.stage===3&&!boss);gl.uniform1f(u('rockMaterialEnabled'),enabled?1:0);gl.uniform1i(u('rockMaterial'),7);let count=0;
  if(enabled){const surface=args[3],data=this.environmentData;
   for(let i=0;i<256*240;i++){const solid=[1,3].includes(surface.codes[i]);data[i*4+2]=solid?255:0;if(solid)count++;}
   const active=gl.getParameter(gl.ACTIVE_TEXTURE);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,this.wholeTextures[3]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,240,0,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,this.rockMaterialData.texture);gl.activeTexture(active);
  }this.rockMaterialAudit={enabled,pixels:count,density:this.rockMaterialData?.density};
 };
 window.installRockMaterialOption=()=>campaignReady059.then(()=>{const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.id='rock-material';input.checked=!!campaign059.profile.settings.rockMaterial;label.append(input,document.createTextNode(' 瀑布岩石遮罩材质（候选）'));$('settings-menu').querySelector('.settings').append(label);const change=async()=>{try{if(input.checked)await renderer.loadRockMaterial();campaign059.profile.settings.rockMaterial=input.checked;campaign059.persist(false);paint();}catch(e){input.checked=false;toast(e.message);}};input.onchange=change;if(input.checked)change();});
})();
