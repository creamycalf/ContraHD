/* World ownership for sprite actors. AI, attacks, damage and slot allocation
 * still execute on the live 6502. Only window-specific coordinates are lifted. */
(function(root){
 'use strict';
 const signed=(a,b)=>((a-b+128)&255)-128;
 class WorldActors094 {
  constructor(core,context){
   this.core=core;this.context=context;this.slots=new Map();this.pending=null;this.stage=null;this.hitEvents=[];this.firstFire=new Map();this.fireAttempt=null;this.fireStats={blocked:0,firstShots:0};this.stats={calls:0,virtual:0,children:0,aims:0,distances:0,worldCombatHits:0};
   const c=core.cpu,emulate=c.emulate.bind(c),write=c.write.bind(c),self=this;
   c.emulate=function(){if(self.before())return 6;const t=self.pending;try{return emulate();}finally{if(t?.comparison){this.REG_ACC=t.comparison.value;delete t.comparison;}}};
   c.write=function(address,value){
    if(address>=0x4b8&&address<0x4c8&&(!value||value===1&&!this.mem[address]))self.firstFire.delete(address-0x4b8);
    if(self.fireAttempt&&address>=0x528&&address<0x538&&((self.fireAttempt.kind==='linked'&&value===self.fireAttempt.child&&this.REG_PC>=0xeac8&&this.REG_PC<=0xead0)||(self.fireAttempt.kind!=='linked'&&value===1&&this.REG_PC>=0xf24a&&this.REG_PC<=0xf260))){self.firstFire.set(self.fireAttempt.slot,true);self.fireStats.firstShots++;}
    const t=self.pending;if(t?.virtual&&address===0x578+t.p.slot&&value<this.mem[address]){const shot=core.liveProjectiles092?.slots.get(this.REG_X),enemyX=t.ox+this.mem[0x33e+t.p.slot],enemyOutside=enemyX<t.origin.x||enemyX>=t.origin.x+256;if(shot&&(shot.detached||enemyOutside)){self.stats.worldCombatHits++;if(self.hitEvents.length<32)self.hitEvents.push({stage:this.mem[0x30]+1,enemyX,enemyY:this.mem[0x324+t.p.slot],shotX:shot.x,shotY:shot.y,shotOutside:shot.detached,enemyOutside,hpBefore:this.mem[address],hpAfter:value});}}
    if(address>=0x4b8&&address<0x4c8){const slot=address-0x4b8;if(self.pending&&slot!==self.pending.p.slot&&value===1)self.pending.children.add(slot);if(!value&&slot!==self.pending?.p.slot)self.slots.delete(slot);}
    const result=write(address,value);
    if(t?.virtual&&this.mem[0x30]===6&&this.mem[0x528+t.p.slot]===19&&address>=0x33e&&address<0x34e&&address!==0x33e+t.p.slot&&value===248){t.childOrigins??={};t.childOrigins[address-0x33e]=Math.floor(t.view.x+t.view.width)-256;}
    if(t?.virtual&&address===0x33e+t.p.slot){const type=this.mem[0x528+t.p.slot],routine=this.mem[0x4b8+t.p.slot];if(value===10&&type===5&&routine===2&&(this.mem[0x568+t.p.slot]&1)||value===16&&type===3&&routine===1)self.rebase(t,t.view.x);}
    return result;
   };
   const oldContext=core.liveEnemies093?.context;if(oldContext)core.liveEnemies093.context=()=>self.pending?.virtual?null:oldContext();
   const json=core.toJSON.bind(core);core.toJSON=()=>({...json(),wideActors094:this.snapshot()});
  }
  supported(type,routine=1){const stage=this.core.cpu.mem[0x30];return type===0||type===5||type===6||type===2&&routine>=6||!!this.core.worldTiles095&&([2,3,4,7,8,10,11,12,14,15].includes(type)||stage===0&&type>=16&&type<=18||stage===4&&[16,17,19,21,22].includes(type)||stage===5&&type>=16&&type<=20||stage===6&&type>=16&&type<=24||stage===7&&type>=16&&type<=22);}
  adopt(slot,x,y){
   const m=this.core.cpu.mem,type=m[0x528+slot];if(!m[0x4b8+slot])return;if(this.stage!==m[0x30]){this.reset();this.stage=m[0x30];}
   const p={slot,type,x,y,originX:this.context().origin.x,sprite:m[0x30a+slot],attr:m[0x358+slot],detached:false};
   if(type===1){const enemy=this.core.liveEnemies093;if(enemy.stage!==m[0x30]){enemy.reset();enemy.stage=m[0x30];}enemy.slots.set(slot,p);}else if(this.supported(type,m[0x4b8+slot]))this.slots.set(slot,p);
   const env=this.context();m[0x33e+slot]=Math.round(x-env.origin.x)&255;p.detached=x<env.origin.x||x>=env.origin.x+256;if(p.detached)m[0x30a+slot]=0;
   return p;
  }
  reset(){this.slots.clear();this.pending=null;this.stage=null;this.firstFire.clear();this.fireAttempt=null;}
  firstFirePermission(c,pc){
   if(typeof document!=='undefined'&&!root.CONTRA_FIRST_FIRE_CANDIDATE)return false;
   if(this.fireAttempt&&c.REG_PC===this.fireAttempt.returnPC)this.fireAttempt=null;
   // Original common projectile permission entry. Denial follows the ROM's
   // existing unsuccessful-generation return, without changing AI timers.
   if(pc!==0xf23e&&pc!==0xeac3)return false;
   const env=this.context(),m=c.mem,slot=m[0x83];
   if(!env||env.view.width<=256||slot>=16||!m[0x4b8+slot]||m[0x528+slot]===1||this.firstFire.get(slot))return false;
   const linked=pc===0xeac3,type=m[0x528+slot],child=m[0x0a],stage=m[0x30];
   // Projectile identities from the ROM dispatch tables. Physical enemies,
   // carts, claws and projectile splitting remain on their native path.
   if(linked&&!(type===14&&child===15||type===12&&child===11||stage===4&&(type===16&&child===17||type===20&&child===22)||stage===5&&type===19&&child===20||stage===6&&type===23&&child===11||stage===7&&(type===16&&child===17||type===18&&child===19)))return false;
   if(linked?(m[pc]!==0x20||m[pc+1]!==0x34||m[pc+2]!==0xed||m[0xeae9]!==0xa6||m[0xeaea]!==0x83):(m[pc]!==0xa5||m[pc+1]!==10||m[pc+2]!==0x29||m[pc+3]!==224||m[0xf295]!==0xa6||m[0xf296]!==0x83))throw Error('JP first-fire permission signature mismatch');
   const t=this.pending,ox=t?.virtual?t.ox:env.origin.x,muzzleX=linked?ox+m[0x33e+slot]+((m[9]+128&255)-128):ox+m[9],nativeX=muzzleX-env.origin.x;
   if(nativeX<8||nativeX>255){this.fireStats.blocked++;c.REG_PC=linked?0xeae8:0xf294;return false;}
   this.fireAttempt={slot,kind:linked?'linked':'common',child:linked?child:1,returnPC:m[0x100|((c.REG_SP+1)&255)]+(m[0x100|((c.REG_SP+2)&255)]<<8)};
   return false;
  }
  rebase(t,ox){
   const m=this.core.cpu.mem;this.core.liveEnemies093.restoreBullets(t.bullets);t.ox=ox;
   for(const p of t.players){const local=p.worldX-ox;p.masked=local<0||local>255;p.projected=Math.max(0,Math.min(255,Math.round(local)));m[0x334+p.slot]=p.projected;}
   this.pending=null;try{t.bullets=this.core.liveEnemies093.projectBullets(ox);}finally{this.pending=t;}
  }
  ret(c){c.REG_PC=c.pull()+(c.pull()<<8);return true;}
  finish(){
   const t=this.pending,m=this.core.cpu.mem,p=t.p;this.pending=null;
   if(t.virtual){
    p.x=t.ox+m[0x33e+p.slot];p.y=m[0x324+p.slot];m[0x68]=t.scroll;
    for(const a of t.players){m[0x334+a.slot]=(a.x+m[0x334+a.slot]-a.projected)&255;if(a.masked)m[0x90+a.slot]=a.state;}
    this.core.liveEnemies093.restoreBullets(t.bullets);
    for(const slot of t.children){this.adopt(slot,(t.childOrigins?.[slot]??t.ox)+m[0x33e+slot],m[0x324+slot]);this.stats.children++;}
   }else{p.x=t.origin.x+t.startX+signed(m[0x33e+p.slot],t.startX);p.y=m[0x324+p.slot];}
   // Rotating/red guns are fixed map objects. The ROM subtracts scroll while
   // projecting their local X; that bookkeeping must never move their world
   // anchor when the wide coordinate frame changes mid-pass.
   if(t.view.width>256&&[4,7].includes(p.type)&&Number.isFinite(t.startWorldX))p.x=t.startWorldX;
   if(!m[0x4b8+p.slot]){this.slots.delete(p.slot);return;}
   p.type=m[0x528+p.slot];p.sprite=m[0x30a+p.slot];p.attr=m[0x358+p.slot];p.originX=t.origin.x;
   if(t.virtual&&(p.x<t.view.x-32||p.x>=t.view.x+t.view.width+32)){m[0x4b8+p.slot]=0;m[0x30a+p.slot]=0;this.slots.delete(p.slot);return;}
   m[0x33e+p.slot]=Math.round(p.x-t.origin.x)&255;p.detached=p.x<t.origin.x||p.x>=t.origin.x+256;if(p.detached)m[0x30a+p.slot]=0;
  }
  before(){
   const c=this.core.cpu,m=c.mem,pc=c.REG_PC+1,t=this.pending;
   this.firstFirePermission(c,pc);
   if(t?.aim&&c.REG_PC===t.aim.returnPC){m[8]=t.aim.x;m[9]=t.aim.y;t.aim=null;delete t.aimPlayer;}
   if(t?.collision&&c.REG_PC===t.collision.returnPC){for(const p of t.players)if(p.masked)m[0x90+p.slot]=p.state;t.collision=null;}
   if(t&&pc===0xe586){this.finish();return;}
   if(t?.virtual){
    // Several generators compare X directly with a screen-edge constant,
    // instead of calling the shared trigger helper. Recentring must retain
    // that distance from the real viewport edge, rather than always treating
    // the actor as if it were at X=128.
    if(!c.irqRequested&&!c.nmiPending&&m[pc]===0xc9&&(m[pc-3]===0xbd&&c.REG_X===t.p.slot||m[pc-3]===0xb9&&c.REG_Y===t.p.slot)&&m[pc-2]===0x3e&&m[pc-1]===3){const v=m[pc+1],threshold=v===128?t.view.x+t.view.width/2:v<128?t.view.x+v:t.view.x+t.view.width-(256-v),delta=t.ox+c.REG_ACC-threshold;t.comparison={value:c.REG_ACC};c.REG_ACC=v+Math.sign(delta)*Math.min(Math.ceil(Math.abs(delta)),127,delta<0?v:255-v);}
    if(pc===0x84ab&&m[pc]===0x85&&m[pc+1]===8&&m[pc+2]===0x84){const trigger=c.REG_ACC; m[8]=trigger;m[9]=c.REG_Y;const world=t.ox+m[0x33e+t.p.slot],fixedGun=[4,7].includes(m[0x528+t.p.slot])&&m[0x4b8+t.p.slot]===2,threshold=fixedGun?t.origin.x+trigger:trigger<=128?t.view.x+trigger:t.view.x+t.view.width-(256-trigger);c.REG_ACC=m[0x33e+t.p.slot];c.F_CARRY=world<threshold?1:0;c.F_ZERO=(c.REG_ACC-trigger)&255;c.F_SIGN=c.F_ZERO>>7;return this.ret(c);}
    if(pc===0xdfb8||pc===0xdfee||pc===0xdff4||pc===0xdfbb&&t.lastQuery){
     const q=pc===0xdfbb?t.lastQuery:{wx:t.ox+(pc===0xdfee?m[0x13]:c.REG_ACC)+(pc===0xdff4?(m[0x10]===255?-256:m[0x10]===1?256:0):0),wy:c.REG_Y};let code=t.terrain(q.wx,q.wy)??0,carry=code===1?1:0;t.lastQuery=q;
     if(pc!==0xdfee&&pc!==0xdff4){carry=code===1&&t.terrain(q.wx,q.wy+16)===3?1:0;if(carry)code=3;}
     c.REG_ACC=code===3?128:code;c.F_SIGN=c.REG_ACC>>7;c.F_ZERO=c.REG_ACC;c.F_CARRY=carry;return this.ret(c);
    }
    if(pc===0xe10a){t.collision={returnPC:m[0x100|((c.REG_SP+1)&255)]+(m[0x100|((c.REG_SP+2)&255)]<<8)};for(const p of t.players)if(p.masked)m[0x90+p.slot]=0;}
    if(pc===0xec5b){
     const d=t.players.map(p=>p.state===1?Math.min(255,Math.abs(p.worldX-(t.ox+m[0x33e+t.p.slot]))):p.slot===0?254:255);m[8]=d[0];m[9]=d[1];c.REG_Y=d[1]<d[0]?1:0;c.REG_ACC=d[c.REG_Y];c.F_CARRY=d[1]>=d[0]?1:0;c.F_SIGN=c.REG_ACC>>7;c.F_ZERO=c.REG_ACC;this.stats.distances++;return this.ret(c);
    }
    if(pc===0xf492){let player=m[0x0a]&1;if(m[0x90+player]!==1)player^=1;t.aimPlayer=m[0x90+player]===1?player:null;}
    if(pc===0xf4c4&&t.aimPlayer!==undefined){
     const target=t.aimPlayer===null?{worldX:t.origin.x+128}:t.players[t.aimPlayer],dx=target.worldX-(t.ox+m[9]),dy=(t.aimPlayer===null?255:m[0x31a+t.aimPlayer])-m[8];
     t.aim={returnPC:m[0x100|((c.REG_SP+1)&255)]+(m[0x100|((c.REG_SP+2)&255)]<<8),x:m[8],y:m[9]};
     m[9]=dx<0?255:0;m[0x0b]=dx<0?255-Math.min(255,-dx):Math.min(255,dx);m[8]=dy<0?255:0;m[0x0a]=dy<0?255-Math.min(255,-dy):Math.min(255,dy);this.stats.aims++;
    }
   }
   if(pc!==0xe557)return;const env=this.context();if(!env||env.view.width<=256)return;
   return this.beginActor(env,c.REG_X);
  }
  beginActor(env,slot){
   const c=this.core.cpu,m=c.mem;
   if(this.stage!==m[0x30]){this.reset();this.stage=m[0x30];}
   if(!m[0x4b8+slot]||!this.supported(m[0x528+slot],m[0x4b8+slot]))return;
   // The ROM also creates actors through random generators and linked bosses.
   // Claim their real slot at its first native pass, before any AI runs.
   const p=this.slots.get(slot)||this.adopt(slot,env.origin.x+m[0x33e+slot],m[0x324+slot]);if(!p)return;
   const local=p.x-env.origin.x,virtual=p.detached||local<32||local>224;
   const call={...env,p,virtual,startX:m[0x33e+slot],startWorldX:p.x,scroll:m[0x68],players:[],bullets:[],children:new Set(),aim:null,collision:null};
   if(virtual){
    // Keep the native coordinate frame while it can represent the actor.
    // Recentring an in-window actor changes persistent ROM X fields as well
    // as edge decisions, even though its world position has not changed.
    const actorX=p.x+env.origin.x-(p.originX??env.origin.x),nativeX=actorX-env.origin.x;
    // A wide actor approaching the old edge must be recentered BEFORE its
    // next native move wraps an 8-bit X through 0 and enters the ROM cleanup.
    // Original-width diagnostics retain the original representable frame.
    const representable=env.view.width>256?nativeX>=32&&nativeX<=224:nativeX>=0&&nativeX<=255;
    call.ox=representable?env.origin.x:actorX-128;
    m[0x33e+slot]=Math.round(actorX-call.ox)&255;m[0x30a+slot]=p.sprite;
    for(let i=0;i<2;i++){const x=m[0x334+i],worldX=env.origin.x+x,local=worldX-call.ox,masked=local<0||local>255,projected=Math.max(0,Math.min(255,Math.round(local)));call.players.push({slot:i,x,worldX,projected,masked,state:m[0x90+i]});m[0x334+i]=projected;}
    call.bullets=this.core.liveEnemies093.projectBullets(call.ox);this.stats.virtual++;
   }
   this.pending=call;this.stats.calls++;
  }
  snapshot(){let pending=null;if(this.pending){const {p,terrain,children,...rest}=this.pending;pending=JSON.parse(JSON.stringify({...rest,slot:p.slot,children:[...children]}));}return {format:'contra-world-actors-v094',stage:this.stage,slots:[...this.slots.values()].map(p=>({...p})),pending,firstFire:[...this.firstFire.keys()],fireAttempt:this.fireAttempt?{...this.fireAttempt}:null};}
  restore(s){
   if(!s){this.reset();return;}
   const integer=(v,max,min=0)=>Number.isInteger(v)&&v>=min&&v<=max,byte=v=>integer(v,255),finite=v=>Number.isFinite(v)&&Math.abs(v)<1e7,slot=v=>integer(v,15),returnPC=v=>integer(v,65535);
   if(s.format!=='contra-world-actors-v094'||!Array.isArray(s.slots)||s.slots.length>16||s.stage!==null&&!integer(s.stage,7))throw Error('Invalid world actor snapshot');
   const slots=new Map();for(const p of s.slots){if(!slot(p.slot)||slots.has(p.slot)||![p.x,p.y,p.originX].every(finite)||![p.type,p.sprite,p.attr].every(byte)||typeof p.detached!=='boolean')throw Error('Invalid world actor');slots.set(p.slot,{...p});}
   let pending=null;if(s.pending){const t=s.pending,virtual=t.virtual;
    if(!slots.has(t.slot)||typeof virtual!=='boolean'||![t.origin?.x,t.origin?.y,t.view?.x,t.view?.y,t.view?.width,t.view?.height].every(finite)||t.view.width<=0||t.view.height<=0||!byte(t.startX)||!byte(t.scroll)||virtual&&!finite(t.ox)||!Array.isArray(t.children)||t.children.length>15||t.children.some(v=>!slot(v)||v===t.slot)||new Set(t.children).size!==t.children.length||!Array.isArray(t.players)||t.players.length!==(virtual?2:0)||new Set(t.players.map(p=>p.slot)).size!==t.players.length||t.players.some(p=>!integer(p.slot,1)||![p.x,p.projected,p.state].every(byte)||!finite(p.worldX)||typeof p.masked!=='boolean')||!Array.isArray(t.bullets)||t.bullets.length!==(virtual?16:0)||new Set(t.bullets.map(p=>p.slot)).size!==t.bullets.length||t.bullets.some(p=>!slot(p.slot)||!byte(p.x)||!byte(p.sprite)))throw Error('Invalid pending world actor');
    if(t.aim&&(!returnPC(t.aim.returnPC)||!byte(t.aim.x)||!byte(t.aim.y))||t.collision&&!returnPC(t.collision.returnPC)||t.aimPlayer!==undefined&&t.aimPlayer!==null&&!integer(t.aimPlayer,1)||t.lastQuery&&![t.lastQuery.wx,t.lastQuery.wy].every(finite)||t.childOrigins&&(typeof t.childOrigins!=='object'||Array.isArray(t.childOrigins)||Object.keys(t.childOrigins).some(k=>!/^\d+$/.test(k)||!t.children.includes(+k)||!finite(t.childOrigins[k]))))throw Error('Invalid pending world actor helper');
    if(t.startWorldX!==undefined&&!finite(t.startWorldX))throw Error('Invalid fixed world anchor');
    const saved=JSON.parse(JSON.stringify(t));pending={...saved,p:slots.get(t.slot),children:new Set(saved.children),terrain:(x,y)=>this.context().terrain(x,y)};
   }
   const firstFire=new Map();
   if(s.firstFire!==undefined){if(!Array.isArray(s.firstFire)||s.firstFire.length>16||new Set(s.firstFire).size!==s.firstFire.length||s.firstFire.some(v=>!slot(v)))throw Error('Invalid first-fire state');for(const v of s.firstFire)firstFire.set(v,true);}
   else{const m=this.core.cpu.mem;for(let i=0;i<16;i++)if(m[0x4b8+i]&&m[0x528+i]!==1)firstFire.set(i,true);}
   let fireAttempt=null;if(s.fireAttempt){if(!slot(s.fireAttempt.slot)||!returnPC(s.fireAttempt.returnPC)||!['common','linked'].includes(s.fireAttempt.kind)||!byte(s.fireAttempt.child))throw Error('Invalid pending first-fire permission');fireAttempt={...s.fireAttempt};}
   this.slots=slots;this.stage=s.stage;this.pending=pending;this.firstFire=firstFire;this.fireAttempt=fireAttempt;
  }
 }
 root.WorldActors094=WorldActors094;if(typeof module!=='undefined')module.exports=WorldActors094;
})(globalThis);
