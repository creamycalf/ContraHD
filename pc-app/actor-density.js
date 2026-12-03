/* Replace only the art crop belonging to the same native pose key. */
(()=>{
 let originals=null,loading=null;
 window.setActorDensityCandidate=async enabled=>{
  if(enabled&&!originals){loading??=(async()=>{
   const manifest=await fetch('../art/actor-density-candidate/player-manifest.json').then(r=>r.json()),rows=[];
   for(const item of manifest){const image=new Image();image.src=item.image;await image.decode();const matches=[...actors.frames].filter(([,r])=>r.source===item.source&&r.index===item.index);if(!matches.length)throw Error('Native pose key missing');for(const [key,r]of matches)rows.push({key,original:r,candidate:{...r,image,sx:item.crop[0],sy:item.crop[1],sw:item.crop[2],sh:item.crop[3],source:item.image,candidateDensity:Math.min(item.crop[2]/item.native[0],item.crop[3]/item.native[1])}});}
   return rows;})();originals=await loading;
  }
  for(const row of originals||[])actors.frames.set(row.key,enabled?row.candidate:row.original);
  window.actorDensityAudit={enabled,poses:originals?.length||0,items:(originals||[]).map(r=>({index:r.original.index,density:r.candidate.candidateDensity}))};
 };
 campaignReady059.then(()=>{const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.id='actor-density';input.checked=!!campaign059.profile.settings.actorDensity;label.append(input,document.createTextNode(' 主角向上瞄准高清姿态（候选）'));$('settings-menu').querySelector('.settings').append(label);const change=async()=>{try{await setActorDensityCandidate(input.checked);campaign059.profile.settings.actorDensity=input.checked;campaign059.persist(false);paint();}catch(e){input.checked=false;toast(e.message);}};input.onchange=change;if(input.checked)Promise.resolve(window.hdReady).then(change);});
})();
