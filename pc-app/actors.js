/* Presentation only. Positions, visibility, timing and collision come from ROM. */
class ActorPresenter {
 constructor(base='../art/v006-actors/') {this.base=base;this.frames={};this.ready=false;this.rig=new CharacterRig();this.reset()}
 async sheet(name,file,columns,rows,cuts,xCuts) {
  const image=new Image();image.src=this.base+file;await image.decode();const frames=[];
  for(let index=0;index<columns*rows;index++) {
   const col=index%columns,row=Math.floor(index/columns);
   const rowCuts=xCuts?.[row];
   const x0=rowCuts?Math.round(rowCuts[col]/1448*image.width):Math.round(col*image.width/columns),x1=rowCuts?Math.round(rowCuts[col+1]/1448*image.width):Math.round((col+1)*image.width/columns);
   const y0=cuts?Math.round(cuts[row]/1086*image.height):Math.round(row*image.height/rows),y1=cuts?Math.round(cuts[row+1]/1086*image.height):Math.round((row+1)*image.height/rows);
   const c=document.createElement('canvas');c.width=x1-x0;c.height=y1-y0;
   const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,x0,y0,c.width,c.height,0,0,c.width,c.height);
   const a=ctx.getImageData(0,0,c.width,c.height).data;let l=c.width,r=-1,t=c.height,b=-1;
   for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(a[(y*c.width+x)*4+3]>160){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
   if(r<l)throw Error('动作图为空: '+name+'/'+index);
   let sum=0,count=0;
   for(let y=Math.round(t+(b-t)*.55);y<=Math.round(t+(b-t)*.72);y++)for(let x=l;x<=r;x++)if(a[(y*c.width+x)*4+3]>160){sum+=x;count++}
   frames.push({image,sx:x0+l,sy:y0+t,sw:r-l+1,sh:b-t+1,hip:count?sum/count-l:(r-l)/2});
  }
  this.frames[name]=frames;return frames;
 }
 async init() {
  await Promise.all([
   this.rig.init(),this.sheet('run','bill-run-v006.png',4,3),this.sheet('special','bill-death-water-v006.png',4,3,[0,460,765,1086]),
   this.sheet('tuck','bill-tuck-v006.png',1,1),this.sheet('soldier','soldiers-v006.png',4,2),this.sheet('turret','turrets-v006.png',4,2),
   this.sheet('aim','../v007-actions/bill-aim-v007.png',4,3,null,[[0,362,724,1048,1448]]),this.sheet('enemy','../v007-actions/enemy-states-v007.png',4,2)
  ]);
  this.runScale=33/Math.max(...this.frames.run.map(s=>s.sh));this.specialScale=33/this.frames.special[0].sh;
  this.aimScale=33/this.frames.aim[0].sh;this.enemyScale=32/this.frames.enemy[0].sh;
  for(const s of this.frames.turret)s.hip=s.sw/2;this.ready=true;
 }
 reset() {this.rig?.reset();this.distance=0;this.lastX=null;this.lastCamera=0;this.jumpAge=0;this.motionFrame=0;this.enemyMotion={};this.lastDraw={};this.enemiesDrawn=[];this.turretsDrawn=[]}
 advance(nes,camera) {
  const m=nes.cpu.mem;if(!m[0x25])this.motionFrame++;
  const moving=m[0xbc]===3&&!m[0xa0]&&!m[0xa4]&&!m[0xb2]&&m[0x90]===1;
  if(this.lastX!==null&&moving){const step=Math.abs(m[0x334]-this.lastX+camera.x-this.lastCamera);if(step<6)this.distance+=step}
  this.lastX=m[0x334];this.lastCamera=camera.x;if(m[0xa0]){if(!m[0x25])this.jumpAge++}else this.jumpAge=0;
  for(let slot=0;slot<16;slot++){const x=m[0x33e+slot],old=this.enemyMotion[slot];let distance=old?.distance||0;if(old&&old.type===m[0x528+slot]){const d=Math.abs(x-old.x+camera.x-old.camera);if(d<8)distance+=d}this.enemyMotion[slot]={x,type:m[0x528+slot],camera:camera.x,distance}}
 }
 muzzle(nes){
  const m=nes.cpu.mem,aim=Math.min(9,m[0xc2]),air=Boolean(m[0xa0]),water=Boolean(m[0xb2]&&!(m[0xb2]&128));
  const ground=[[5,-27],[13,-16],[16,-5],[13,6],[16,9],[-16,9],[-13,6],[-16,-5],[-13,-16],[-5,-27]];
  const airborne=[[0,-16],[15,-15],[16,0],[15,15],[0,16],[0,16],[-15,15],[-16,0],[-15,-15],[0,-16]];
  const [dx,dy]=(air?airborne:ground)[aim];
  return {x:m[0x334]+dx,y:m[0x31a]+dy,angle:[-Math.PI/2,-Math.PI/4,0,Math.PI/4,air?Math.PI/2:0,air?Math.PI/2:Math.PI,Math.PI*.75,Math.PI,Math.PI*1.25,-Math.PI/2][aim]};
 }
 enemyPose(nes,slot) {
  const m=nes.cpu.mem,type=m[0x528+slot],routine=m[0x4b8+slot],code=m[0x30a+slot];
  if(m[0x40]!==0||!routine||!code)return null;
  if(type===5) {
   if((routine===8||routine===9)&&[0x38,0x39,0x3a].includes(code))return {sheet:'soldier',index:1,label:'air',scale:32/this.frames.soldier[4].sh};
   if(routine>=2&&routine<=4) {
    const run={59:0,60:1,61:2,63:3,62:1}[code];
    if(run!==undefined)return {sheet:'soldier',index:run,label:'run',scale:32/this.frames.soldier[4].sh};
    if(code===0x40)return {sheet:'enemy',index:0,label:'fire',scale:this.enemyScale};
    if(code===0x26)return {sheet:'enemy',index:3,label:'crouch-fire',scale:this.enemyScale};
   }
   // Observed JP hit sprites. Splashes and explosions stay native.
   if(routine>=5&&routine<=7&&code===0x27)return {sheet:'enemy',index:6,label:'hit',scale:this.enemyScale,center:true};
  }
  if(type===6) {
   if(m[0x5a8+slot]>=2)return null; // Boss-wall variants need their own art/occlusion.
   if(routine>=2&&routine<=4) {
    const poses={67:[0,'aim-horizontal'],66:[1,'aim-up'],65:[2,'aim-down'],70:[3,'kneel'],68:[4,'hidden'],69:[5,'emerge']},pose=poses[code];
    if(pose)return {sheet:'enemy',index:pose[0],label:pose[1],scale:this.enemyScale,occluded:m[0x5a8+slot]===1};
   }
   if(routine>=5&&routine<=7&&code===0x29)return {sheet:'enemy',index:6,label:'hit',scale:this.enemyScale,center:true};
  }
  return null;
 }
 eligibleEnemy(nes,slot){return this.ready&&Boolean(this.enemyPose(nes,slot))}
 hiddenEntities(nes,hd) {
  const result=new Set();if(!hd||!this.ready)return result;const m=nes.cpu.mem;
  if((m[0x40]===0||m[0x90]===1)&&ContraJP.getPlayer(nes.ppu))result.add(0);
  for(let slot=0;slot<16;slot++)if(this.eligibleEnemy(nes,slot)&&ContraJP.getEntity(nes.ppu,slot+10))result.add(slot+10);
  return result;
 }
 drawSprite(ctx,s,x,y,scale,flip=false,anchor='feet',rotate=0,flipY=false) {
  ctx.save();ctx.translate(x*4,y*4);ctx.scale(flip?-1:1,flipY?-1:1);if(rotate)ctx.rotate(rotate);ctx.imageSmoothingEnabled=true;
  const left=anchor==='center'?-s.sw/2:-s.hip,top=anchor==='center'?-s.sh/2:-s.sh;
  ctx.drawImage(s.image,s.sx,s.sy,s.sw,s.sh,left*scale*4,top*scale*4,s.sw*scale*4,s.sh*scale*4);ctx.restore();
 }
 player(ctx,nes,oldDraw,frame,effects,time) {
  const m=nes.cpu.mem,p=ContraJP.getPlayer(nes.ppu);if(!p){this.lastDraw={visible:false};return}
  if(m[0x40]!==0){this.lastDraw={visible:m[0x90]===1,label:'indoor'};oldDraw();return}
  const death=m[0x90]===2||Boolean(m[0xb4]&1),water=Boolean(m[0xb2]),jump=Boolean(m[0xa0]),fall=Boolean(m[0xa4]);
  const feet=m[0x31a]+17,aim=m[0xc2],left=aim>=5&&aim<=9;
  if(death) {
   const index=Math.min(7,Math.floor(m[0xd2]/4)),flip=Boolean(m[0xb4]&2);
   this.drawSprite(ctx,this.frames.special[index],p.centerX,p.y+p.h/2,this.specialScale,flip,'center');
   this.lastDraw={visible:true,label:'death',index,flip,headDirection:flip?'right':'left',x:p.centerX,y:p.bottom};return;
  }
  if(water&&(!(m[0xb2]&128)||p.h<=22)) {
   // Aiming cannot move the waterline: use the original body position.
   const surface=this.surface?.waterLine(p.centerX,feet)??m[0x31a]+2,submerged=m[0xbc]===2;
   if(!submerged) {
    ctx.save();ctx.beginPath();ctx.rect(0,0,1024,surface*4);ctx.clip();
    const muzzle=this.muzzle(nes);this.rig.draw(ctx,'bill',{x:p.centerX,feet,left,water:true,muzzle,angle:muzzle.angle,time:this.motionFrame});
    ctx.restore();
   }
   if(effects){ctx.save();ctx.strokeStyle=submerged?'#c2e3df66':'#c2e3dfaa';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.centerX*4,surface*4,(9+Math.sin(time*5))*4,2.5,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
   this.lastDraw={visible:!submerged,label:submerged?'submerged':(m[0xb2]&128)?'water-exit':'water',aim,waterState:m[0xb2],surface,x:p.centerX,y:surface};return;
  }
  let label,index,scale=this.aimScale,y=feet,center=false;
  if(jump||fall){label='air-aim';index=[0,9].includes(aim)?2:[1,8].includes(aim)?9:[3,6].includes(aim)?10:[4,5].includes(aim)?11:8;y=feet-4}
  else if(m[0xbc]===2){label='prone';index=3;scale=11/this.frames.aim[3].sh;y=feet-5.5;center=true;this.contact(ctx,p.centerX,feet,11)}
  else if(m[0xbc]===3&&[1,8].includes(aim)){label='run-aim';index=4+Math.floor(this.distance/8)%4;this.contact(ctx,p.centerX,feet)}
  else if(m[0xbc]===3&&[2,7].includes(aim)){label='run';index=Math.floor(this.distance/32*12)%12;scale=this.runScale;this.contact(ctx,p.centerX,feet)}
  else{label='idle';index=[0,9].includes(aim)?2:[1,8].includes(aim)?1:0;this.contact(ctx,p.centerX,feet)}
  const muzzle=this.muzzle(nes),moving=label==='run'||label==='run-aim';
  if(label==='prone'){
   // Keep the authored prone anatomy; its gun tip is (1434,204) in the source.
   const s=this.frames.aim[3],size=16/s.sh;ctx.save();ctx.translate(muzzle.x*4,muzzle.y*4);ctx.scale(left?-4:4,4);ctx.imageSmoothingEnabled=true;ctx.drawImage(s.image,s.sx,s.sy,s.sw,s.sh,(s.sx-1434)*size,(s.sy-204)*size,s.sw*size,s.sh*size);ctx.restore();
  }else this.rig.draw(ctx,'bill',{x:p.centerX,feet,left,distance:this.distance,moving,air:jump||fall,muzzle,angle:muzzle.angle,time:this.motionFrame});
  this.lastDraw={visible:true,label,index,aim,flip:left,feet,x:p.centerX,y,grounded:!jump&&!fall,scale,articulated:label!=='prone',phase:this.distance/24,muzzle};
 }
 contact(ctx,x,y,width=6){ctx.save();ctx.fillStyle='#06110c55';ctx.beginPath();ctx.ellipse(x*4,(y-.2)*4,width*4,1.1*4,0,0,Math.PI*2);ctx.fill();ctx.restore()}
 enemies(ctx,nes) {
  this.enemiesDrawn=[];const m=nes.cpu.mem;
  for(let slot=0;slot<16;slot++) {
   const pose=this.enemyPose(nes,slot);if(!pose)continue;const p=ContraJP.getEntity(nes.ppu,slot+10);if(!p)continue;
   const flip=!(m[0x358+slot]&64),y=pose.center?p.y+p.h/2:pose.occluded?m[0x324+slot]+12:p.bottom;
   ctx.save();this.surface?.clipActor(ctx,p.centerX,y);if(pose.occluded){ctx.beginPath();ctx.rect(0,0,1024,p.bottom*4);ctx.clip()}
   if(pose.label==='run'||pose.label==='air'){
    const feet=m[0x324+slot]+17,air=pose.label==='air',left=!flip,muzzle={x:p.centerX+(left?-16:16),y:air?m[0x324+slot]:feet-22};this.rig.draw(ctx,'enemy',{x:p.centerX,feet,left,distance:this.enemyMotion[slot]?.distance||0,moving:!air,air,muzzle,angle:left?Math.PI:0,time:this.motionFrame,key:'enemy'+slot});
   }else this.drawSprite(ctx,this.frames[pose.sheet][pose.index],p.centerX,y,pose.scale,flip,pose.center?'center':'feet');
   ctx.restore();
   this.enemiesDrawn.push({slot,type:m[0x528+slot],routine:m[0x4b8+slot],code:m[0x30a+slot],...pose,flip,x:p.centerX,y});
  }
 }
 turrets(ctx,nes) {
  this.turretsDrawn=[];const m=nes.cpu.mem;if(m[0x40]!==0||![0,2].includes(m[0x30]))return;
  for(let slot=0;slot<16;slot++) {
   const type=m[0x528+slot],routine=m[0x4b8+slot],phase=m[0x568+slot],aim=m[0x5b8+slot];if(![4,7].includes(type))continue;
   const x=m[0x33e+slot],y=m[0x324+slot];if(x<0||x>255||y<32||y>239)continue;
   let index,flip=false,flipY=false,label;
   if(type===4) {
    if(routine===3&&phase>=1){index=phase<2?4:5;label='opening'}
    else if(routine===4||routine===5){label='aim';const direction=aim%12;flip=direction===0||direction===1||direction===2||direction>=10;flipY=direction>=1&&direction<=5;index=(direction===0||direction===6)?5:(direction===3||direction===9)?7:6}
    // Closing/destruction retain original background updates, without a ghost gun.
   }else{
    if(routine===3&&phase>=2){index=phase===2?1:2;label='opening'}
    else if(routine===4){index=aim===6?2:3;label='aim'}
    else if(routine===5&&phase>=1){index=phase===1?0:1;label='retracting'}
   }
   if(index===undefined)continue;const s=this.frames.turret[index];
   const scale=32/s.sw,anchorY=type===7?y+16-s.sh*scale/2:y;
   this.drawSprite(ctx,s,x,anchorY,scale,flip,'center',0,flipY);
   this.turretsDrawn.push({slot,type,routine,phase,aim,index,label,flip,flipY,x,y});
  }
 }
}
