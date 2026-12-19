/* Read-only projection of this ROM's collision map into screen coordinates. */
class WorldSurface {
 constructor(){this.codes=new Uint8Array(256*240);this.edges=new Uint8Array(256*240);this.tops=new Uint8Array(256).fill(240);this.lastKey=null;this.waterColumns=Array.from({length:256},()=>[])}
 codeAt(mem,x,y){
  if(x<0||x>255||y<0||y>=224||mem[0x40]!==0)return 0;
  // Port of bg_collision_logic; its $f0 nametable wrap includes ADC carry.
  let sy=y+mem[0xfc];if(sy>=240)sy+=16;
  const sx=x+mem[0xfd],table=(mem[0xff]&1)^(sx>=256?1:0);
  const offset=((sy&255)>>2&60)|((sx&255)>>6)|(table*64),shift=6-(((sx&255)>>4&3)*2);
  return mem[0x680+offset]>>shift&3;
 }
 update(nes){
  const m=nes.cpu.mem,seen=this.seen149??=new Uint8Array(132).fill(255),old=this.ready149;
  // The projection only depends on the scroll registers and the ROM's packed
  // collision page; a standing camera keeps the previous result.
  let same=old===m;
  const state=[m[0xfc],m[0xfd],m[0xff]&1,m[0x40]];
  for(let i=0;i<4;i++)if(seen[i]!==state[i]){seen[i]=state[i];same=false;}
  for(let i=0;i<128;i++)if(seen[i+4]!==m[0x680+i]){seen[i+4]=m[0x680+i];same=false;}
  if(same)return;
  this.ready149=m;
  const codes=this.codes,edges=this.edges,tops=this.tops,water=this.waterColumns=Array.from({length:256},()=>[]);
  edges.fill(0);tops.fill(240);let group=-1;
  for(let y=0;y<240;y++){
   // Collision cells are 16 px squares, so only their first visible row can
   // differ from the row above.
   let sy=y+m[0xfc];if(sy>=240)sy+=16;
   const next=y>=224?-2:sy>>4,at=y*256;
   if(next===group){codes.copyWithin(at,at-256,at);continue;}
   group=next;
   for(let x=0;x<256;){
    const code=this.codeAt(m,x,y),end=Math.min(256,x+16-((x+m[0xfd])&15));
    codes.fill(code,at+x,at+end);x=end;
   }
   if(y<32)continue;
   for(let x=0;x<256;x++){
    const code=codes[at+x],previous=codes[at+x-256];
    if((code===1||code===3)&&previous!==1&&previous!==3){const edge=y+4;tops[x]=Math.min(tops[x],edge);for(let dy=0;dy<7&&edge+dy<240;dy++)edges[(edge+dy)*256+x]=dy<2?255:dy<4?180:80;}
    if(code===2&&previous!==2)water[x].push(y+6);
   }
  }
 }
 waterLine(x,feet){
  const columns=this.waterColumns[Math.max(0,Math.min(255,Math.round(x)))];
  return columns?.find(y=>feet>=y-5)??null;
 }
 clipActor(ctx,x,feet){const line=this.waterLine(x,feet);if(line!==null){ctx.beginPath();ctx.rect(0,0,1024,line*4);ctx.clip()}return line}
 foreground(ctx,nes,actor,effects,time){
  if(!actor.visible&&actor.label!=='submerged')return;
  const x=nes.cpu.mem[0x334],feet=nes.cpu.mem[0x31a]+17,line=this.waterLine(x,feet);if(line===null)return;
  ctx.save();ctx.beginPath();ctx.rect(0,(line-1)*4,1024,12);ctx.clip();ctx.strokeStyle='#b7e6e2bb';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.ellipse(x*4,line*4,(9+(effects?Math.sin(time*5):0))*4,4,0,0,Math.PI*2);ctx.stroke();ctx.restore();
 }
}
