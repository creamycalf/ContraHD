/* Persistent world nametables. Native writer output is staged until the same
 * OAM DMA boundary used by the ROM; painting never applies game-state writes. */
(function(root){
 'use strict';
 class WorldTiles095 {
  constructor(core,kernel,model,context){
   this.core=core;this.kernel=kernel;this.model=model;this.context=context;this.tiles=new Map();this.palettes=new Map();this.collisions=new Map();this.queue=[];this.nativeCall=null;this.frame=-1;this.used=0;this.applying=false;this.stats={native:0,world:0,tiles:0,collisions:0,budgetWaits:0};
   if(!model.terrainBase095){model.terrainBase095=model.terrain.bind(model);model.terrain=function(stage,x,y,view=0){const initial=this.terrainBase095(stage,x,y,view);return initial===null?null:this.tileOwner095?.collisionAt(stage,x,y)??initial;};}model.tileOwner095=this;
   const c=core.cpu,emulate=c.emulate.bind(c),write=c.write.bind(c),ppuWrite=core.ppu.writeMem.bind(core.ppu),self=this;
   c.emulate=function(){if(self.before())return 6;return emulate();};
   c.write=function(address,value){if(address===0x4014&&value===2)self.flush();if(address>=0x680&&address<0x700){value=self.collisionByte(address,value);self.observeCollisionByte(address,value);}return write(address,value);};
   core.ppu.writeMem=function(address,value){if(!self.applying)value=self.ppuValue(address,value);return ppuWrite(address,value);};
   const json=core.toJSON.bind(core);core.toJSON=()=>({...json(),wideTiles095:self.snapshot()});
  }
  worldX(physical,near){return physical+Math.round((near-physical)/512)*512;}
  worldY(physical,scroll=this.core.cpu.mem[0xfc]){return ((physical-scroll)%240+240)%240;}
  physicalY(world){return ((world+this.core.cpu.mem[0xfc])%240+240)%240;}
  key(stage,x,y){return stage+':'+x+':'+y;}
  collisionAt(stage,x,y){return this.collisions.get(this.key(stage,Math.floor(x/16),Math.floor(y/16)));}
  decode(commands,stage,near,scroll=this.core.cpu.mem[0xfc]){
   const changes=[];
   for(const {address,value}of commands){if(address<0x2000||address>=0x3000)continue;const local=address&1023,table=(address>>10)&1;
    if(local<960){const x=this.worldX(table*256+(local&31)*8,near),y=this.worldY((local>>5)*8,scroll);changes.push({kind:'tile',stage,x,y,value});}
    else{const i=local-960,x=this.worldX(table*256+(i&7)*32,near),y=(i>>3)*32;for(let qy=0;qy<2;qy++)for(let qx=0;qx<2;qx++)if(y+qy*16<240)changes.push({kind:'pal',stage,x:x+qx*16,y:this.worldY(y+qy*16,scroll),value:(value>>((qy*2+qx)*2))&3});}
   }return changes;
  }
  parse(mem,start,end){const commands=[];let p=start;while(p<end){const mode=mem[0x700+p++],size=mem[0x700+p++],count=mem[0x700+p++];if(![1,2,3].includes(mode)||!size||!count)throw Error('Invalid observed graphics queue');for(let g=0;g<count;g++){let address=(mem[0x700+p++]<<8)|mem[0x700+p++];for(let i=0;i<size;i++){if(p>=end)throw Error('Truncated observed graphics queue');commands.push({address,value:mem[0x700+p++]});address+=mode===2?32:1;}}}return commands;}
  collisionChanges(stage,address,near,left,right,scroll=this.core.cpu.mem[0xfc]){
   if(address<0x2000||address>=0x3000)return;const local=address&1023,worldX=this.worldX(((address>>10)&1)*256+(local&31)*8,near),y=(local>>5)*8;
   for(let qy=0;qy<2;qy++)for(let qx=0;qx<2;qx++){const x=worldX+qx*16,yy=this.worldY(y+qy*16,scroll),code=((qx?right:left)>>(qy*2))&3;if(this.model.terrain(stage,x,yy)===null)continue;this.collisions.set(this.key(stage,x>>4,yy>>4),code);this.stats.collisions++;
    const env=this.context(),m=this.core.cpu.mem,px=env?x-env.origin.x:NaN;if(env&&stage===m[0x30]&&px>=0&&px<256&&yy>=0&&yy<224){const sx=px+m[0xfd],table=(m[0xff]&1)^(sx>=256?1:0),offset=(this.physicalY(yy)>>2&60)|((sx&255)>>6)|(table*64),shift=6-(((sx&255)>>4&3)*2);m[0x680+offset]=(m[0x680+offset]&~(3<<shift))|(code<<shift);}
   }
  }
  before(){
   const c=this.core.cpu,m=c.mem,pc=c.REG_PC+1;
   if(this.nativeCall&&c.REG_PC===this.nativeCall.returnPC){const t=this.nativeCall;this.nativeCall=null;if(!c.F_CARRY)this.queue.push(...this.decode(this.parse(m,t.start,m[0x21]),t.stage,t.near,t.scroll));this.stats.native++;}
   const graphics=pc===0xf9e4||pc===0xf9f7,collision=pc===0xe989||pc===0xe98b||pc===0xe98c;if(!graphics&&!collision)return;
   const env=this.context();if(!env||env.view.kind!=='horizontal')return;
   if(this.frame!==m[0x1a]){this.frame=m[0x1a];this.used=0;}
   const actor=this.core.worldActors094?.pending,virtual=!!actor?.virtual,stage=m[0x30],near=virtual?actor.ox+m[0x33e+actor.p.slot]-12:env.origin.x+c.REG_ACC;
   if(collision){
    if(!virtual&&pc!==0xe98c)return;
    const left=pc===0xe989?0:c.REG_ACC,right=pc===0xe98c?c.REG_Y:left;
    this.collisionChanges(stage,m[0x12]|m[0x13]<<8,virtual?near:env.origin.x+128,left,right,virtual?0:m[0xfc]);
   }
   if(virtual){
    const result=this.kernel.execute(c,pc,{worldOffset:actor.ox,bufferOffset:graphics?Math.min(255,m[0x21]+this.used):null});
    for(let i=0;i<24;i++)m[i]=result.memory[i];for(const k of Object.keys(result.registers))c[k]=result.registers[k];
    if(graphics&&!c.F_CARRY){this.queue.push(...this.decode(result.commands,stage,near,0));this.used+=result.bytes;this.stats.world++;}
    c.REG_PC=c.pull()+(c.pull()<<8);return true;
   }
   if(graphics){
    if(this.used>0&&m[0x21]+this.used>=64){c.F_CARRY=1;this.stats.budgetWaits++;c.REG_PC=c.pull()+(c.pull()<<8);return true;}
    this.nativeCall={stage,near,start:m[0x21],scroll:m[0xfc],returnPC:m[0x100|((c.REG_SP+1)&255)]+(m[0x100|((c.REG_SP+2)&255)]<<8)};
   }
  }
  flush(){
   const m=this.core.cpu.mem,env=this.context(),changes=this.queue;
   for(const p of changes){const key=this.key(p.stage,p.x/(p.kind==='tile'?8:16),p.y/(p.kind==='tile'?8:16));if(p.kind==='tile'){this.tiles.set(key,p.value);this.stats.tiles++;}else this.palettes.set(key,p.value);}
   this.queue=[];if(!env||env.view.kind!=='horizontal')return;
   this.applying=true;try{
    for(const p of changes){if(p.stage!==m[0x30]||p.x<env.origin.x-32||p.x>=env.origin.x+288||p.y<0||p.y>=240)continue;if(p.kind==='tile'){const tx=p.x/8,col=((tx%64)+64)%64,address=0x2000+(col>=32?1024:0)+(this.physicalY(p.y)/8)*32+(col&31);this.core.ppu.writeMem(address,p.value);}else{const cx=p.x/16,cy=this.physicalY(p.y)/16,col=((cx%32)+32)%32,address=0x23c0+(col>=16?1024:0)+Math.floor(cy/2)*8+Math.floor((col%16)/2);this.core.ppu.writeMem(address,this.ppuValue(address,this.core.ppu.vramMem[address]));}}
   }finally{this.applying=false;}
  }
  ppuValue(address,value){
   const env=this.context(),m=this.core.cpu.mem;if(!env||env.view.kind!=='horizontal'||address<0x2000||address>=0x3000)return value;const local=address&1023,stage=m[0x30],table=(address>>10)&1;
   if(local<960){const x=this.worldX(table*256+(local&31)*8,env.origin.x+128),key=this.key(stage,x/8,this.worldY((local>>5)*8)/8);return this.tiles.has(key)?this.tiles.get(key):value;}
   const i=local-960,x=this.worldX(table*256+(i&7)*32,env.origin.x+128),y=(i>>3)*32;
   for(let qy=0;qy<2;qy++)for(let qx=0;qx<2;qx++){if(y+qy*16>=240)continue;const key=this.key(stage,x/16+qx,this.worldY(y+qy*16)/16),pal=this.palettes.get(key),shift=(qy*2+qx)*2;if(pal!==undefined)value=(value&~(3<<shift))|(pal<<shift);}return value;
  }
  collisionByte(address,value){const env=this.context(),m=this.core.cpu.mem;if(!env||env.view.kind!=='horizontal')return value;const at=address-0x680,physical=(at>>6)*256+(at&3)*64,py=((at&63)>>2)*16;if(py>=240)return value;const y=this.worldY(py)/16;for(let q=0;q<4;q++){const x=this.worldX(physical+q*16,env.origin.x+128),code=this.collisions.get(this.key(m[0x30],x/16,y)),shift=6-q*2;if(code!==undefined)value=(value&~(3<<shift))|(code<<shift);}return value;}
  observeCollisionByte(address,value){const env=this.context(),m=this.core.cpu.mem;if(!env||env.view.kind!=='horizontal')return;const at=address-0x680,physical=(at>>6)*256+(at&3)*64,py=((at&63)>>2)*16;if(py>=240)return;const y=this.worldY(py);for(let q=0;q<4;q++){const x=this.worldX(physical+q*16,env.origin.x+128);if(this.model.terrain(m[0x30],x,y)!==null)this.collisions.set(this.key(m[0x30],x/16,y/16),(value>>(6-q*2))&3);}}
  snapshot(){return {format:'contra-world-tiles-v095',tiles:[...this.tiles],palettes:[...this.palettes],collisions:[...this.collisions],queue:this.queue.map(p=>({...p})),nativeCall:this.nativeCall?{...this.nativeCall}:null,frame:this.frame,used:this.used};}
  restore(s){
   if(!s){this.tiles.clear();this.palettes.clear();this.collisions.clear();this.queue=[];this.nativeCall=null;this.frame=-1;this.used=0;return;}
   const integer=(v,max,min=0)=>Number.isInteger(v)&&v>=min&&v<=max,stage=v=>integer(v,7),finite=v=>Number.isFinite(v)&&Math.abs(v)<1e7;
   const point=(st,x,y,unit)=>stage(st)&&integer(x,((this.model.stages?.[st]?.width||65536)+64)/unit,-64/unit)&&integer(y,239/unit);
   if(s.format!=='contra-world-tiles-v095'||!Array.isArray(s.queue)||s.queue.length>4096||!integer(s.frame,255,-1)||!integer(s.used,255))throw Error('Invalid world tile snapshot');
   const load=(a,max,unit)=>{if(!Array.isArray(a)||a.length>262144)throw Error('Invalid world tile map');const out=new Map();for(const entry of a){if(!Array.isArray(entry)||entry.length!==2)throw Error('Invalid world tile entry');const [k,v]=entry,match=typeof k==='string'&&/^(\d+):(-?\d+):(-?\d+)$/.exec(k);if(!match||!point(+match[1],+match[2],+match[3],unit)||!integer(v,max)||out.has(k))throw Error('Invalid world tile value');out.set(k,v);}return out;};
   const tiles=load(s.tiles,255,8),palettes=load(s.palettes,3,16),collisions=load(s.collisions,3,16),queue=[];
   for(const p of s.queue){const unit=p.kind==='tile'?8:16;if(!['tile','pal'].includes(p.kind)||!point(p.stage,p.x/unit,p.y/unit,unit)||!integer(p.value,p.kind==='tile'?255:3))throw Error('Invalid pending world tile');queue.push({...p});}
   let nativeCall=null;if(s.nativeCall){const t=s.nativeCall;if(!stage(t.stage)||!finite(t.near)||!integer(t.start,255)||!integer(t.scroll,255)||!integer(t.returnPC,65535))throw Error('Invalid pending native graphics call');nativeCall={...t};}
   this.tiles=tiles;this.palettes=palettes;this.collisions=collisions;this.queue=queue;this.nativeCall=nativeCall;this.frame=s.frame;this.used=s.used;
  }
 }
 root.WorldTiles095=WorldTiles095;if(typeof module!=='undefined')module.exports=WorldTiles095;
})(globalThis);
