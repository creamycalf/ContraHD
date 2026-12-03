window.runDepthPreviewAudit=async()=>{
 verifying=true;paused=true;booting=false;
 const report={passed:false,nativeFrames:0,paintMutations:0,glErrors:0,events:[],fireFirstFrame:null,firePose:null,fullCampaignClear:false,physicalAndroidTested:false};
 const c=document.createElement('canvas');c.width=1024;c.height=960;const x=c.getContext('2d');
 for(const stage of [1,3,5,6,7,8]){
  const seedPath=stage===3?'verification-v034/source/entry-99.json':stage===6?'verification-v035/source/entry-6-99.json':'tools/stage-'+stage+'.json';
  const seed=await fetch('/'+seedPath).then(r=>r.json());createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;camera={x:0,y:0};updateLevel();releaseKeys();
  if(stage===3||stage===6){
   const route=await fetch(stage===3?'/verification-v034/source/route.json':'/verification-v035/source/stage-6-route.json').then(r=>r.json());
   for(let f=0;f<(stage===3?1801:3600);f++){
    for(let b=0;b<8;b++)route.inputs[f].includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);nes.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);report.nativeFrames++;
    if(stage===6&&f%6===0){let found=null;for(let e=2;e<26;e++){const p=ContraJP.getEntity(nes.ppu,e);if(!p)continue;const pose=actors.resolveEnemy(nes,p,e-10);if(pose&&[191,192,193,194].includes(pose.code)&&/cold-heat-hazards/.test(pose.source)){found={code:pose.code,source:pose.source,bounds:[p.x,p.y,p.w,p.h]};break;}}if(found){report.fireFirstFrame=f;report.firePose=found;break;}}
   }
  }else for(let f=0;f<96;f++){nes.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);report.nativeFrames++;}
  surface.update(nes);surface.lastKey=frame;paint();const before=JSON.stringify(nes.toJSON()),row={stage,max:{},samples:0};
  for(let k=0;k<=220;k++){
   const t=k/10;x.clearRect(0,0,1024,960);particles.paint(x,stage-1,t,camera,nes,surface,renderer);row.samples++;
   for(const key of ['leaves','snow','dust','embers','mist','meteors','lightning','spores','arc']){
    const value=particles.lastWeather[key]||0;if(value>(row.max[key]||0)){row.max[key]=value;row[key+'Time']=t;}
   }
  }
  const key=stage===1?'meteors':stage===3?'lightning':stage===5?'meteors':stage===6?'embers':stage===7?'arc':'lightning';clock=row[key+'Time']??2.5;paint();await fetch('/capture-event-'+stage,{method:'POST',body:screen.toDataURL()});
  if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;if(renderer.gl.getError())report.glErrors++;
  report.events.push(row);await fetch('/progress',{method:'POST',body:JSON.stringify({stage,row,fireFirstFrame:report.fireFirstFrame})});
 }
 const by=n=>report.events.find(r=>r.stage===n)?.max||{};
 report.passed=!report.paintMutations&&!report.glErrors&&by(1).leaves>0&&by(1).meteors>0&&by(3).mist>0&&by(3).lightning>0&&by(5).snow>0&&by(5).meteors>0&&by(6).embers>0&&by(7).arc>0&&by(8).spores>0&&by(8).lightning>0;return report;
};
