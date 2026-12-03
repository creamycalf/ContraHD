/* Stage-one identity trial. Only the distant background changes; the original
 * terrain, native camera, actors, water and mechanisms remain separate. */
class StageIdentityScenery extends CinematicScenery {
 async init(load){
  await super.init(load);
  try{this.stageOneImage=await load('../art/v028-stage-identity/stage-1-background.png');this.stageOneError=null;}
  catch(e){this.stageOneImage=null;this.stageOneError=String(e);}
 }
 hasEnvironment(stage){return stage===1?!!this.stageOneImage:!!this.image;}
 prepare(stage,...fallback){
  if(stage!==1)return super.prepare(stage,...fallback);
  if(!this.stageOneImage)return DistantScenery.prototype.prepare.call(this,stage,...fallback);
  if(this.stage===stage)return this.canvas;
  const c=this.canvas,x=c.getContext('2d'),im=this.stageOneImage;
  x.save();x.clearRect(0,0,c.width,c.height);
  // Sample only the forest/remote ridge. The painted river and near shore at
  // the bottom are excluded, so they cannot introduce a second false river.
  x.filter='saturate(0.94) brightness(0.94)';
  x.drawImage(im,0,0,im.width,Math.floor(im.height*.66),0,0,c.width,c.height);
  x.restore();this.stage=stage;return c;
 }
}
