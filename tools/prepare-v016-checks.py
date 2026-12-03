from pathlib import Path
R=Path(__file__).resolve().parents[1]
s=(R/'tools/qa-v015-continuity.js').read_text(encoding='utf-8').replace("version:'0.15.0'","version:'0.16.0'")
s=s.replace('if(renderer.semantic[i])row.invalidMechanismPixels++;','if(renderer.semantic[i]&&renderer.semantic[i]!==5)row.invalidMechanismPixels++;')
s=s.replace(" report.fixedIds=[...observed]",''' // Compare the material finish at identical native states, including the
 // complete fortress, a river/wall-gun scene and the original closing gate.
 report.finish=[];
 for(const [name,file]of [['boss','verification-v013/source/replay-4800.json'],['river-wall','tools/fixtures-v006/turret.json'],['gate','verification-v013/source/replay-5331.json']]){
  await restore(file);native.frame();tick();report.frames++;effects=false;renderer.metalFinish=false;paint();
  const c=document.createElement('canvas');c.width=1024;c.height=960;const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(renderer.canvas,0,0);const plain=cx.getImageData(0,0,1024,960).data.slice();
  renderer.metalFinish=true;paint();cx.drawImage(renderer.canvas,0,0);const glossy=cx.getImageData(0,0,1024,960).data;let changed=0,spill=0,metal=0;
  for(let y=0;y<960;y++)for(let x=0;x<1024;x++){const i=(y*1024+x)*4,s=(Math.floor(y/4)*256+Math.floor(x/4))*4,mechanical=renderer.semantic[s]===5;if(mechanical)metal++;if(plain[i]!==glossy[i]||plain[i+1]!==glossy[i+1]||plain[i+2]!==glossy[i+2]){changed++;if(!mechanical)spill++;}}
  const row={name,metalPixels:metal,changedPixels:changed,spillPixels:spill};report.finish.push(row);check(name+'-finish-visible-and-confined-to-native-metal',metal>0&&changed>100&&!spill,row);
  const before=screen.toDataURL();clock+=123;paint();check(name+'-metal-no-independent-animation-clock',screen.toDataURL()===before);
  await v015Capture('finish-'+name,screen.toDataURL());
 }
 check('finish-snapshots-native-parity',nes.cpu.mem.slice(0,2048).every((v,i)=>v===native.cpu.mem[i])&&nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i]));
 report.fixedIds=[...observed]''')
(R/'tools/qa-v016-continuity.js').write_text(s,encoding='utf-8')
p=R/'tools/run-v016-stage1.cjs';s=p.read_text(encoding='utf-8').replace('qa-v015-continuity.js','qa-v016-continuity.js');p.write_text(s,encoding='utf-8')
print('v016 mechanism and metal-scope checks ready')
