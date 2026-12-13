const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../verification-current');
const read=(d,f='report')=>JSON.parse(fs.readFileSync(path.join(root,'v116-'+d,f+'.json'),'utf8'));
const [dev,pkg,liveDev,livePkg,normal]=process.argv.slice(2);
const baseline=JSON.parse(fs.readFileSync(path.join(root,'v115-r5-pkg/report.json')));
const first=read(dev),second=read(pkg);
for(const a of [first,second]){
 assert(!a.error&&!a.control.loadError);
 assert.deepEqual(a.control.checkpoints,baseline.control.checkpoints);
 const keys=Object.keys(a).filter(k=>/^\d-\d+$/.test(k));
 for(const k of keys){
  assert.equal(a[k].stats.gl,0);
  assert.equal(a[k].frame,second[k].frame);
  assert.deepEqual(a[k].stats.tiles,second[k].stats.tiles);
 }
 assert(keys.some(k=>a[k].stats.states?.wallMouths?.filter(c=>c.config===17&&c.y===176).length===2));
 const movie=a.film.filter(x=>x.phase>0&&x.phase<5);
 assert(movie.every(x=>x.hd==='ending-hd'));
 assert(movie.some(x=>x.art.origin?.n>=3));
 assert(movie.some(x=>x.art.explosions>0));
 const cards=a.ending.filter(x=>x.phase===5);
 assert(cards.every(x=>x.thanks.photos.every(n=>n>0)&&!x.fx&&!x.error));
 assert.equal(new Set(cards.map(x=>x.thanks.card)).size,5);
 assert(cards.at(-1).thanks.complete);
 assert.equal(a.ending.at(-1).mode,5);
 console.log(keys.length,'samples,',movie.length,'film frames checked,',cards.at(-1).thanks.visibleCharacters,'characters');
}
for(const name of [liveDev,livePkg,normal]){
 const a=read(name,'live');assert(!a.error);
 if(name!==normal){
  assert.deepEqual(a.on,[30,3]);assert.deepEqual(a.defaults,[99,3]);
  assert(a.shot.peak>=3&&a.drop0&&a.drop4);
  assert.equal(a.ground.changes,0);assert.equal(a.ground.gl,0);
  for(const k of [0,4]){
   assert(!a['fx'+k].error&&!a['fx'+k].save);
   assert(a[k].some(r=>r[4]>100&&r[8]==='protected116'&&r[6]===3&&r[5]===28));
  }
 }
 for(const stage of [0,2,4,6]){
  const frames=[];let last=null,time=0;
  for(const r of a[stage]){
   time+=r[1];
   if(r[0]!==last){if(last!==null)frames.push(time);last=r[0];time=0}
  }
  frames.sort((a,b)=>a-b);
  console.log(name,stage+1,frames.length,...[frames.reduce((a,b)=>a+b)/frames.length,frames[Math.floor(frames.length*.95)],frames.at(-1)].map(x=>x.toFixed(2)));
 }
 let x=null;
 for(const row of a[4]){const now=row[11];if(now==null)continue;if(x!=null)assert(now>=x||now-x< -1100);x=now}
 assert(x!=null);
}
