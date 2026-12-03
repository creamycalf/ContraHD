/* Full-world coordinates and terrain, independent of the NES 8-bit viewport.
 * Source topology is decoded once; observed native destruction overrides cells.
 * Does not patch RAM or invent offscreen enemies. */
(function(root){
 'use strict';
 class CampaignWorld088 {
  constructor(campaign,records){
   this.records=new Map(records.map(r=>[r.config+'/'+r.id,r]));
   this.stages=campaign.stages.map(s=>this.decode(s));this.stage=0;this.actors=new Map();this.nextActor=1;this.nativeBindings=new Map();this.nativeStage=null;
  }
  decode(source){
   const vertical=source.kind==='vertical',rooms=source.kind==='rooms';
   const width=rooms?256:source.dimensions[0],height=vertical?source.screen_count*240:240;
   const views=rooms?[...new Set(source.screens.map(p=>p.view))]:[0],maps=new Map();
   for(const view of views)maps.set(view,new Uint8Array(Math.ceil(width/16)*Math.ceil(height/16)));
   const columns=Math.ceil(width/16),limits=source.header.slice(9,12);
   for(const page of source.screens){
    const cells=maps.get(rooms?page.view:0);
    for(let k=0;k<page.supertiles.length;k++){
     const rec=this.records.get(page.config+'/'+page.supertiles[k]);if(!rec)throw Error('Missing native topology '+page.config+'/'+page.supertiles[k]);
     const bx=(vertical||rooms?0:page.index*256)+(k%8)*32;
     const by=(vertical?(source.screen_count-1-page.index)*240:16)+Math.floor(k/8)*32;
     for(let qy=0;qy<2;qy++)for(let qx=0;qx<2;qx++){
      const tile=rec.tiles[qy*8+qx*2],code=!tile?0:tile<limits[0]?1:tile<limits[1]?0:tile<limits[2]?2:3;
      const x=bx+qx*16,y=by+qy*16;if(x>=0&&x<width&&y>=0&&y<height)cells[Math.floor(y/16)*columns+Math.floor(x/16)]=code;
     }
    }
   }
   return {source,kind:source.kind,width,height,columns,maps,changes:new Map()};
  }
  terrain(stage,x,y,view=0){
   const s=this.stages[stage];if(!s||!Number.isFinite(x)||!Number.isFinite(y))throw Error('Invalid world coordinate');
   if(x<0||x>=s.width||y<0||y>=s.height)return null;
   const map=s.maps.get(view);if(!map)throw Error('Unknown native room view '+view);
   const cell=Math.floor(y/16)*s.columns+Math.floor(x/16),key=view+':'+cell;
   return s.changes.has(key)?s.changes.get(key):map[cell];
  }
  setTerrain(stage,x,y,code,view=0){
   if(!Number.isInteger(code)||code<0||code>3)throw Error('Invalid collision code');
   if(this.terrain(stage,x,y,view)===null)throw Error('Terrain edit outside world');
   const s=this.stages[stage],cell=Math.floor(y/16)*s.columns+Math.floor(x/16);s.changes.set(view+':'+cell,code);
  }
  observe(stage,origin,readCode,view=0){
   // Only fully visible 16px cells may supply live collision state.
   let count=0;const s=this.stages[stage];
   for(let wy=Math.ceil((origin.y+16)/16)*16;wy+16<=Math.min(origin.y+224,s.height);wy+=16)
    for(let wx=Math.ceil(origin.x/16)*16;wx+16<=Math.min(origin.x+256,s.width);wx+=16){
     const code=readCode(wx+8-origin.x,wy+8-origin.y);this.setTerrain(stage,wx,wy,code,view);count++;
    }
   return count;
  }
  viewport(stage,origin,aspect=16/9){
   if(!Number.isFinite(aspect)||aspect<=0)throw Error('Invalid aspect');const s=this.stages[stage],height=240,width=Math.max(256,height*aspect);
   const x=s.width>=width?Math.max(0,Math.min(origin.x,s.width-width)):(s.width-width)/2;
   const y=Math.max(0,Math.min(origin.y,Math.max(0,s.height-height)));
   return {stage,x,y,width,height,kind:s.kind,requiresWorldExtension:s.width<width};
  }
  project(view,x,y,outputHeight=960){const scale=outputHeight/view.height;return {x:(x-view.x)*scale,y:(y-view.y)*scale};}
  unproject(view,x,y,outputHeight=960){const scale=outputHeight/view.height;return {x:view.x+x/scale,y:view.y+y/scale};}
  inActivityBounds(view,actor,margin=32){return actor.x+actor.width>=view.x-margin&&actor.x<=view.x+view.width+margin&&actor.y+actor.height>=view.y-margin&&actor.y<=view.y+view.height+margin;}
  addActor(actor){
   for(const k of ['x','y','width','height'])if(!Number.isFinite(actor[k]))throw Error('Invalid actor '+k);
   const id=this.nextActor++;this.actors.set(id,{...actor,id});return id;
  }
  moveActor(id,dx,dy){if(!Number.isFinite(dx)||!Number.isFinite(dy))throw Error('Invalid displacement');const actor=this.actors.get(id);if(!actor)throw Error('Unknown actor');actor.x+=dx;actor.y+=dy;return actor;}
  attachNativeCore(core){
   if(core.wideGeneration088)return;
   const tokens=core.wideGeneration088=new Uint32Array(32),write=core.cpu.write.bind(core.cpu);
   core.cpu.write=function(address,value){
    if(address>=0x4b8&&address<0x4c8&&value&&(!this.mem[address]||this.REG_PC===0xedb1))tokens[address-0x4b8]++;
    if(address>=0x388&&address<0x398&&value&&!this.mem[address])tokens[16+address-0x388]++;
    return write(address,value);
   };
  }
  syncNative(mem,origin,generations){
   // Migration bridge: observe real slots only. Never synthesize future enemies
   // or keep retired native actors alive as fake offscreen combatants.
   const stage=mem[0x30];if(this.nativeStage!==stage){for(const b of this.nativeBindings.values())this.actors.delete(b.id);this.nativeBindings.clear();this.nativeStage=stage;}
   const events=[];
   const groups=[{kind:'enemy',count:16,active:0x4b8,x:0x33e,y:0x324,type:0x528},{kind:'bullet',count:16,active:0x388,x:0x3c8,y:0x3b8,type:0x388}];
   for(const group of groups)for(let slot=0;slot<group.count;slot++){
    const key=group.kind+':'+slot,active=mem[group.active+slot],generation=generations?.[(group.kind==='enemy'?0:16)+slot]||0;let previous=this.nativeBindings.get(key);if(previous&&previous.generation!==generation){this.actors.delete(previous.id);this.nativeBindings.delete(key);events.push({kind:'retire',id:previous.id,key});previous=null;}
    if(!active){if(previous){this.actors.delete(previous.id);this.nativeBindings.delete(key);events.push({kind:'retire',id:previous.id,key});}continue;}
    const px=mem[group.x+slot],py=mem[group.y+slot];
    if(!previous){const id=this.addActor({kind:group.kind,slot,stage,x:origin.x+px,y:origin.y+py,width:0,height:0,nativeType:mem[group.type+slot],nativeRoutine:active,observedOnly:true});this.nativeBindings.set(key,{id,px,py,generation,origin:{...origin}});events.push({kind:'spawn',id,key});}
    else{const actor=this.actors.get(previous.id),delta=(now,old)=>((now-old+128)%256+256)%256-128;actor.x+=origin.x-previous.origin.x+delta(px,previous.px);actor.y+=origin.y-previous.origin.y+delta(py,previous.py);actor.nativeType=mem[group.type+slot];actor.nativeRoutine=active;previous.px=px;previous.py=py;previous.origin={...origin};}
   }
   return {stage:stage+1,actors:this.nativeBindings.size,events,fullWorldSimulation:false};
  }
  reset(){this.actors.clear();this.nativeBindings.clear();this.nativeStage=null;this.nextActor=1;for(const s of this.stages)s.changes.clear();}
  snapshot(){return {format:'contra-wide-world-v088',nextActor:this.nextActor,actors:[...this.actors.values()].filter(a=>!a.observedOnly).map(a=>({...a})),changes:this.stages.map(s=>[...s.changes])};}
  restore(snapshot){
   if(snapshot?.format!=='contra-wide-world-v088'||snapshot.changes?.length!==this.stages.length)throw Error('Invalid wide-world snapshot');
   const actors=new Map();for(const a of snapshot.actors){for(const k of ['id','x','y','width','height'])if(!Number.isFinite(a[k]))throw Error('Invalid saved actor');if(actors.has(a.id))throw Error('Duplicate actor');actors.set(a.id,{...a});}
   const changes=snapshot.changes.map((entries,i)=>new Map(entries.map(([key,code])=>{const m=/^(\d+):(\d+)$/.exec(key),s=this.stages[i];if(!m||!s.maps.has(Number(m[1]))||Number(m[2])>=s.columns*Math.ceil(s.height/16)||!Number.isInteger(code)||code<0||code>3)throw Error('Invalid terrain snapshot');return [key,code];})));
   if(!Number.isSafeInteger(snapshot.nextActor)||snapshot.nextActor<1||[...actors.keys()].some(k=>k>=snapshot.nextActor))throw Error('Invalid next actor');
   this.actors=actors;this.nativeBindings.clear();this.nativeStage=null;this.nextActor=snapshot.nextActor;changes.forEach((map,i)=>this.stages[i].changes=map);
  }
 }
 root.CampaignWorld088=CampaignWorld088;
 if(typeof module!=='undefined')module.exports=CampaignWorld088;
})(globalThis);
