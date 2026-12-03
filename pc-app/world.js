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
  const m=nes.cpu.mem;this.waterColumns=Array.from({length:256},()=>[]);this.edges.fill(0);this.tops.fill(240);
  for(let x=0;x<256;x++){
   let previous=0;
   for(let y=0;y<240;y++){
    const code=this.codeAt(m,x,y);this.codes[y*256+x]=code;
    if(y>=32&&(code===1||code===3)&&previous!==1&&previous!==3){const edge=y+4;this.tops[x]=Math.min(this.tops[x],edge);for(let dy=0;dy<7&&edge+dy<240;dy++)this.edges[(edge+dy)*256+x]=dy<2?255:dy<4?180:80}
    if(y>=32&&code===2&&previous!==2)this.waterColumns[x].push(y+6);
    previous=code;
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
