window.runDepthPreviewAudit=async()=>{
 verifying=true;paused=true;booting=false;
 const [seed,route]=await Promise.all([fetch('/verification-v034/source/entry-99.json').then(r=>r.json()),fetch('/verification-v034/source/route.json').then(r=>r.json())]);
 createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;camera={x:0,y:0};updateLevel();releaseKeys();
 for(let f=0;f<1801;f++){for(let b=0;b<8;b++)route.inputs[f].includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);nes.frame();frame++;updateLevel();actors.advance(nes,camera);}
 surface.update(nes);renderer.farEnabled=false;
 const c=document.createElement('canvas');c.width=1024;c.height=960;const x=c.getContext('2d',{willReadFrequently:true});
 const draw=t=>{x.drawImage(renderer.draw(raw,nes.ppu,level,t,camera,true,surface,true,true),0,0);return x.getImageData(0,0,1024,960).data;};
 const before=JSON.stringify(nes.toJSON()),a=draw(31),mask=renderer.environmentData.slice(),b=draw(31+4/72),third=draw(31+8/72),scores=[];
 for(let dy=-9;dy<=9;dy++){
  let error=0,n=0;
  for(let yy=12;yy<228;yy++)for(let xx=4;xx<252;xx++){
   const m=(yy*256+xx)*4,mm=((yy+dy)*256+xx)*4;
   if(mask[m]<250||mask[mm]<250)continue;
   const p=((yy*4+2)*1024+xx*4+2)*4,q=(((yy+dy)*4+2)*1024+xx*4+2)*4;
   if(a[p+2]<a[p]+14||a[p+2]<a[p+1]+3)continue;
   // Compare temporal changes, so the deliberately retained fixed lighting
   // and contact shadows cannot outweigh the moving water's direction.
   for(let k=0;k<3;k++)error+=Math.abs((b[p+k]-a[p+k])-(third[q+k]-b[q+k]));n++;
  }
  scores.push({nativeShiftY:dy,meanError:n?error/n/3:null,samples:n});
 }
 const usable=scores.filter(s=>s.samples>100),best=usable.reduce((a,b)=>a.meanError<b.meanError?a:b),positive=Math.min(...usable.filter(s=>s.nativeShiftY>0).map(s=>s.meanError)),negative=Math.min(...usable.filter(s=>s.nativeShiftY<=0).map(s=>s.meanError));
 const report={passed:best.nativeShiftY>0&&positive<negative&&before===JSON.stringify(nes.toJSON())&&!renderer.gl.getError(),nativeFrames:1801,paintMutations:before===JSON.stringify(nes.toJSON())?0:1,kind:'Fixed camera temporal-change correlation, static lighting cancels: positive screen Y means downward flow',seconds:4/72,best,positive,negative,scores};
 clock=31;paint();await fetch('/capture-direction-waterfall',{method:'POST',body:screen.toDataURL()});return report;
};
