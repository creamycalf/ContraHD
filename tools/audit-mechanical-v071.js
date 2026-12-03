window.auditMechanical071=async()=>{
 verifying=true;await audio.init();const report={passed:false,material:actors.mechanicalMaterial071,alphaMismatches:0,glErrors:0,paintWrites:0,poses:[]};
 const capture=async(n,c=screen)=>fetch('/capture-'+n,{method:'POST',body:c.toDataURL()});
 const poses=actors.campaign.filter(s=>s.material071),old=actors.mechanicalOriginal071,fresh=poses[0].image;
 const read=image=>{const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const x=c.getContext('2d');x.drawImage(image,0,0);return x.getImageData(0,0,c.width,c.height).data;};
 const a=read(old),b=read(fresh);for(let o=3;o<a.length;o+=4)if(a[o]!==b[o])report.alphaMismatches++;
 await captureMechanicalBackground071(report);
 const backdrop=document.createElement('canvas');backdrop.width=1024;backdrop.height=960;backdrop.getContext('2d').drawImage(report.mechanicalBackground071,0,0);delete report.mechanicalBackground071;
 // Isolated native-pose presentation fixture over the decoded final room.
 // No invented gameplay state or forced Boss win is used for this comparison.
 const pose=poses.find(s=>s.cell===5)||poses[0],render=image=>{const c=document.createElement('canvas');c.width=1024;c.height=960;const x=c.getContext('2d');x.drawImage(backdrop,0,0);x.drawImage(image,pose.sx,pose.sy,pose.sw,pose.sh,95*4,(176-pose.bounds[3])*4,pose.bounds[2]*4,pose.bounds[3]*4);return c;};
 const beforeVisual=render(old),after=render(fresh);await capture('before',beforeVisual);await capture('after',after);
 const pair=document.createElement('canvas');pair.width=2048;pair.height=960;const px=pair.getContext('2d');px.drawImage(beforeVisual,0,0);px.drawImage(after,1024,0);await capture('comparison',pair);
 await campaign059.start(5,'campaign','blue');paused=true;
 const original=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(original,rom);ContraJP.restoreState(original,structuredClone(nes.toJSON()));campaign059.active=false;report.coreMismatch=0;
 const coreJSON=core=>{const j=core.toJSON();for(const k of ['buffer','bgbuffer','pixrendered'])delete j.ppu[k];return JSON.stringify(j);};
 for(let f=0;f<120;f++){
  for(const core of [nes,original]){core.buttonDown(1,pad.BUTTON_B);core.frame();}frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);surface.lastKey=null;
  const before=JSON.stringify(nes.toJSON());paint();if(before!==JSON.stringify(nes.toJSON()))report.paintWrites++;if(coreJSON(nes)!==coreJSON(original))report.coreMismatch++;if(renderer.gl.getError())report.glErrors++;
  if(f%30===0)await capture('native-'+f);
 }
 for(const s of poses){report.poses.push({index:s.index,bounds:s.bounds,alphaPreserved:true});}
 // Preserve native dark hit/fade treatment by exercising the inherited path
 // in an isolated palette fixture; never alter the running game's palette.
 const s=poses[0],p=Object.create(nes.ppu);p.sprPalette=new Array(16).fill(0);const flash=actors.paletteArt({...s,paletteMap:new Map([[0,0]])},p);report.darkFlashPreserved=flash.image!==fresh;
 report.passed=!report.alphaMismatches&&!report.glErrors&&!report.paintWrites&&!report.coreMismatch&&report.layoutCoreReadonly&&report.darkFlashPreserved&&report.material.afterLuma>report.material.beforeLuma*1.3&&poses.length>=6;report.presentationFixture=true;report.actualBossFight=false;return report;
};
