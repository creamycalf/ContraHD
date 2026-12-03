/* Execute the actual JP projectile subroutine in an isolated 6502 context.
 * No ROM patch, no copied trajectory tables, no writes to the live NES core.
 * The optional world mode replaces viewport culling and collision queries. */
(function(root){
 'use strict';
 const fields=Array.from({length:21},(_,i)=>0x368+i*16);
 class NativeProjectile089 {
  constructor(jsnes,rom,loader){
   const bytes=new Uint8Array(rom);if(bytes[4]!==8)throw Error('Unexpected PRG layout');
   this.core=new jsnes.NES({emulateSound:false,onFrame(){},onAudioSample(){}});loader(this.core,bytes);
   this.core.mmap.load8kRomBank(12,0x8000);this.core.mmap.load8kRomBank(13,0xa000);
   const m=this.core.cpu.mem;
   if(m[0x859b]!==0xbd||m[0x859c]!==0x88||m[0x859d]!==3||m[0x880c]!==0xbd||m[0x880d]!==0xc8)throw Error('JP projectile routine signature mismatch');
  }
  capture(mem,slot){return fields.map(address=>mem[address+slot]);}
  execute(mem,slot,{world=null,x=null,y=null,centerX=null,centerY=null,terrain=null}={}){
   if(!Number.isInteger(slot)||slot<0||slot>=16)throw Error('Invalid projectile slot');
   const c=this.core.cpu,m=c.mem;for(let i=0;i<2048;i++)m[i]=mem[i];
   c.irqRequested=false;c.cyclesToHalt=0;c.REG_X=slot;c.REG_Y=0;c.REG_ACC=0;c.REG_SP=0x1ff;
   m[0x10]=slot;m[0x11]=m[0x448+slot];
   const type=m[0x388+slot]&15,indoor=m[0x40]===1,hasCenterX=type===3||type===4&&indoor,hasCenterY=type===3;
   let ox=0,oy=0;
   if(world){
    if(!Number.isFinite(x)||!Number.isFinite(y))throw Error('Invalid projectile world position');
    ox=x-128;oy=y-120;m[0x3c8+slot]=128;m[0x3b8+slot]=120;
    if(hasCenterX)m[0x478+slot]=Math.round((centerX??x)-ox)&255;if(hasCenterY)m[0x488+slot]=Math.round((centerY??y)-oy)&255;m[0x68]=0;
   }
   const sentinel=0x7f00;c.push((sentinel-1)>>8);c.push((sentinel-1)&255);c.REG_PC=0x859a;
   let steps=0,worldCulls=0,worldQueries=0;
   const returnFromCall=()=>{c.REG_PC=c.pull()+(c.pull()<<8);};
   while(c.REG_PC!==sentinel-1){
    if(++steps>10000)throw Error('Projectile routine did not return');
    const pc=c.REG_PC+1;
    if(world&&pc===0x880c){
     const wx=ox+m[0x3c8+slot],wy=oy+m[0x3b8+slot];worldCulls++;
     if(wx<world.x+5||wx>=world.x+world.width-5||wy<world.y+5||wy>=world.y+world.height-8){c.REG_PC=0x8821;continue;}
     returnFromCall();continue;
    }
    if(world&&terrain&&pc===0xdfb8){
     const code=terrain(ox+c.REG_ACC,oy+c.REG_Y);worldQueries++;c.REG_ACC=code===3?128:code??0;c.F_SIGN=c.REG_ACC>>7;c.F_ZERO=c.REG_ACC;returnFromCall();continue;
    }
    c.emulate();
   }
   return {fields:this.capture(m,slot),active:m[0x388+slot]!==0,x:ox+m[0x3c8+slot],y:oy+m[0x3b8+slot],centerX:hasCenterX?ox+m[0x478+slot]:null,centerY:hasCenterY?oy+m[0x488+slot]:null,steps,worldCulls,worldQueries};
  }
 }
 NativeProjectile089.fields=fields;root.NativeProjectile089=NativeProjectile089;
 if(typeof module!=='undefined')module.exports=NativeProjectile089;
})(globalThis);
