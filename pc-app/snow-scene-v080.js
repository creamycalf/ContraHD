/* Authored snow materials, sampled at 4 pixels/native unit. Read-only terrain. */
class SceneRenderer080 extends SceneRenderer075 {
 async init(){
  await super.init();
  const limit=this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE),suffix=limit<5760?'-2x':'';
  const root='../art/v080-snow-scene/',[clean,far]=await Promise.all([this.load(root+'stage-5-native-clean'+suffix+'.webp'),this.load(root+'stage-5-native-far'+suffix+'.webp')]);
  this.snowOriginal062=clean;this.snowComposed062=far;this.worldStages[4].image=far;
  this.boundPainting=null;this.detailBoundTarget=null;
  this.snowHD080={ready:true,atlas:[far.width,far.height],maxTextureSize:limit,nativeGeometryUnchanged:true};
 }
}
