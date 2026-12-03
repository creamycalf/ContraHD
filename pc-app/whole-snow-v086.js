/* Whole snow art belongs to both presentation paths. Optional far effects
 * must never switch the terrain back to the rejected material collage. */
class SceneRenderer086 extends SceneRenderer084 {
 async init(){
  await super.init();
  this.snowOriginal062=this.snowComposed062;
  this.detailBoundTarget=null;
  this.wholeSnow086={ready:true,consistentPaintingAcrossSettings:true,optionalFarEffects:true,bakedVistaPartOfPainting:true};
 }
}
