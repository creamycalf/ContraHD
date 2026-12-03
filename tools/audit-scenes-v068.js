window.auditScenes068=async()=>{
 verifying=true;await pcReady;await campaignReady059;if(!await hdReady)throw Error('HD preparation failed');await audio.init();
 const report={passed:false,fixture:true,fullCampaignClear:false,glErrors:0,missing:[],nativeMismatch:0,paintMutations:0,entries:[],routes:[],ending:[],mechanical:[]},capture=async(n,c=screen)=>fetch('/capture-'+n,{method:'POST',body:c.toDataURL()});
 const readonly=()=>{const before=JSON.stringify(nes.toJSON());paint();if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;if(renderer.gl.getError())report.glErrors++;};
 for(let st=0;st<8;st++){
  await campaign059.start(st,'campaign',st%2?'red':'blue');paused=true;readonly();report.entries.push({stage:st+1,lives:nes.cpu.mem[0x32]+1,hd:renderer.statesReady066,origin:renderer.wholeStats.origin});
  campaign059.active=false;const original=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(original,rom);ContraJP.restoreState(original,structuredClone(nes.toJSON()));
  for(let f=0;f<90;f++){
   for(const core of [nes,original]){core.buttonDown(1,pad.BUTTON_RIGHT);core.buttonDown(1,pad.BUTTON_B);if(f%40<18)core.buttonDown(1,pad.BUTTON_A);else core.buttonUp(1,pad.BUTTON_A);core.frame();}
   frame++;clock=frame/60;updateLevel();if(f%15===0){readonly();if(!nes.cpu.mem.every((v,i)=>v===original.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===original.ppu.spriteMem[i]))report.nativeMismatch++;}
  }
 }
 for(const st of [3,5,7,8]){
  const path=st===3?'/verification-v018/source/waterfall-probe.json':'/verification-v035/source/stage-'+st+'-route.json';
  const route=await fetch(path).then(r=>r.json());if(!route.checkpoints){report.routes.push({stage:st,skip:'no native checkpoints'});continue;}
  for(const cp of route.checkpoints.filter((_,i)=>i%3===0)){
   const root=st===3?'/verification-v018/source/':'/verification-v035/source/';const filename=cp.file||(cp.name?cp.name+'.json':null);if(!filename)continue;const response=await fetch(root+filename);if(!response.ok)continue;
   createCore();ContraJP.restoreState(nes,await response.json());started=true;booting=false;paused=true;actors.reset();lastLevel=-1;frame=cp.f??cp.frame;clock=frame/60;nes.frame();updateLevel();surface.lastKey=null;readonly();
   report.routes.push({stage:st,f:cp.f??cp.frame,origin:renderer.wholeStats.origin,ground:renderer.groundStats,guardian:renderer.stateStats066?.guardian,spikes:renderer.stateStats066?.spikeRestorations});await capture('route-'+st+'-'+(cp.f??cp.frame));
  }
 }
 await auditNativeTruck068(report);
 const atlas=renderer.stageAtlases[2],recipes=[...atlas.recipes.values()].flat().filter(r=>r.config===2&&[7,8,9,71,74,91,92].includes(r.id));
 const sheet=document.createElement('canvas');sheet.width=128*recipes.length;sheet.height=150;const sx=sheet.getContext('2d');
 for(const [i,r]of recipes.entries()){sx.drawImage(atlas.art,r.slot%16*128,Math.floor(r.slot/16)*128,128,128,i*128,0,128,128);sx.fillStyle='#fff';sx.fillText(String(r.id),i*128+10,145);}await capture('stage3-machines',sheet);

 await runCorrectionLayoutFixtures(report);
 report.clipFixtures=[];
 for(const rec of actors.campaign.filter(r=>r.config===9&&[104,139].includes(r.code))){
  const ppu=Object.create(nes.ppu);ppu.nes={cpu:{mem:nes.cpu.mem.slice()}};ppu.nes.cpu.mem[0x30]=3;ppu.f_spVisibility=1;ppu.f_spClipping=1;ppu.clipToTvSize=false;ppu.f_bgVisibility=0;ppu.scanlineSecondaryOAM=new Uint8Array(240*32);ppu.scanlineSpriteCount=new Uint8Array(240);ppu.hdEntitySet=()=>new Set();ppu.spriteMem=new Uint8Array(256);ppu.entityOwners=new Int16Array(64).fill(-1);
  const [bx,by,w,h]=rec.bounds,parts=rec.parts.map((r,i)=>({...r,x:r.x+120,y:r.y+90,oam:i})),p={x:120+bx,y:90+by,w,h,bottom:90+by+h,parts},s={...rec,...p};
  parts.forEach((t,i)=>ppu.spriteMem.set([t.y-1,t.tile,t.attr,t.x],i*4));
  const c=document.createElement('canvas');c.width=1024;c.height=960;const x=c.getContext('2d');
  const draw=drop=>{x.clearRect(0,0,1024,960);for(let y=0;y<240;y++){const a=drop?[]:parts.filter(t=>y>=t.y&&y<t.y+16);ppu.scanlineSpriteCount[y]=a.length;for(let k=0;k<a.length;k++)ppu.scanlineSecondaryOAM.set([a[k].y-1,a[k].tile,a[k].attr,a[k].x],y*32+k*4);}x.save();actors.clipRaster(x,ppu,p,s);x.fillStyle='#fff';x.fillRect(p.x*4,p.y*4,p.w*4,p.h*4);x.restore();return new Uint32Array(x.getImageData(0,0,1024,960).data.buffer);};
  const a=draw(false),b=draw(true),stable=a.every((v,i)=>v===b[i]),visible=b.some(v=>v!==0);ppu.f_spVisibility=0;const hidden=draw(true).every(v=>v===0);report.clipFixtures.push({code:rec.code,stable,visible,hidden,nativePoseOnly:true});
 }
 // Exact original boss art remains alpha-authoritative; the new metal is
 // bounded to the original source cells, positions and pose dimensions.
 for(const s of actors.campaign.filter(r=>r.config===16&&r.material065)){
  report.mechanical.push({index:s.index,nativeBounds:s.bounds,material:true});
  if(s.cell<3){const c=document.createElement('canvas');c.width=c.height=320;const x=c.getContext('2d');x.fillStyle='#17232a';x.fillRect(0,0,320,320);x.drawImage(s.image,s.sx,s.sy,s.sw,s.sh,25,15,270,290);await capture('mechanical-'+s.cell,c);}
 }
 campaign059.active=false;
 for(const f of [0,180,360,540,720,1080,1260,1800,3600,5760]){
  createCore();ContraJP.restoreState(nes,await fetch('/verification-v048/state-ending-native-'+f+'.json').then(r=>r.json()));started=true;booting=false;paused=true;lastLevel=-1;nes.frame();updateLevel();readonly();await capture('ending-'+f);
  const before=new Uint32Array(ctx.getImageData(0,0,1024,960).data.buffer);readonly();const after=new Uint32Array(ctx.getImageData(0,0,1024,960).data.buffer),pausedStable=before.every((v,i)=>v===after[i]);
  report.ending.push({f,phase:nes.cpu.mem[0x19],crew:ending048.crew065,rotor:ending048.rotor065,presentation:ending048.last,pausedStable});
 }
 report.passed=report.nativeTruck.passed&&report.dynamic?.length>=20&&report.dynamic.every(r=>r.passed&&r.nativeReadonly)&&report.paintMutations===0&&report.nativeMismatch===0&&report.glErrors===0&&report.layoutCoreReadonly&&report.entries.every(r=>r.lives===99&&r.hd)&&report.mechanical.length>=6&&report.ending.find(r=>r.f===180)?.crew?.length>0&&report.clipFixtures.every(r=>r.stable&&r.visible&&r.hidden)&&report.ending.every(r=>r.pausedStable)&&report.snowWaterMotion?.changed>report.snowWaterMotion?.pixels*.4;
 return report;
};
