/* Fixed native projectile slots with world-space lifetime and serializable state.
 * Receives real native firing fields; does not create shots or calculate damage.
 * Enemy-hit dispatch and live-core ownership integration remain separate work. */
(function(root){
 'use strict';
 class ProjectileWorldPool089 {
  constructor(kernel){this.kernel=kernel;this.slots=new Map();this.frame=0;this.memory=new Uint8Array(2048);}
  get freeCount(){return 16-this.slots.size;}
  spawn(slot,mem,origin){
   if(!Number.isInteger(slot)||slot<0||slot>=16)throw Error('Invalid projectile slot');if(this.slots.has(slot))return false;
   const fields=this.kernel.capture(mem,slot),type=fields[2]&15;if(type<1||type>5)throw Error('Invalid fired projectile');
   const delta=(a,b)=>((a-b+128)%256+256)%256-128,x=origin.x+fields[6],y=origin.y+fields[5];
   this.slots.set(slot,{slot,fields,x,y,centerX:type===3||type===4&&mem[0x40]===1?x+delta(fields[17],fields[6]):null,centerY:type===3?y+delta(fields[18],fields[5]):null});return true;
  }
  advance(globals,view,terrain){
   this.frame++;const retired=[];
   for(const [slot,p]of this.slots){
    this.memory.set(globals.subarray?globals.subarray(0,2048):globals.slice(0,2048));
    this.kernel.constructor.fields.forEach((address,i)=>this.memory[address+slot]=p.fields[i]);
    const result=this.kernel.execute(this.memory,slot,{world:view,x:p.x,y:p.y,centerX:p.centerX,centerY:p.centerY,terrain});
    if(!result.active){this.slots.delete(slot);retired.push(slot);}else Object.assign(p,{fields:result.fields,x:result.x,y:result.y,centerX:result.centerX,centerY:result.centerY});
   }
   return {frame:this.frame,active:this.slots.size,retired};
  }
  snapshot(){return {format:'contra-projectile-world-v089',frame:this.frame,slots:[...this.slots.values()].map(p=>({...p,fields:[...p.fields]}))};}
  restore(snapshot){
   if(snapshot?.format!=='contra-projectile-world-v089'||!Number.isSafeInteger(snapshot.frame)||snapshot.frame<0||!Array.isArray(snapshot.slots)||snapshot.slots.length>16)throw Error('Invalid projectile snapshot');
   const slots=new Map();for(const p of snapshot.slots){
    if(!Number.isInteger(p.slot)||p.slot<0||p.slot>=16||slots.has(p.slot)||!Array.isArray(p.fields)||p.fields.length!==21||p.fields.some(v=>!Number.isInteger(v)||v<0||v>255)||!Number.isFinite(p.x)||!Number.isFinite(p.y)||[p.centerX,p.centerY].some(v=>v!==null&&!Number.isFinite(v))||![1,2,3,4,5].includes(p.fields[2]&15))throw Error('Invalid projectile state');
    slots.set(p.slot,{...p,fields:[...p.fields]});
   }
   this.frame=snapshot.frame;this.slots=slots;
  }
  reset(){this.slots.clear();this.frame=0;}
 }
 root.ProjectileWorldPool089=ProjectileWorldPool089;if(typeof module!=='undefined')module.exports=ProjectileWorldPool089;
})(globalThis);
