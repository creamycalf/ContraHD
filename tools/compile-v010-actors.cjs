const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'art/v010-complete/reference'),read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const n=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(n,fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')));ContraJP.restoreState(n,read(path.join(__dirname,'fixtures-v006/run.json')));n.frame();
const sheets=[];
function add(image,kind,records,legacy=false){sheets.push({image,kind,columns:4,rows:4,records:records.map(r=>{const p={x:r.bounds[0],y:r.bounds[1],w:r.bounds[2],h:r.bounds[3],parts:r.parts};return {cell:legacy?r.index:r.cell,index:r.index,key:ContraJP.shapeKey(n.ppu,p),mirrorKey:ContraJP.shapeKey(n.ppu,p,true),bounds:r.bounds,source:r.file,palette:r.palette};})});}
for(const kind of ['player','enemy'])add(`v009-faithful/${kind}-source-poses-v009.png`,kind,read(path.join(root,`art/v009-faithful/reference/${kind}-pose-map.json`)),true);
for(const page of read(path.join(dir,'player-pages.json')))add('v010-complete/'+(page.name==='player-special-0'?'player-special-fixed-0':page.name)+'.png','player',page.records);
add('v010-complete/player-water-0.png','player',read(path.join(dir,'water-extra.json')).records.map((r,cell)=>({...r,cell})));
for(const page of read(path.join(dir,'final-pages.json')))add('v010-complete/'+page.name+'.png','player',page.records);
add('v010-complete/player-terminal.png','player',read(path.join(dir,'terminal.json')));
// The terminal flash arrives after a native CHR bank change. Keep the hash
// captured at that exact frame, never recompute it in the opening CHR bank.
for(const [i,r]of read(path.join(dir,'terminal.json')).entries()){sheets[sheets.length-1].records[i].key=r.key;sheets[sheets.length-1].records[i].mirrorKey=r.mirrorKey;}
fs.writeFileSync(path.join(dir,'actor-sheets.json'),JSON.stringify(sheets,null,2));console.log(sheets.map(s=>({image:s.image,poses:s.records.length})));
