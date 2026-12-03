/* Sparse background leaves. No particles are game entities or modify the core. */
class GentleEnvironmentParticles extends EnvironmentParticles{
 paint(ctx,stage,time,camera,nes,surface,renderer){
  super.paint(ctx,stage,time,camera,nes);
  this.lastLeaves=[];
  if(stage!==0||nes.cpu.mem[0x2c]!==4||nes.cpu.mem[0x40]&128||!renderer.wholeStats||!surface)return;
  const ppu=nes.ppu,meta=renderer.worldMeta,origin=renderer.wholeStats.origin;
  const mod=(a,n)=>(a%n+n)%n;
  ctx.save();ctx.beginPath();ctx.rect(32,96,960,800);ctx.clip();
  for(let i=0;i<9;i++){
   const x=mod(23+i*76.7+time*(1.4+i%3*.25)-origin.x*.7+Math.sin(time*.55+i*2.1)*5,248)+4;
   const y=mod(i*31.9+time*(2.6+i%4*.4),204)+24,px=Math.floor(x),py=Math.floor(y);
   let safe=true;
   for(let yy=py-3;yy<=py+3&&safe;yy++)for(let xx=px-3;xx<=px+3;xx++){
    const index=yy*256+xx,o=index*4;
    if(xx<8||xx>=248||yy<24||yy>=222||surface.codes[index]!==0||(ppu.pixrendered[index]&255)<65||meta[o]!==255||meta[o+3]!==0){safe=false;break;}
   }
   if(!safe)continue;
   this.lastLeaves.push({x,y});
   ctx.save();ctx.translate(x*4,y*4);ctx.rotate(.6+Math.sin(time*.8+i)*1.1);
   const turn=.3+.7*Math.abs(Math.cos(time*.7+i));
   ctx.scale(turn,1);ctx.fillStyle=i%4===0?'rgba(168,148,67,.44)':'rgba(139,166,69,.48)';
   ctx.beginPath();ctx.moveTo(-3.6,0);ctx.quadraticCurveTo(0,-3,3.6,0);ctx.quadraticCurveTo(0,2,-3.6,0);ctx.fill();
   ctx.strokeStyle='rgba(203,202,122,.28)';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(-2.6,0);ctx.lineTo(2.5,0);ctx.stroke();ctx.restore();
  }
  ctx.restore();
 }
}
