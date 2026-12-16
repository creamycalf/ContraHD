/* Native source-supertile locations; spawn triggers are not drawing anchors. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const stage=read('art/v018-worlds/campaign.json').stages.find(s=>s.stage===7);
const records=read('art/v018-worlds/source-topology.json').filter(r=>r.config===6);
const pill=records.find(r=>r.tiles.join(',')==='32,33,33,34,38,48,49,39,38,48,49,39,35,36,36,37');
const door=records.find(r=>r.tiles.join(',')==='246,48,49,39,246,48,49,39,246,48,49,39,246,48,49,39');
if(!pill||!door)throw Error('Native fixed object patterns changed');
const regions=[];
for(const screen of stage.screens)for(let i=0;i<screen.supertiles.length;i++){
 const id=screen.supertiles[i];if(id!==pill.id&&id!==door.id)continue;
 const x=screen.index*256+(i%8)*32,y=16+Math.floor(i/8)*32;
 // Door continuation/destruction changes the following two 32px rows too.
 const box=[x,y,x+32,id===door.id?240:y+32];
 const boxes=[];for(let row=0;row<4;row++){
  const x0=Math.max(box[0],row*960-64),x1=Math.min(box[2],row*960+1024);
  if(x1<=x0)continue;
  boxes.push({row,box:[(x0-row*960+64)*1335/1088,(row*240+y)*1178/960,(x1-row*960+64)*1335/1088,(row*240+box[3])*1178/960]});
 }
 regions.push({kind:id===pill.id?'pillbox':'armored-door',config:6,sourceSupertile:id,nativeBox:box,sourceBoxes:boxes,backgroundInstruction:'Only wall/base behind object; keep installed independent appearance until native-state assets are ready',states:'Native intact/open/destroyed tile states; no new timers',installed:false});
}
const report={status:'候选',source:'art/v018-worlds/campaign.json and source-topology.json (decoded native JP ROM)',sourceSHA256:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'art/v018-worlds/campaign.json'))).digest('hex'),regions,scope:'Exact initial source tile footprints and door continuation. Does not claim complete enemy inventory or runtime state verification. Claws/spikes/carts/mortar remain separate existing native-driven layers; never bake them into new scenery.',coverageComplete:false};
fs.writeFileSync(path.join(root,'art/structure-redraw/stage-7/screens/fixed-regions.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify(regions));
