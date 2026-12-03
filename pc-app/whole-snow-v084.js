class SceneRenderer084 extends SceneRenderer083 {
 async init(){
  await super.init();const image=await this.load('../art/v084-whole-snow/stage-5-whole.webp');
  this.snowComposed062=image;this.worldStages[4].image=image;this.boundPainting=null;
  this.wholeSnow084={ready:true,painting:[image.width,image.height],nativeGeometryUnchanged:true};
 }
}
