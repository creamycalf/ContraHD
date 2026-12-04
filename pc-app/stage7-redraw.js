/* B structural redraw test block; source game geometry and art stay intact. */
(()=>{
 const proto=SceneRenderer086.prototype,draw=proto.draw;
 proto.loadStage7Redraw=async function(){
  if(this.stage7Redraw?.image)return this.stage7Redraw;
  const image=await this.load('../art/structure-redraw/stage-7/stage-7-structural-test.webp');
  if(Math.max(image.width,image.height)>this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE))throw Error('设备纹理上限不足，保留v075画面');
  return this.stage7Redraw={image,original:this.worldStages[6].image,partial:true};
 };
 proto.draw=function(...args){
  const data=this.stage7Redraw,s=this.worldStages?.[6],enabled=!!(data?.image&&window.campaign059?.profile?.settings?.stage7Redraw);
  if(data&&s){const image=enabled?data.image:data.original;if(s.image!==image){s.image=image;this.boundPainting=null;this.detailBoundTarget=null;}}
  this.stage7RedrawAudit={enabled,partial:true};return draw.apply(this,args);
 };
 campaignReady059.then(()=>{const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.id='stage7-redraw';input.checked=!!campaign059.profile.settings.stage7Redraw;label.append(input,document.createTextNode(' 机库保结构重绘试块（候选）'));$('settings-menu').querySelector('.settings').append(label);const change=async()=>{try{if(input.checked)await renderer.loadStage7Redraw();campaign059.profile.settings.stage7Redraw=input.checked;campaign059.persist(false);paint();}catch(e){input.checked=false;campaign059.profile.settings.stage7Redraw=false;toast(e.message);}};input.onchange=change;if(input.checked)Promise.resolve(window.hdReady).then(change);});
})();
