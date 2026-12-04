/* Replace only the art crop belonging to the same native pose key. */
(()=>{
 let originals=null,loading=null;
 window.setActorDensityCandidate=async enabled=>{
  if(enabled&&!originals){loading??=(async()=>{
   const manifest=await fetch('../art/actor-density-candidate/player-manifest.json').then(r=>r.json()),rows=[];
   for(const item of manifest){const image=new Image();image.src=item.image;await image.decode();const pool=item.pool==='base-player'?actors.basePlayerCampaign:item.pool==='stage1-player'?actors.playerCampaign:item.pool==='campaign'?actors.campaign:null,matches=(pool?pool.map((r,i)=>[i,r]):[...actors.frames]).filter(([,r])=>r.source===item.source&&r.index===item.index);if(!matches.length)throw Error('Native pose key missing');for(const [key,r]of matches)rows.push({key,pool,kind:item.pool,original:r,candidate:{...r,tints:new Map(),image,sx:item.crop[0],sy:item.crop[1],sw:item.crop[2],sh:item.crop[3],source:item.image,candidateDensity:Math.min(item.crop[2]/item.native[0],item.crop[3]/item.native[1])}});}
   return rows;})();originals=await loading;
  }
  for(const row of originals||[]){const value=enabled?row.candidate:row.original;if(row.pool)row.pool[row.key]=value;else actors.frames.set(row.key,value);}
  actors.poseCache=new WeakMap();actors.hiddenCache=new WeakMap();
  window.actorDensityAudit={enabled,poses:originals?.length||0,items:(originals||[]).map(r=>({pool:r.kind,index:r.original.index,density:r.candidate.candidateDensity}))};
 };
 campaignReady059.then(()=>{const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.id='actor-density';input.checked=!!campaign059.profile.settings.actorDensity;label.append(input,document.createTextNode(' 高清角色姿态（候选）'));$('settings-menu').querySelector('.settings').append(label);const change=async()=>{try{await setActorDensityCandidate(input.checked);campaign059.profile.settings.actorDensity=input.checked;campaign059.persist(false);paint();}catch(e){input.checked=false;toast(e.message);}};input.onchange=change;if(input.checked)Promise.resolve(window.hdReady).then(change);});
})();
