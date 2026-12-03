/* Continuous articulated presentation. All coordinates are NES screen pixels.
 * Original PNGs are sampled intact; the ROM remains the authority for movement. */
class CharacterRig {
 constructor(){this.images={};this.ready=false;this.poses=new Map()}
 reset(){this.poses.clear()}
 async init(){await Promise.all(['bill','enemy'].map(async name=>{const im=new Image();im.src=`../art/v008-feedback/${name}-rig-v008.png`;await im.decode();this.images[name]=im}));this.ready=true}
 part(ctx,im,rect,pivot,x,y,scale,angle=0){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.drawImage(im,...rect,(rect[0]-pivot[0])*scale,(rect[1]-pivot[1])*scale,rect[2]*scale,rect[3]*scale);ctx.restore()}
 segment(ctx,im,rect,a,b,start,end){const source=Math.atan2(b[1]-a[1],b[0]-a[0]),angle=Math.atan2(end.y-start.y,end.x-start.x)-source;this.part(ctx,im,rect,a,start.x,start.y,Math.hypot(end.x-start.x,end.y-start.y)/Math.hypot(b[0]-a[0],b[1]-a[1]),angle)}
 leg(ctx,im,kind,far,hip,foot){
  const dx=foot.x-hip.x,dy=foot.y-hip.y,d=Math.min(14.9,Math.hypot(dx,dy)),l1=7.4,l2=8;
  const along=(l1*l1-l2*l2+d*d)/(2*d),bend=Math.sqrt(Math.max(0,l1*l1-along*along));
  const ux=dx/Math.hypot(dx,dy),uy=dy/Math.hypot(dx,dy),knee={x:hip.x+ux*along+uy*bend,y:hip.y+uy*along-ux*bend};
  const bill=kind==='bill';
  ctx.save();if(far)ctx.filter='brightness(0.70)';
  this.segment(ctx,im,far?[128,498,199,344]:[997,48,215,360],far?[245,535]:[1100,94],far?[200,806]:[1110,365],hip,knee);
  this.segment(ctx,im,far?[540,482,240,383]:[1431,45,234,369],far?[615,535]:[1515,93],far?[634,bill?777:785]:[1525,bill?329:340],knee,foot);
  ctx.restore();
 }
 draw(ctx,kind,{x,feet,left=false,distance=0,moving=false,air=false,prone=false,water=false,muzzle,angle=0,time=0,key=kind}){
  if(!this.ready)return false;const im=this.images[kind],bill=kind==='bill';
  ctx.save();ctx.translate(x*4,feet*4);ctx.scale(left?-4:4,4);ctx.imageSmoothingEnabled=true;
  const dir=left?-1:1,localMuzzle={x:(muzzle.x-x)*dir,y:muzzle.y-feet};
  const localAngle=left?Math.PI-angle:angle;
  const phase=distance/24,breath=moving||air||prone||water?0:Math.sin(time*.075)*.16;
  let hip={x:prone?-7:0,y:prone?-4:air?-9:-17+breath};
  if(moving&&!air)hip.y-=Math.cos(phase*Math.PI*4)*.25;
  const step=(offset)=>{let t=((phase+offset)%1+1)%1;return t<.58?{x:5-t/.58*10,y:-2.4}:{x:-5+(t-.58)/.42*10,y:-2.4-Math.sin((t-.58)/.42*Math.PI)*5}};
  let far=moving?step(.5):{x:-2.8,y:-2.4},near=moving?step(0):{x:3,y:-2.4};
  if(air){far={x:-5,y:-5};near={x:5,y:-7}}
  if(prone){far={x:-19,y:-2.6};near={x:-17,y:-2.4}}
  const leanTarget=prone?1.25:air?-.12:moving?-.07:0,previous=this.poses.get(key);
  let lean=leanTarget;
  if(previous&&previous.time===time){({hip,far,near,lean}=previous)}
  else {if(previous&&time-previous.time<3){const blend=(a,b)=>({x:a.x+(b.x-a.x)*.4,y:a.y+(b.y-a.y)*.4});hip=blend(previous.hip,hip);far=blend(previous.far,far);near=blend(previous.near,near);lean=previous.lean+(leanTarget-previous.lean)*.4}this.poses.set(key,{hip,far,near,lean,time})}
  this.leg(ctx,im,kind,true,{x:hip.x-1,y:hip.y},far);
  this.part(ctx,im,bill?[950,575,290,195]:[962,575,278,220],bill?[1100,626]:[1100,632],hip.x,hip.y,.025);
  this.leg(ctx,im,kind,false,{x:hip.x+1,y:hip.y},near);
  if(prone&&bill){
   this.part(ctx,im,[77,190,280,217],[246,383],hip.x,hip.y,.047,lean);
   this.part(ctx,im,[77,42,280,151],[255,189],hip.x+11,hip.y-3,.037);
  }else this.part(ctx,im,bill?[77,42,280,365]:[104,40,233,385],bill?[246,383]:[205,390],hip.x,hip.y,.047,lean);
  // Place the gun's actual muzzle on the ROM spawn point, not on an art bbox.
  const sourceShoulder=bill?[513,207]:[500,193],sourceMuzzle=bill?[870,222]:[869,204];
  const armAngle=localAngle-Math.atan2(sourceMuzzle[1]-sourceShoulder[1],sourceMuzzle[0]-sourceShoulder[0]),s=.047;
  const vx=(sourceMuzzle[0]-sourceShoulder[0])*s,vy=(sourceMuzzle[1]-sourceShoulder[1])*s;
  const shoulder={x:localMuzzle.x-(vx*Math.cos(armAngle)-vy*Math.sin(armAngle)),y:localMuzzle.y-(vx*Math.sin(armAngle)+vy*Math.cos(armAngle))};
  this.part(ctx,im,[447,140,435,201],sourceShoulder,shoulder.x,shoulder.y,s,armAngle);
  ctx.restore();return true;
 }
}
