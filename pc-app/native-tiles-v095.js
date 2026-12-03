/* Execute only the ROM graphics writer in a private CPU. Its queue output is
 * decoded into world tiles; no private RAM image is copied to the live core. */
(function(root){
 'use strict';
 class NativeTiles095 {
  constructor(jsnes,rom,loader){
   const bytes=new Uint8Array(rom);this.core=new jsnes.NES({emulateSound:false,onFrame(){}});loader(this.core,bytes);this.banks=new Map();
   for(let bank=0;bank<bytes[4]*2;bank++)this.banks.set(Array.from(bytes.subarray(16+bank*8192,16+bank*8192+64)).join(','),bank);
   if(this.core.cpu.mem[0xf9e4]!==0x85||this.core.cpu.mem[0xf9e5]!==0xf3)throw Error('JP graphics writer signature mismatch');
  }
  execute(source,entry,{worldOffset=null,bufferOffset=null}={}){
   if(![0xf9e4,0xf9f7,0xe989,0xe98b,0xe98c].includes(entry))throw Error('Unsupported graphics writer');
   const c=this.core.cpu,m=c.mem;
   for(const address of [0x8000,0xa000]){const key=Array.from(source.mem.slice(address,address+64)).join(','),bank=this.banks.get(key);if(bank===undefined)throw Error('Unknown live graphics PRG bank');this.core.mmap.load8kRomBank(bank,address);}
   for(let i=0;i<2048;i++)m[i]=source.mem[i];
   for(const name of ['REG_ACC','REG_X','REG_Y','F_CARRY','F_DECIMAL','F_INTERRUPT','F_OVERFLOW','F_SIGN','F_ZERO','F_NOTUSED'])c[name]=source[name];
   if(worldOffset!==null){m[0xfd]=((worldOffset%256)+256)%256;m[0xfc]=0;m[0xff]=(m[0xff]&~1)|((Math.floor(worldOffset/256)%2+2)%2);}
   if(bufferOffset!==null)m[0x21]=bufferOffset;
   const start=m[0x21];c.REG_SP=0x1ff;c.irqRequested=false;c.cyclesToHalt=0;c.push(0x7e);c.push(0xff);c.REG_PC=entry-1;
   let steps=0;while(c.REG_PC!==0x7eff){if(++steps>50000)throw Error('Graphics writer did not return');c.emulate();}
   const commands=[];if(!c.F_CARRY){
    let offset=start;while(offset<m[0x21]){const mode=m[0x700+offset++],size=m[0x700+offset++],count=m[0x700+offset++];if(![1,2,3].includes(mode)||!size||!count)throw Error('Invalid native graphics queue');for(let group=0;group<count;group++){let address=(m[0x700+offset++]<<8)|m[0x700+offset++];for(let i=0;i<size;i++){if(offset>=m[0x21])throw Error('Truncated native graphics queue');commands.push({address,value:m[0x700+offset++]});address+=mode===2?32:1;}}}
   }
   const registers={};for(const k of ['REG_ACC','REG_X','REG_Y','F_CARRY','F_SIGN','F_ZERO','F_OVERFLOW'])registers[k]=c[k];
   return {memory:m.slice(0,2048),registers,commands,bytes:m[0x21]-start,steps};
  }
 }
 root.NativeTiles095=NativeTiles095;if(typeof module!=='undefined')module.exports=NativeTiles095;
})(globalThis);
