/* Verify decoded JP map against background pixels actually produced by the ROM.
 * No state edits: the existing source seed and recorded controller inputs only. */
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'art/v017-whole-map/reference'),layout=JSON.parse(fs.readFileSync(path.join(O,'stage1-jp-layout.json'),'utf8')),records=JSON.parse(fs.readFileSync(path.join(R,'art/v011-campaign/reference/background-records.json'),'utf8')),all=new Map(records.filter(r=>[0,13].includes(r.config)).map(r=>[r.config+'/'+r.id,r]));
const rom=fs.readFileSync(path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes')),n=new jsnes.NES({emulateSound:true,onFrame:()=>{}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(R,'tools/stage-1.json'),'utf8')));
const route=JSON.parse(fs.readFileSync(path.join(R,'verification-v013/source/final-replay.json'),'utf8'));let camera=0,last=n.cpu.mem[0xfd];const report={kind:'complete-JP-map-vs-live-ROM-background',frames:0,samples:0,matched:0,mismatch:0,byScreen:{},examples:[],layoutMatched:0,layoutDifferences:{},sourceMode:'recorded-buttons-only'};
// Observe the native CPU's own RLE writes BEFORE bridge destruction, wall-gun
// opening, CHR wind animation or palette cycling can change the visible image.
report.decodedScreens={};const streams=new Map(),cpuWrite=n.cpu.write.bind(n.cpu);
const seed=Array.from(n.cpu.mem.slice(0x600,0x638));report.decodedScreens[0]={kind:'untouched-initial-native-layout',count:56,matches:seed.every((v,i)=>v===layout.screens[0].supertiles[i])};
const nextSeed=Array.from(n.cpu.mem.slice(0x640,0x678));report.decodedScreens[1]={kind:'untouched-initial-preloaded-native-layout',count:56,matches:nextSeed.every((v,i)=>v===layout.screens[1].supertiles[i])};
n.cpu.write=function(address,value){
 if(address>=0x600&&address<0x680&&this.REG_PC>=0xe0b2&&this.REG_PC<=0xe110){
  const pointer=this.mem[0]+this.mem[1]*256,screen=layout.screens.find(s=>s.address===pointer),index=(address-0x600)&63;
  if(screen&&index<56){let row=streams.get(pointer);if(!row){row={values:new Uint8Array(56),seen:new Set()};streams.set(pointer,row)}row.values[index]=value;row.seen.add(index);if(row.seen.size===56)report.decodedScreens[screen.screen]={kind:'observed-native-ROM-RLE-writes',count:56,matches:row.values.every((v,i)=>v===screen.supertiles[i])};}
 }
 return cpuWrite(address,value);
};
for(let f=0;f<route.inputs.length;f++){
 for(let b=0;b<8;b++)route.inputs[f].includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();report.frames++;
 const m=n.cpu.mem,dx=(m[0xfd]-last+256)%256;last=m[0xfd];if(dx<8)camera+=dx;if(m[0x30]!==0||m[0x2c]!==4||f%30)continue;
 const p=n.ppu,base=p.f_bgPatternTable?256:0,visibleCamera=camera-dx;
 for(let y=16;y<240;y+=8)for(let x=0;x<256;x+=8){const wx=x+visibleCamera;if(wx>=3328)continue;const sc=wx>>8,s=layout.screens[sc],r=all.get(s.config+'/'+s.supertiles[((y-16)>>5)*8+((wx&255)>>5)]),lx=wx&31,ly=(y-16)&31,k=(ly>>3)*4+(lx>>3),j=y*320+x+32,actual=p.ptTile[base+p.bgTileContext[j]].pix[(p.bgUVContext[j]>>3)*8+(p.bgUVContext[j]&7)],expected=r.patterns[k][(ly&7)*8+(lx&7)],pal=(r.palette>>(((ly>=16?2:0)+(lx>=16?1:0))*2)&3)*4;
  // Compare pixel indices and native attributes, independent of palette cycling.
  const row=report.byScreen[sc]||(report.byScreen[sc]={samples:0,matched:0});report.samples++;row.samples++;
  if(p.bgTileContext[j]===r.tiles[k]&&p.bgAttrContext[j]===pal)report.layoutMatched++;else{const key=sc+'/'+r.id.toString(16);report.layoutDifferences[key]=(report.layoutDifferences[key]||0)+1;}
  if(actual===expected&&p.bgAttrContext[j]===pal){report.matched++;row.matched++;}else{report.mismatch++;if(report.examples.length<20)report.examples.push({f,screen:sc,x,y,wx,actual,expected,attr:p.bgAttrContext[j],pal});}
 }
}
report.ratio=report.matched/report.samples;report.layoutRatio=report.layoutMatched/report.samples;report.stage1Clear=n.cpu.mem[0x30]===1;report.passed=report.stage1Clear&&Object.keys(report.decodedScreens).length===13&&Object.values(report.decodedScreens).every(s=>s.matches);
report.notes='Exact layout validation uses the original CPU RLE writes, 13 x 56 block IDs. Live pixel differences include native animated CHR, bridge destruction, opened wall guns and fortress destruction; they are reported, not hidden or asserted identical.';
fs.writeFileSync(path.join(O,'source-verification.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
