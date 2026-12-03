window.auditHeart072=async()=>{
 const report={passed:false,glErrors:0,differences:[],states:[],presentationFixture:true,actualBossFight:false};
 await captureHeartBackground072(report);
 const {p,s,origin,canvas,surface,lookup}=window.heartFixture072;
 const tiles=p.bgTileContext.slice(),attrs=p.bgAttrContext.slice(),patterns=p.ptTile.map(t=>t.pix.slice());
 const reset=()=>{p.bgTileContext.set(tiles);p.bgAttrContext.set(attrs);p.ptTile.forEach((t,i)=>t.pix.set(patterns[i]));};
 const put=(id,x,y)=>{const r=lookup.get('17/'+id);for(let k=0;k<16;k++){const tx=x+k%4*8,ty=y+(k>>2)*8,tile=r.tiles[k],attr=(r.palette>>(((k>>2)>=2?2:0)+(k%4>=2?1:0))*2&3)*4;p.ptTile[tile].pix.set(r.patterns[k]);for(let yy=ty;yy<ty+8;yy++)for(let xx=tx;xx<tx+8;xx++){p.bgTileContext[yy*320+xx+32]=tile;p.bgAttrContext[yy*320+xx+32]=attr;}}};
 const raw=[],underlays=[],mask=new Uint8Array(384*256),originalDraw=CanvasRenderingContext2D.prototype.drawImage;
 CanvasRenderingContext2D.prototype.drawImage=function(...args){const result=originalDraw.apply(this,args);if(args[0]===renderer.heartArteries066)underlays.push(this.getImageData(512,576,384,256).data);return result;};
 // Exclude only pixels actually occupied by any native spawner pose,
 // rather than excluding its entire 32px card (the original defect).
 for(const id of [109,110,111]){const c=renderer.smallMouths066.get('17/'+id),d=c.getContext('2d').getImageData(0,0,128,128).data;for(let y=0;y<128;y++)for(let x=0;x<128;x++)if(d[(y*128+x)*4+3])for(const dx of [128,256])mask[(y+128)*384+x+dx]=1;}
 // The attachment is RGBA. Test the vessels themselves, excluding their
 // partially transparent antialias edge and the scenery visible in gaps.
 const artery=renderer.heartArteries066.getContext('2d').getImageData(0,384,384,256).data;
 for(let i=0;i<mask.length;i++)if(artery[i*4+3]<250)mask[i]=1;
 report.checkedVesselPixels=mask.reduce((n,v)=>n+(v===0),0);
 for(const [name,phase,spawner]of [['relaxed',[0,0,0,0],109],['contracted',[1,1,1,1],109],['half-update',[1,1,0,0],109],['spawn-middle',[0,0,0,0],110],['spawn-open',[0,0,0,0],111],['spawn-erased',[0,0,0,0],112],['heart-erased',[2,2,2,2],112]]){
  reset();for(let q=0;q<4;q++)put([[78,82,86],[77,81,85],[80,84,88],[79,83,87]][q][phase[q]],160+q%2*32,80+(q>>1)*32);put(spawner,160,176);
  p.presentationRevision++;const before=JSON.stringify(nes.toJSON()),c=renderer.draw(canvas,p,7,0,origin,false,surface,true,false);
  if(before!==JSON.stringify(nes.toJSON()))throw Error('Drawing mutated core');
  const im=c.getContext('2d').getImageData(128*4,144*4,96*4,64*4);raw.push({name,data:im.data});
  report.states.push({name,heart:structuredClone(renderer.heart066),mouths:renderer.stateStats066.wallMouths});
  await fetch('/capture-'+name,{method:'POST',body:c.toDataURL()});if(renderer.gl.getError())report.glErrors++;
 }
 // Canvas premultiplication can differ by 1 at transparent boundaries.
 const compare=(a,b)=>{let pixels=0,rootPixels=0,maxRootDelta=0,samples=[];for(let o=0;o<a.length;o+=4){const delta=Math.max(Math.abs(a[o]-b[o]),Math.abs(a[o+1]-b[o+1]),Math.abs(a[o+2]-b[o+2]));if(delta)pixels++;if(!mask[o/4]){maxRootDelta=Math.max(maxRootDelta,delta);if(delta>3){rootPixels++;if(samples.length<12)samples.push({x:128+(o/4%384)/4,y:144+Math.floor(o/4/384)/4,delta});}}}return {pixels,rootPixels,maxRootDelta,samples};};
 for(let k=1;k<raw.length;k++)report.differences.push({name:raw[k].name,...compare(raw[0].data,raw[k].data)});
 CanvasRenderingContext2D.prototype.drawImage=originalDraw;report.underlayDifferences=underlays.slice(1).map(a=>compare(underlays[0],a));
 const load=async name=>{const im=await new Promise((yes,no)=>{const i=new Image();i.onload=()=>yes(i);i.onerror=no;i.src='/verification-v072/baseline-source-'+name+'.png';}),c=document.createElement('canvas');c.width=1024;c.height=960;const x=c.getContext('2d');x.drawImage(im,0,0);return x.getImageData(512,576,384,256).data;};
 report.baselineRootFlicker=compare(await load('relaxed'),await load('spawn-erased')).rootPixels;
 if(report.differences.slice(0,-1).some(r=>r.rootPixels))return report;
 report.coreMismatch=0;report.paintWrites=0;
 await campaign059.start(7,'campaign','blue');paused=true;
 const original=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(original,rom);ContraJP.restoreState(original,structuredClone(nes.toJSON()));campaign059.active=false;
 const coreJSON=core=>{const j=core.toJSON();for(const k of ['buffer','bgbuffer','pixrendered'])delete j.ppu[k];return JSON.stringify(j);};
 for(let f=0;f<120;f++){for(const core of [nes,original]){core.buttonDown(1,pad.BUTTON_B);core.frame();}frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);surface.lastKey=null;const before=JSON.stringify(nes.toJSON());paint();if(before!==JSON.stringify(nes.toJSON()))report.paintWrites++;if(coreJSON(nes)!==coreJSON(original))report.coreMismatch++;if(renderer.gl.getError())report.glErrors++;}
 report.passed=report.layoutCoreReadonly&&!report.glErrors&&!report.coreMismatch&&!report.paintWrites&&report.baselineRootFlicker>0&&report.differences.slice(0,-1).every(r=>r.rootPixels===0)&&report.differences.find(r=>r.name==='spawn-open').pixels>0&&report.states.at(-1).heart.quadrants.every(n=>n===2);return report;
};
