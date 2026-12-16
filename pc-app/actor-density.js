/* Replace only the art crop belonging to the same native pose key. */
(()=>{
 const rows=new Map();let manifest,loading=Promise.resolve(),allEnabled=false,trialBossEnabled=false;
 const isTrialBoss=item=>item.pool==='campaign'&&String(item.index).startsWith('energy-boss-0/');
 const prepare=filter=>loading=loading.catch(()=>{}).then(async()=>{
  await window.hdReady;
  const items=await(manifest??=fetch('../art/actor-density-candidate/player-manifest.json').then(r=>{if(!r.ok)throw Error('角色候选清单读取失败');return r.json();}));
  for(const item of items.filter(filter)){
   const id=[item.pool,item.source,item.index].join('/');if(rows.has(id))continue;
   const image=new Image();image.src=item.image;await image.decode();
   const pool=item.pool==='base-player'?actors.basePlayerCampaign:item.pool==='stage1-player'?actors.playerCampaign:item.pool==='campaign'?actors.campaign:null;
   const matches=(pool?pool.map((r,i)=>[i,r]):[...actors.frames]).filter(([,r])=>r.source===item.source&&r.index===item.index);
   if(!matches.length)throw Error('Native pose key missing: '+item.index);
   rows.set(id,matches.map(([key,r])=>({key,pool,kind:item.pool,original:r,boss:isTrialBoss(item),candidate:{...r,tints:new Map(),image,sx:item.crop[0],sy:item.crop[1],sw:item.crop[2],sh:item.crop[3],source:item.image,candidateDensity:Math.min(item.crop[2]/item.native[0],item.crop[3]/item.native[1])}})));
  }
 });
 const apply=()=>{
  const prepared=[...rows.values()].flat();
  for(const row of prepared){const value=allEnabled||trialBossEnabled&&row.boss?row.candidate:row.original;if(row.pool)row.pool[row.key]=value;else actors.frames.set(row.key,value);}
  actors.poseCache=new WeakMap();actors.hiddenCache=new WeakMap();
  window.actorDensityAudit={enabled:allEnabled,trialBossEnabled,poses:prepared.length,items:prepared.map(r=>({pool:r.kind,index:r.original.index,density:r.candidate.candidateDensity}))};
 };
 window.setActorDensityCandidate=async enabled=>{allEnabled=!!enabled;if(allEnabled)await prepare(()=>true);apply();};
 window.setTrialBossArt=async enabled=>{trialBossEnabled=!!enabled;if(trialBossEnabled)await prepare(isTrialBoss);apply();};
 campaignReady059.then(()=>{const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.id='actor-density';input.checked=!!campaign059.profile.settings.actorDensity;label.append(input,document.createTextNode(' 高清角色姿态（候选）'));$('settings-menu').querySelector('.settings').append(label);const change=async()=>{try{await setActorDensityCandidate(input.checked);campaign059.profile.settings.actorDensity=input.checked;campaign059.persist(false);paint();}catch(e){input.checked=false;toast(e.message);}};input.onchange=change;if(input.checked)Promise.resolve(window.hdReady).then(change);});
})();
