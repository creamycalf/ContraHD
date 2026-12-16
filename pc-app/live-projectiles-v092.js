/* Live native projectile ownership. Execute the ROM on the live CPU, keeping
 * native slot allocation and combat side effects. Only window coordinates,
 * culling and off-window terrain queries are virtualized. */
(function(root){
 'use strict';
 const delta=(a,b)=>((a-b+128)&255)-128;
 class LiveProjectiles092 {
  constructor(core,context){
   this.core=core;this.context=context;this.slots=new Map();this.pending=null;this.stage=null;this.displaySlots=new Set();
   this.stats={calls:0,extended:0,queries:0,retired:0};
   const c=core.cpu,emulate=c.emulate.bind(c),self=this;
   c.emulate=function(){if(self.before())return 6;return emulate();};
   const write=c.write.bind(c);c.write=function(address,value){
    if(address>=0x388&&address<0x398&&!value&&!self.pending)self.slots.delete(address-0x388);
    // Observe the ROM's eight bullet sprite-buffer writes. Preserve its actual
    // alternating slot selection instead of drawing all sixteen every frame.
    if(address>=0x302&&address<=0x309){if(address===0x309)self.displaySlots.clear();self.displaySlots.add((address-0x302)*2+(this.mem[0x1a]&1));}
    return write(address,value);
   };
   const json=core.toJSON.bind(core);core.toJSON=function(){return {...json(),wideProjectiles092:self.snapshot()};};
  }
  reset(){this.slots.clear();this.displaySlots.clear();this.pending=null;this.stage=null;}
  outside(p,origin){return p.x-origin.x<0||p.x-origin.x>=256||p.y-origin.y<0||p.y-origin.y>=240;}
  finish(){
   const c=this.core.cpu,m=c.mem,t=this.pending,p=t.p,slot=p.slot;
   this.pending=null;
   if(t.virtual){
    p.x=t.ox+m[0x3c8+slot];p.y=t.oy+m[0x3b8+slot];m[0x68]=t.scroll;
    if(t.cx)p.centerX=t.ox+m[0x478+slot];if(t.cy)p.centerY=t.oy+m[0x488+slot];
   }else{
    p.x=t.origin.x+t.startX+delta(m[0x3c8+slot],t.startX);
    p.y=t.origin.y+t.startY+delta(m[0x3b8+slot],t.startY);
    if(t.cx)p.centerX=p.x+delta(m[0x478+slot],m[0x3c8+slot]);
    if(t.cy)p.centerY=p.y+delta(m[0x488+slot],m[0x3b8+slot]);
   }
   if(!m[0x388+slot]){this.slots.delete(slot);this.stats.retired++;return;}
   p.sprite=m[0x368+slot];p.attr=m[0x378+slot];
   p.rangeOpacity=t.rangeLimit?Math.max(0,Math.min(1,(t.rangeLimit-Math.hypot(p.x-p.launchX,p.y-p.launchY))/32)):1;
   m[0x3c8+slot]=Math.round(p.x-t.origin.x)&255;m[0x3b8+slot]=Math.round(p.y-t.origin.y)&255;
   if(t.cx)m[0x478+slot]=Math.round(p.centerX-t.origin.x)&255;
   if(t.cy)m[0x488+slot]=Math.round(p.centerY-t.origin.y)&255;
   // Native collision begins with the sprite byte, allocation with SLOT.
   // A hidden world shot therefore cannot alias an enemy after 8-bit wrap,
   // while the original weapon's slot search still sees it as occupied.
   p.detached=this.outside(p,t.origin);if(p.detached)m[0x368+slot]=0;
  }
  before(){
   const c=this.core.cpu,m=c.mem,pc=c.REG_PC+1;
   if(this.pending&&c.REG_PC===this.pending.returnPC)this.finish();
   const t=this.pending;
   if(t&&pc===0x880c){
    const x=t.virtual?t.ox+m[0x3c8+t.p.slot]:t.origin.x+t.startX+delta(m[0x3c8+t.p.slot],t.startX);
    const y=t.virtual?t.oy+m[0x3b8+t.p.slot]:t.origin.y+t.startY+delta(m[0x3b8+t.p.slot],t.startY),v=t.view;
    // Use the ROM clear routine for range expiry, including its slot cleanup.
    if(t.rangeLimit&&Math.hypot(x-t.p.launchX,y-t.p.launchY)>=t.rangeLimit){c.REG_PC=0x8821;return;}
    if(x>=v.x+5&&x<v.x+v.width-5&&y>=v.y+5&&y<v.y+v.height-8){
     if(x<t.origin.x+5||x>=t.origin.x+251)this.stats.extended++;
     if(t.virtual||x<t.origin.x+5||x>=t.origin.x+251){c.REG_PC=c.pull()+(c.pull()<<8);return true;}
    }else if(t.virtual)c.REG_PC=0x8821; // original clear routine
   }
   if(t&&t.virtual&&pc===0xdfb8){
    const code=t.terrain(t.ox+c.REG_ACC,t.oy+c.REG_Y);c.REG_ACC=code===3?128:code??0;
    c.F_SIGN=c.REG_ACC>>7;c.F_ZERO=c.REG_ACC;c.REG_PC=c.pull()+(c.pull()<<8);this.stats.queries++;return true;
   }
   if(pc!==0x859b||m[0x859b]!==0xbd||m[0x859c]!==0x88)return;
   const env=this.context();if(!env)return;
   if(this.stage!==m[0x30]){this.reset();this.stage=m[0x30];}
   const slot=c.REG_X;if(slot<0||slot>=16||!m[0x388+slot])return;
   const origin=env.origin,type=m[0x388+slot]&15,cx=type===3||type===4&&m[0x40]===1,cy=type===3;
   let p=this.slots.get(slot);
   if(!p){p={slot,x:origin.x+m[0x3c8+slot],y:origin.y+m[0x3b8+slot],sprite:m[0x368+slot],attr:m[0x378+slot],centerX:null,centerY:null};this.slots.set(slot,p);}
   const rangeLimit=env.originalRange&&env.view.width>256?256:0;
   if(rangeLimit&&p.launchX===undefined){p.launchX=p.x;p.launchY=p.y;}
   const virtual=!!p.detached||this.outside(p,origin);
   const next={...env,p,rangeLimit,virtual,cx,cy,startX:m[0x3c8+slot],startY:m[0x3b8+slot],scroll:m[0x68],returnPC:m[0x100|((c.REG_SP+1)&255)]+(m[0x100|((c.REG_SP+2)&255)]<<8)};
   if(virtual){
    next.ox=p.x-128;next.oy=p.y-120;m[0x3c8+slot]=128;m[0x3b8+slot]=120;m[0x368+slot]=p.sprite;m[0x68]=0;
    if(cx)m[0x478+slot]=Math.round((p.centerX??p.x)-next.ox)&255;
    if(cy)m[0x488+slot]=Math.round((p.centerY??p.y)-next.oy)&255;
   }
   this.pending=next;this.stats.calls++;
  }
  snapshot(){
   let pending=null;if(this.pending){const {p,terrain,...fields}=this.pending;pending={...fields,slot:p.slot};}
   return {format:'contra-live-projectiles-v092',stage:this.stage,slots:[...this.slots.values()].map(p=>({...p})),displaySlots:[...this.displaySlots],pending};
  }
  restore(s){
   if(!s){this.reset();return;}
   if(s.format!=='contra-live-projectiles-v092'||!Array.isArray(s.slots)||s.slots.length>16||s.stage!==null&&(!Number.isInteger(s.stage)||s.stage<0||s.stage>7))throw Error('Invalid live projectile snapshot');
   const slots=new Map();for(const p of s.slots){
    if((p.launchX!==undefined||p.launchY!==undefined)&&![p.launchX,p.launchY].every(Number.isFinite)||p.rangeOpacity!==undefined&&(!Number.isFinite(p.rangeOpacity)||p.rangeOpacity<0||p.rangeOpacity>1))throw Error('Invalid projectile range snapshot');if(!Number.isInteger(p.slot)||p.slot<0||p.slot>=16||slots.has(p.slot)||![p.x,p.y].every(Number.isFinite)||![p.sprite,p.attr].every(v=>Number.isInteger(v)&&v>=0&&v<=255)||[p.centerX,p.centerY].some(v=>v!==null&&!Number.isFinite(v)))throw Error('Invalid live projectile slot');slots.set(p.slot,{...p});}
   let pending=null;if(s.pending){
    const t=s.pending;if(t.rangeLimit!==undefined&&![0,256].includes(t.rangeLimit)||t.rangeLimit&&![slots.get(t.slot)?.launchX,slots.get(t.slot)?.launchY].every(Number.isFinite))throw Error('Invalid pending projectile range');if(!slots.has(t.slot)||!Number.isInteger(t.returnPC)||t.returnPC<0||t.returnPC>65535||![t.startX,t.startY,t.scroll].every(v=>Number.isInteger(v)&&v>=0&&v<=255)||![t.origin?.x,t.origin?.y,t.view?.x,t.view?.y,t.view?.width,t.view?.height].every(Number.isFinite)||t.view.width<=0||t.view.height<=0||t.virtual&&![t.ox,t.oy].every(Number.isFinite))throw Error('Invalid pending projectile call');
    pending={...t,p:slots.get(t.slot),terrain:(x,y)=>{const env=this.context();if(!env)throw Error('Missing restored world terrain');return env.terrain(x,y);}};
   }
   if(s.displaySlots&&(!Array.isArray(s.displaySlots)||s.displaySlots.length>8||s.displaySlots.some(v=>!Number.isInteger(v)||v<0||v>=16)))throw Error('Invalid displayed projectile slots');
   this.slots=slots;this.stage=s.stage;this.pending=pending;this.displaySlots=new Set(s.displaySlots||[]);
  }
 }
 root.LiveProjectiles092=LiveProjectiles092;if(typeof module!=='undefined')module.exports=LiveProjectiles092;
})(globalThis);
