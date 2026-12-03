/* Isolated execution of JP enemy routines with the live PRG banks and RAM.
 * Core adapter for migrating AI; no guessed motion or replacement enemy AI. */
(function(root){
 'use strict';
 class NativeEnemy090 {
  constructor(jsnes,rom,loader){
   const bytes=new Uint8Array(rom);this.core=new jsnes.NES({emulateSound:false,onFrame(){}});loader(this.core,bytes);
   this.banks=new Map();for(let bank=0;bank<bytes[4]*2;bank++)this.banks.set(Array.from(bytes.subarray(16+bank*8192,16+bank*8192+64)).join(','),bank);
   if(this.core.cpu.mem[0xe58a]!==0xbd||this.core.cpu.mem[0xe58b]!==0x28)throw Error('Enemy dispatcher signature mismatch');
  }
  execute(source,slot,{includeCombat=false}={}){
   if(!Number.isInteger(slot)||slot<0||slot>=16||!source.mem[0x4b8+slot])throw Error('Invalid enemy execution');
   const c=this.core.cpu,m=c.mem;
   for(const address of [0x8000,0xa000]){
    const key=source.mem.slice(address,address+64).join(','),bank=this.banks.get(key);if(bank===undefined)throw Error('Unknown live enemy PRG bank');
    if(m.slice(address,address+64).join(',')!==key)this.core.mmap.load8kRomBank(bank,address);
   }
   for(let i=0;i<2048;i++)m[i]=source.mem[i];
   for(const name of ['REG_ACC','REG_X','REG_Y','F_CARRY','F_DECIMAL','F_INTERRUPT','F_OVERFLOW','F_SIGN','F_ZERO','F_NOTUSED'])c[name]=source[name];
   c.REG_X=slot;c.REG_SP=0x1ff;c.irqRequested=false;c.cyclesToHalt=0;
   m[0x83]=slot;m[4]=(m[0x4b8+slot]*2)&255;
   const sentinel=0x7f00;c.push((sentinel-1)>>8);c.push((sentinel-1)&255);c.REG_PC=includeCombat?0xe556:0xe589;
   let steps=0;while(c.REG_PC!==(includeCombat?0xe585:sentinel-1)){if(++steps>50000)throw Error('Enemy routine did not return');c.emulate();}
   return {memory:m.slice(0,2048),steps};
  }
 }
 root.NativeEnemy090=NativeEnemy090;if(typeof module!=='undefined')module.exports=NativeEnemy090;
})(globalThis);
