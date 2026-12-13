const fs=require('fs'),path=require('path');
module.exports=async(run,folder)=>{
 const dir=path.join(folder,'movie');fs.mkdirSync(dir);
 const meta=await run(`(()=>{window.samples116=[];const cb=nes.opts.onAudioSample;nes.opts.onAudioSample=(l,r)=>{samples116.push(l,r);cb?.(l,r)};releaseKeys();return {start:frame,rate:nes.opts.sampleRate}})()`);
 let n=0;
 for(;n<3250;n++){
  const shot=await run(`(()=>{const p=nes.cpu.mem[0x19];if(p>=6||nes.cpu.mem[0x18]!==6)return null;
   const jpeg=screen.toDataURL('image/jpeg',.94),at=music048.observation?.token?.startsWith('ending:')?music048.observation.at:null;
   const a=new Float32Array(samples116);samples116.length=0;
   deferFramePaint=true;try{tick();tick()}finally{deferFramePaint=false}paint();
   return {jpeg,at,audio:btoa(String.fromCharCode(...new Uint8Array(a.buffer)))}})()`);
  if(!shot)break;
  if(shot.at!=null&&meta.cue==null)meta.cue=(shot.at-meta.start)/60;
  fs.writeFileSync(path.join(dir,String(n).padStart(5,'0')+'.jpg'),Buffer.from(shot.jpeg.split(',')[1],'base64'));
  fs.appendFileSync(path.join(dir,'sound.f32'),Buffer.from(shot.audio,'base64'));
 }
 meta.count=n;fs.writeFileSync(path.join(dir,'meta.json'),JSON.stringify(meta));return meta;
}
