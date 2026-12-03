/* Read-only scene projection experiment. Not a shipped gameplay renderer.
 * The native viewport remains 256x240; terrain beyond it is artwork-only.
 */
window.renderWidePreview078=function(width=1920,height=1080){
 if(level!==4||!renderAssetsReady)throw Error('This preview requires the native snow stage');
 const s=renderer.worldStages[4],ppu=nes.ppu,origin=renderer.getOrigin(s,ppu);
 const nativeWidth=240*width/height,scale=height/240;
 const out=document.createElement('canvas');out.width=width;out.height=height;const x=out.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
 const [rw,rh]=s.registration.reference,im=s.image,pack=s.packing;
 // Sample a continuous strip of actual stage artwork in world coordinates.
 // Every native unit has the same horizontal and vertical display scale.
 for(let dx=0;dx<width;dx++){
  const wx=origin.x+dx/scale,row=Math.max(0,Math.min(pack.rows-1,Math.floor(wx/pack.core)));
  const ax=wx-row*pack.core+pack.overlap;
  x.drawImage(im,ax/rw*im.width,row*240/rh*im.height,1/scale/rw*im.width,240/rh*im.height,dx,0,1,height);
 }
 const layer=document.createElement('canvas');layer.width=1024;layer.height=960;const a=layer.getContext('2d');
 actors.surface=surface;actors.turrets(a,nes);actors.enemies(a,nes,frame);actors.player(a,nes);presentation.drawHUD(a,nes,actors);
 x.drawImage(layer,0,0,256*scale,height);
 return {canvas:out,view:{width:nativeWidth,height:240,origin},equalAxisScale:scale,nativeActorsLimitedToWidth:256,interactive:false};
};
