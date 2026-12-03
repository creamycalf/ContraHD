/* Cancelled by user 2026-11-29. Historical study only; do not ship or enable. */
/* Opt-in study only. Independent anchored leaf geometry; no painting UV changes,
 * no terrain edits, and no native-state writes. Not loaded by the shipped game. */
window.AnchoredFoliagePreview061=class {
 constructor(){this.enabled=true;this.anchors=new Map();this.stats={};}
 paint(ctx,stage,time,camera,nes,surface,renderer){
  const started=performance.now();this.stats={enabled:false,fronds:0,leaflets:0,sourceUVDisplacement:0,nativeWrites:0};
  if(!this.enabled||stage!==0||!renderer.weatherEnabled||!renderer.cinematicEnabled||!renderer.wholeStats||nes.cpu.mem[0x2c]!==4)return;
  const o=renderer.wholeStats.origin;if(o.x>1800)return;time=renderer.presentationTime??time;
  let rgba=null;
  const safe=(x,y)=>{x=Math.floor(x);y=Math.floor(y);if(x<4||x>251||y<30||y>130)return false;const i=y*256+x;return renderer.worldMeta[i*4]===255&&renderer.worldMeta[i*4+2]<3&&![1,3].includes(surface.codes[i])&&!surface.edges[i]&&y<(surface.tops[x]??240)-12;};
  for(let k=Math.floor(o.x/34)-1;k<=Math.ceil((o.x+256)/34);k++){
   const key='1/'+k;let a=this.anchors.get(key);
   if(!a){
    const gx=k*34+17-o.x;if(gx<15||gx>240)continue;rgba??=ctx.getImageData(0,0,1024,960).data;let best=null;
    for(let y=77;y<111;y+=2)for(let dx=-10;dx<=10;dx+=2){const x=gx+dx;if(!safe(x,y))continue;const i=(Math.floor(y*4)*1024+Math.floor(x*4))*4,r=rgba[i],g=rgba[i+1],b=rgba[i+2],score=g-Math.max(r,b)*.85;
     if(g>48&&g<175&&score>21&&(!best||score>best.score))best={x,y,r,g,b,score};}
    if(!best){this.anchors.set(key,{skip:true});continue;}a={wx:best.x+o.x,wy:best.y+o.y,r:best.r,g:best.g,b:best.b,phase:k*2.37};this.anchors.set(key,a);
   }
   if(a.skip)continue;const px=a.wx-o.x,py=a.wy-o.y;if(!safe(px,py))continue;
   for(const side of [-1,1]){
    const length=7.5+(k%3+3)%3*1.3,phase=a.phase+side*.5,base=side<0?2.9:.24;
    const theta=base+Math.sin(time*1.05+phase)*.11+Math.sin(time*2.25+phase*1.7)*.025;
    const point=u=>({x:px+Math.cos(theta)*length*u,y:py+Math.sin(theta)*length*u+1.5*u*u+Math.sin(time*1.05+phase+.5)*u*u*.65});
    const tip=point(1);if(!safe(tip.x,tip.y+3))continue;
    a.sprites??=new Map();const sk=String(length);let sprite=a.sprites.get(sk);
    if(!sprite){sprite=document.createElement('canvas');sprite.width=72;sprite.height=52;const x=sprite.getContext('2d');x.translate(12,24);x.scale(4,4);x.lineCap='round';x.lineWidth=.18;x.strokeStyle=`rgba(${Math.round(a.r*.58)},${Math.round(a.g*.67)},${Math.round(a.b*.58)},.80)`;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(length*.5,-.5,length,1.5);x.stroke();
     for(let j=1;j<=9;j++)for(const sign of [-1,1]){const u=j/10,p={x:length*u,y:1.5*u*u},s=Math.sin(u*Math.PI)*1.4+.4,angle=sign*(.68+.28*u),ex=p.x+Math.cos(angle)*s,ey=p.y+Math.sin(angle)*s+.5;
      const grad=x.createLinearGradient(p.x,p.y,ex,ey);grad.addColorStop(0,`rgba(${a.r*.36|0},${a.g*.48|0},${a.b*.38|0},.94)`);grad.addColorStop(.45,`rgba(${a.r*.74|0},${a.g*.86|0},${a.b*.65|0},.94)`);grad.addColorStop(1,`rgba(${a.r*.42|0},${a.g*.53|0},${a.b*.42|0},.80)`);x.fillStyle=grad;const nx=-Math.sin(angle)*.28,ny=Math.cos(angle)*.28;x.beginPath();x.moveTo(p.x,p.y);x.quadraticCurveTo((p.x+ex)*.5+nx,(p.y+ey)*.5+ny,ex,ey);x.quadraticCurveTo((p.x+ex)*.5-nx,(p.y+ey)*.5-ny,p.x,p.y);x.fill();}
     a.sprites.set(sk,sprite);
    }
    ctx.save();ctx.translate(px*4,py*4);ctx.rotate(theta);ctx.drawImage(sprite,-12,-24);ctx.restore();this.stats.fronds++;this.stats.leaflets+=18;
   }
  }
  this.stats.enabled=true;this.stats.nativeClock=time;this.stats.ms=performance.now()-started;
 }
};
