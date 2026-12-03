/* Advance the real JP table loader through the visible world, retaining its
 * real fixed-slot search, attributes, repeat groups and initialization. */
(function(root){
 'use strict';
 class WorldSpawn094 {
  constructor(core,actors,context){
   this.core=core;this.actors=actors;this.context=context;this.offsets=new Map();this.pending=null;this.generation=null;this.stage=null;this.stats={calls:0,early:0,created:0,blocked:0,generationCalls:0,generated:0};
   const c=core.cpu,emulate=c.emulate.bind(c),write=c.write.bind(c),self=this;
   c.emulate=function(){if(self.before())return 6;return emulate();};
   c.write=function(address,value){if(address>=0x4b8&&address<0x4c8&&value===1){self.pending?.created.add(address-0x4b8);self.generation?.created.add(address-0x4b8);}return write(address,value);};
   const json=core.toJSON.bind(core);core.toJSON=()=>({...json(),wideSpawn094:this.snapshot()});
  }
  reset(){this.offsets.clear();this.pending=null;this.generation=null;this.stage=null;}
  before(){
   const c=this.core.cpu,m=c.mem,pc=c.REG_PC+1;
   if(this.generation&&c.REG_PC===this.generation.returnPC){const t=this.generation;this.generation=null;for(let i=0;i<2;i++)m[0x334+i]=t.players[i];for(const slot of t.created){const x=m[0x33e+slot],wx=x<128?Math.floor(t.view.x)+x:Math.floor(t.view.x+t.view.width)-(256-x);this.actors.adopt(slot,wx,m[0x324+slot]);this.stats.generated++;}}
   if(this.generation&&[0xdfb8,0xdfee,0xdfbb].includes(pc)){
    const t=this.generation,env=this.context();if(env){
     const x=pc===0xdfbb&&t.query?t.query.x:pc===0xdfee?m[0x13]:c.REG_ACC,y=pc===0xdfbb&&t.query?t.query.y:c.REG_Y,ox=Math.floor(x<128?env.view.x:env.view.x+env.view.width-256),wx=ox+x;t.query={x,y};
     for(let i=0;i<2;i++)m[0x334+i]=Math.round(Math.max(0,Math.min(255,env.origin.x+t.players[i]-ox)));
     let code=env.terrain(wx,y)??0,carry=code===1?1:0;if(pc!==0xdfee){carry=code===1&&env.terrain(wx,y+16)===3?1:0;if(carry)code=3;}
     c.REG_ACC=code===3?128:code;c.F_SIGN=c.REG_ACC>>7;c.F_ZERO=c.REG_ACC;c.F_CARRY=carry;c.REG_PC=c.pull()+(c.pull()<<8);return true;
    }
   }
   if(pc===0xaa85&&m[pc]===0xa5&&m[pc+1]===0x64&&m[pc+2]===0xcd&&m[pc+3]===0x95){const env=this.context();if(env?.view.width>256){if(this.stage!==m[0x30]){this.reset();this.stage=m[0x30];}this.generation={view:{...env.view},players:[m[0x334],m[0x335]],returnPC:m[0x100|((c.REG_SP+1)&255)]+(m[0x100|((c.REG_SP+2)&255)]<<8),created:new Set()};this.stats.generationCalls++;}}
   if(this.pending&&c.REG_PC===this.pending.returnPC){
    const t=this.pending;this.pending=null;this.offsets.set(t.page,m[0x82]);m[0x64]=t.nativePage;m[0x65]=t.nativeScroll;m[0x82]=this.offsets.get(t.nativePage)??t.nativeOffset;
    for(const slot of t.created){const x=t.camera+m[0x33e+slot],y=m[0x324+slot];this.actors.adopt(slot,x,y);this.stats.created++;if(x>=t.origin.x+256)this.stats.early++;}
   }
   if(pc!==0xa97b||m[0xa97b]!==0xa5||m[0xa97c]!==0x30||m[0xa980]!==0x75)return;
   const env=this.context();if(!env||env.view.width<=256||m[0x40]!==0||m[0x41]!==0)return;
   if(this.stage!==m[0x30]){this.reset();this.stage=m[0x30];}
   const nativePage=m[0x64],nativeScroll=m[0x65],nativeOffset=m[0x82];if(!this.offsets.has(nativePage))this.offsets.set(nativePage,nativeOffset);
   m[0x82]=this.offsets.get(nativePage);
   const followNative=()=>{this.pending={nativePage,nativeScroll,nativeOffset,page:nativePage,camera:env.origin.x,origin:env.origin,returnPC:m[0x100|((c.REG_SP+1)&255)]+(m[0x100|((c.REG_SP+2)&255)]<<8),created:new Set()};this.stats.calls++;};
   const table=m[0xaa75+m[0x30]*2]|m[0xaa76+m[0x30]*2]<<8;
   const ahead=Math.floor(Math.min(env.view.x+env.view.width-240,env.worldWidth-256)),lastPage=Math.floor(ahead/256);
   let page=nativePage,offset=this.offsets.get(page),camera=env.origin.x;
   for(;page<=lastPage;page++){
    offset=this.offsets.get(page)??0;const ptr=m[table+page*2]|m[table+page*2+1]<<8,first=m[ptr+offset];if(first===255)continue;
    const trigger=page*256+(first&254),type=m[ptr+offset+1]&63;
    camera=Math.min(ahead,page*256+255,trigger+239);
    // Unsupported background/linked actors remain at their native trigger;
    // never execute them at wrapped future coordinates as a visual shortcut.
    if(!this.actors.supported(type,1))camera=Math.min(camera,env.origin.x);
    if(camera<trigger){this.stats.blocked++;followNative();return;}
    if(camera>env.origin.x&&!Array.from(m.slice(0x4b8,0x4c8)).some(v=>!v)){this.stats.blocked++;followNative();return;}
    break;
   }
   if(page>lastPage){followNative();return;}
   this.pending={nativePage,nativeScroll,nativeOffset,page,camera,origin:env.origin,returnPC:m[0x100|((c.REG_SP+1)&255)]+(m[0x100|((c.REG_SP+2)&255)]<<8),created:new Set()};
   m[0x64]=page;m[0x65]=Math.floor(camera-page*256);m[0x82]=offset;this.stats.calls++;
  }
  snapshot(){return {format:'contra-world-spawn-v094',stage:this.stage,offsets:[...this.offsets],pending:this.pending?{...this.pending,created:[...this.pending.created]}:null,generation:this.generation?{...this.generation,view:{...this.generation.view},players:[...this.generation.players],created:[...this.generation.created]}:null};}
  restore(s){if(!s){this.reset();return;}const integer=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max,finite=v=>Number.isFinite(v)&&Math.abs(v)<1e7;if(s.format!=='contra-world-spawn-v094'||s.stage!==null&&!integer(s.stage,7)||!Array.isArray(s.offsets)||s.offsets.length>256)throw Error('Invalid world spawn snapshot');const offsets=new Map();for(const entry of s.offsets){if(!Array.isArray(entry)||entry.length!==2)throw Error('Invalid world spawn cursor');const [page,offset]=entry;if(!integer(page,255)||!integer(offset,255)||offsets.has(page))throw Error('Invalid world spawn cursor');offsets.set(page,offset);}let pending=null;if(s.pending){const t=s.pending;if(!Array.isArray(t.created)||t.created.length>16||new Set(t.created).size!==t.created.length||t.created.some(v=>!integer(v,15))||![t.camera,t.origin?.x,t.origin?.y].every(finite)||![t.nativePage,t.nativeScroll,t.nativeOffset,t.page].every(v=>integer(v,255))||!integer(t.returnPC,65535))throw Error('Invalid pending world spawn');pending={...t,origin:{...t.origin},created:new Set(t.created)};}let generation=null;if(s.generation){const t=s.generation;if(!integer(t.returnPC,65535)||![t.view?.x,t.view?.y,t.view?.width,t.view?.height].every(finite)||t.view.width<=0||t.view.height<=0||!Array.isArray(t.players)||t.players.length!==2||t.players.some(v=>!integer(v,255))||!Array.isArray(t.created)||t.created.length>16||new Set(t.created).size!==t.created.length||t.created.some(v=>!integer(v,15))||t.query&&![t.query.x,t.query.y].some(v=>!integer(v,255)))throw Error('Invalid pending soldier generation');generation={...t,view:{...t.view},players:[...t.players],query:t.query?{...t.query}:undefined,created:new Set(t.created)};}this.offsets=offsets;this.stage=s.stage;this.pending=pending;this.generation=generation;}
 }
 root.WorldSpawn094=WorldSpawn094;if(typeof module!=='undefined')module.exports=WorldSpawn094;
})(globalThis);
