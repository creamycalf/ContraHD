/* Optional side scenery for native-aspect stages. Pure presentation; no core writes. */
(()=>{
 const colors={1:['#081323','#294457','#658ca3'],2:['#071b22','#224951','#71a6ac'],3:['#210e17','#57323b','#a06b65']};
 window.drawProjectionSides=(ctx,width,height,stage)=>{
  const enabled=window.campaign059?.profile?.settings?.projectionSides??!!window.CONTRA_WIDE_LAYOUT_DEFAULT;
  const palette=colors[stage],side=(width-1024)/2;
  window.projectionSidesAudit={stage:stage+1,enabled,drawn:false,nativeRect:{x:Math.max(0,side),y:0,width:Math.min(width,1024),height}};
  if(!enabled||!palette||side<=0)return;
  ctx.save();
  // Draw in clipped gutters only. The live game image is never sampled or stretched.
  ctx.beginPath();ctx.rect(0,0,side,height);ctx.rect(width-side,0,side,height);ctx.clip();
  ctx.fillStyle=palette[0];ctx.fillRect(0,0,width,height);
  for(const mirrored of [false,true]){
   ctx.save();if(mirrored){ctx.translate(width,0);ctx.scale(-1,1);}
   const g=ctx.createLinearGradient(0,0,side,0);g.addColorStop(0,palette[1]);g.addColorStop(1,palette[0]);ctx.fillStyle=g;ctx.fillRect(0,0,side,height);
   ctx.strokeStyle=palette[2];ctx.globalAlpha=.24;ctx.lineWidth=2;
   if(stage===2){
    for(let y=-48;y<height;y+=96){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(side*.45,y+32);ctx.lineTo(side*.78,y+80);ctx.stroke();}
    ctx.globalAlpha=.08;ctx.fillStyle=palette[2];for(let x=10;x<side*.7;x+=23)ctx.fillRect(x,0,3,height);
   }else{
    ctx.strokeRect(12,16,Math.max(0,side-28),height-32);
    for(let y=48;y<height;y+=96){ctx.strokeRect(20,y,Math.max(0,side-44),60);ctx.fillStyle=palette[2];ctx.fillRect(24,y+4,3,3);}
   }
   ctx.restore();
  }
  ctx.restore();window.projectionSidesAudit.drawn=true;
 };
 campaignReady059.then(()=>{
  const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.id='projection-sides';input.checked=campaign059.profile.settings.projectionSides??!!window.CONTRA_WIDE_LAYOUT_DEFAULT;
  label.append(input,document.createTextNode(' 基地与瀑布侧边装饰（候选）'));$('settings-menu').querySelector('.settings').append(label);
  input.onchange=()=>{campaign059.profile.settings.projectionSides=input.checked;campaign059.persist(false);paint();};
 });
})();
