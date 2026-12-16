/* Live JP enemy projectile dispatch and combat. The original CPU executes
 * every instruction and side effect. Coordinate writes are restored narrowly;
 * no isolated RAM image is committed to the live machine. */
(function(root){
 'use strict';
 class LiveEnemies093 {
  constructor(core,context){
   if(core.cpu.mem[0xe58a]!==0xbd||core.cpu.mem[0xe276]!==0xbd||core.cpu.mem[0xe277]!==0x98)throw Error('JP enemy/combat signature mismatch');
   this.core=core;this.context=context;this.slots=new Map();this.pending=null;this.combat=null;this.stage=null;
   this.stats={calls:0,virtual:0,queries:0,retired:0,projectedHits:0,worldHits:0};
   const c=core.cpu,emulate=c.emulate.bind(c),write=c.write.bind(c),self=this;
   c.emulate=function(){if(self.before())return 6;return emulate();};
   c.write=function(address,value){
    if(address>=0x4b8&&address<0x4c8&&!value&&(!self.pending||address-0x4b8!==self.pending.p.slot))self.slots.delete(address-0x4b8);
    if(self.combat&&address===0x578+self.combat.slot&&value<this.mem[address]&&core.liveProjectiles092?.slots.get(this.REG_X)?.detached)self.stats.worldHits++;
    return write(address,value);
   };
   const json=core.toJSON.bind(core);core.toJSON=function(){return {...json(),wideEnemies093:self.snapshot()};};
  }
  reset(){this.slots.clear();this.pending=null;this.combat=null;this.stage=null;}
  projectBullets(ox){
   const m=this.core.cpu.mem,saved=[],originX=this.context().origin.x;
   for(let slot=0;slot<16;slot++){
    const shot=this.core.liveProjectiles092?.slots.get(slot),x=shot?.x??m[0x3c8+slot]+originX,local=Math.round(x-ox);
    saved.push({slot,x:m[0x3c8+slot],sprite:m[0x368+slot]});m[0x3c8+slot]=local&255;m[0x368+slot]=!m[0x388+slot]||local<0||local>255?0:shot?.sprite??m[0x368+slot];
   }return saved;
  }
  restoreBullets(saved){const m=this.core.cpu.mem;for(const p of saved){m[0x3c8+p.slot]=p.x;m[0x368+p.slot]=m[0x388+p.slot]?p.sprite:0;}}
  finish(){
   const t=this.pending,c=this.core.cpu,m=c.mem,p=t.p;this.pending=null;
   if(t.virtual){
    p.x=t.ox+m[0x33e+p.slot];p.y=m[0x324+p.slot];m[0x68]=t.scroll;
    for(const a of t.players){m[0x334+a.slot]=(a.x+m[0x334+a.slot]-a.projected)&255;if(a.masked)m[0x90+a.slot]=a.state;}
    this.restoreBullets(t.bullets);
   }else{p.x=t.origin.x+m[0x33e+p.slot];p.y=m[0x324+p.slot];}
   if(!m[0x4b8+p.slot]||m[0x528+p.slot]!==1){this.slots.delete(p.slot);return;}
   p.sprite=m[0x30a+p.slot];p.attr=m[0x358+p.slot];
   if(t.virtual&&(p.x<t.view.x+8||p.x>=t.view.x+t.view.width-8||p.y>=232)){
    // Same two fields as the ROM's remove_enemy routine; only lifetime bounds
    // differ. The native routine already handled gravity, solid hits and HP.
    m[0x4b8+p.slot]=0;m[0x30a+p.slot]=0;this.slots.delete(p.slot);this.stats.retired++;return;
   }
   m[0x33e+p.slot]=Math.round(p.x-t.origin.x)&255;
   p.detached=p.x<t.origin.x||p.x>=t.origin.x+256;if(p.detached)m[0x30a+p.slot]=0;
  }
  before(){
   const c=this.core.cpu,m=c.mem,pc=c.REG_PC+1;
   if(this.combat&&c.REG_PC===this.combat.returnPC){
    const t=this.combat;m[0x33e+t.slot]=(t.x+m[0x33e+t.slot]-128)&255;this.restoreBullets(t.bullets);if(m[0x578+t.slot]<t.hp)this.stats.projectedHits++;this.combat=null;
   }
   if(this.pending&&pc===0xe586)this.finish();
   const t=this.pending;
   if(t?.virtual&&(pc===0xdfb8||pc===0xdfee)){
    const wx=t.ox+(pc===0xdfee?m[0x13]:c.REG_ACC),wy=c.REG_Y;let code=t.terrain(wx,wy)??0;
    // Enemy collision enters with X in $13, unlike player bullets. Its caller
    // also asks whether a floor sits above solid terrain; resolve both rows
    // in the world before returning, avoiding the stale native collision page.
    if(code===1&&t.terrain(wx,wy+16)===3)code=3;
    c.REG_ACC=code===3?128:code;c.F_SIGN=c.REG_ACC>>7;c.F_ZERO=c.REG_ACC;c.F_CARRY=0;c.REG_PC=c.pull()+(c.pull()<<8);this.stats.queries++;return true;
   }
   if(pc===0xe276&&!t?.virtual&&!this.combat){
    const env=this.context(),slot=c.REG_X;
    if(env?.view.width>256&&slot>=0&&slot<16&&m[0x4b8+slot]){
     const x=m[0x33e+slot],wx=env.origin.x+x;
     if([...this.core.liveProjectiles092?.slots.values()||[]].some(p=>p.detached&&Math.abs(p.x-wx)<128)){
      const returnPC=m[0x100|((c.REG_SP+1)&255)]+(m[0x100|((c.REG_SP+2)&255)]<<8);
      this.combat={slot,x,hp:m[0x578+slot],returnPC,bullets:this.projectBullets(wx-128)};m[0x33e+slot]=128;
     }
    }
   }
   if(pc!==0xe557||!m[0x4b8+c.REG_X]||m[0x528+c.REG_X]!==1)return;
   const env=this.context();if(!env)return;
   if(this.stage!==m[0x30]){this.reset();this.stage=m[0x30];}
   const slot=c.REG_X;let p=this.slots.get(slot);
   if(!p){p={slot,x:env.origin.x+m[0x33e+slot],y:m[0x324+slot],sprite:m[0x30a+slot],attr:m[0x358+slot],detached:false};this.slots.set(slot,p);}
   const virtual=env.view.width>256,call={...env,p,virtual,scroll:m[0x68],players:[],bullets:[]};
   if(virtual){
    if(!p.detached)p.x=env.origin.x+m[0x33e+slot]-([2,3].includes(m[0x4b8+slot])?m[0x68]:0);
    call.ox=p.x-128;m[0x33e+slot]=128;m[0x30a+slot]=p.sprite;m[0x68]=0;
    // A target outside this coordinate frame cannot collide with this bullet.
    // Preserve all actual death/score/weapon writes for targets inside it.
    for(let i=0;i<2;i++){
     const x=m[0x334+i],projected=Math.round(env.origin.x+x-call.ox),masked=projected<0||projected>255;
     call.players.push({slot:i,x,projected:projected&255,masked,state:m[0x90+i]});m[0x334+i]=projected&255;if(masked)m[0x90+i]=0;
    }
    call.bullets=this.projectBullets(call.ox);
    this.stats.virtual++;
   }
   this.pending=call;this.stats.calls++;
  }
  snapshot(){let pending=null;if(this.pending){const {p,terrain,...rest}=this.pending;pending={...rest,slot:p.slot};}return {format:'contra-live-enemies-v093',stage:this.stage,slots:[...this.slots.values()].map(p=>({...p})),pending,combat:this.combat?JSON.parse(JSON.stringify(this.combat)):null};}
  restore(s){
   if(!s){this.reset();return;}
   if(s.format!=='contra-live-enemies-v093'||!Array.isArray(s.slots)||s.slots.length>16||s.stage!==null&&(!Number.isInteger(s.stage)||s.stage<0||s.stage>7))throw Error('Invalid enemy world snapshot');
   const slots=new Map();for(const p of s.slots){if(!Number.isInteger(p.slot)||p.slot<0||p.slot>15||slots.has(p.slot)||![p.x,p.y].every(Number.isFinite)||![p.sprite,p.attr].every(v=>Number.isInteger(v)&&v>=0&&v<=255))throw Error('Invalid enemy world slot');slots.set(p.slot,{...p});}
   const byte=v=>Number.isInteger(v)&&v>=0&&v<=255;
   const validBullets=(a,count)=>Array.isArray(a)&&a.length===count&&new Set(a.map(p=>p.slot)).size===count&&a.every(p=>Number.isInteger(p.slot)&&p.slot>=0&&p.slot<16&&byte(p.x)&&byte(p.sprite));
   let pending=null;if(s.pending){const t=s.pending;if(!slots.has(t.slot)||![t.origin?.x,t.view?.x,t.view?.width].every(Number.isFinite)||t.view.width<=0||!byte(t.scroll)||typeof t.virtual!=='boolean'||!Array.isArray(t.players)||t.players.length!==(t.virtual?2:0)||t.players.some(p=>![0,1].includes(p.slot)||!byte(p.x)||!byte(p.projected)||!byte(p.state)||typeof p.masked!=='boolean')||new Set(t.players.map(p=>p.slot)).size!==t.players.length||!validBullets(t.bullets,t.virtual?16:0)||t.virtual&&!Number.isFinite(t.ox))throw Error('Invalid pending enemy call');pending={...t,p:slots.get(t.slot),terrain:(x,y)=>this.context().terrain(x,y)};}
   let combat=null;if(s.combat){const t=s.combat;if(!Number.isInteger(t.slot)||t.slot<0||t.slot>15||!byte(t.x)||!byte(t.hp)||!Number.isInteger(t.returnPC)||t.returnPC<0||t.returnPC>65535||!validBullets(t.bullets,16)||pending?.virtual)throw Error('Invalid pending world collision');combat=JSON.parse(JSON.stringify(t));}
   this.slots=slots;this.stage=s.stage;this.pending=pending;this.combat=combat;
  }
 }
 root.LiveEnemies093=LiveEnemies093;if(typeof module!=='undefined')module.exports=LiveEnemies093;
})(globalThis);
