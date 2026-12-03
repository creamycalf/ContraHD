/* Native HUD and Japanese-ROM snowfall: exact source OAM drives positions,
 * count, visibility and timing. No independent entity animation is created. */
class CampaignPresentation extends StageOnePresentation {
 async init(){await super.init();this.snowSignature=await fetch('../art/v018-worlds/reference/snow-signature.json').then(r=>r.json());}
 findHUD(nes){
  if(!this.ready||nes.cpu.mem[0x18]!==5||nes.mmap.toJSON().jpChrBanks[0]!==1)return [];
  const ppu=nes.ppu;if(!ppu.f_spriteSize)return [];const a=ppu.spriteMem,parts=[],base=(this.signature.tile&1)*256+(this.signature.tile&254),mask=[];
  for(let y=0;y<16;y++)for(let x=0;x<8;x++)mask.push(ppu.ptTile[base+(y>>3)].pix[(y&7)*8+x]?1:0);if(this.hash(mask)!==this.signature.binaryHash)return [];
  for(let i=0;i<64;i++){const o=i*4,y=a[o]+1;if(ppu.entityOwners[i]===-1&&a[o+1]===this.signature.tile&&y>=8&&y<32&&a[o+3]>=8&&a[o+3]<248)parts.push({oam:i,x:a[o+3],y,tile:a[o+1],attr:a[o+2]});}return parts;
 }
 snowParts(nes){
  const p=nes.ppu,s=this.snowSignature;if(!s||nes.cpu.mem[0x30]!==s.stage||nes.cpu.mem[0x18]!==5||!p.f_spriteSize)return [];
  const base=(s.tile&1)*256+(s.tile&254);if(s.hashes.some((h,k)=>this.hash(p.ptTile[base+k].pix)!==h))return [];
  const parts=[];for(let i=0;i<64;i++){const o=i*4,a=p.spriteMem;if(p.entityOwners[i]===-1&&a[o+1]===s.tile&&a[o]<239)parts.push({oam:i,x:a[o+3],y:a[o]+1,tile:s.tile,attr:a[o+2]});}return parts;
 }
 hiddenIndices(nes){return new Set([...this.hudParts(nes),...this.snowParts(nes)].map(s=>s.oam));}
 drawHUD(ctx,nes,actors){
  super.drawHUD(ctx,nes,actors);const snow=this.snowParts(nes);this.last.snow=snow.length;
  for(const s of snow){ctx.save();actors.clipRaster(ctx,nes.ppu,{x:s.x,y:s.y,w:8,h:16,bottom:s.y+16,parts:[s]});ctx.translate((s.x+3.5)*4,(s.y+3.5)*4);const palette=nes.ppu.sprPalette.slice((s.attr&3)*4,(s.attr&3)*4+4);if(!palette.slice(1).some(Boolean)){ctx.restore();continue;}
   const g=ctx.createRadialGradient(0,0,.2,0,0,5);g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#deefff');g.addColorStop(1,'#79b4d900');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#d9edff';ctx.lineWidth=.65;for(let j=0;j<3;j++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(3,0);ctx.stroke();}ctx.restore();
  }
 }
}
