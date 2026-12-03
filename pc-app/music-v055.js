/* Original-score v054-style recorded guitar and drum rock. Lazy audio loading never gates gameplay.
 * Original APU remains untouched; native feedback is lightly mixed underneath.
 * Boss/ending cues keep original sound. Menu can return to original audio. */
class ArrangedMusic048 {
 constructor(){this.mode='rock';this.buffers=new Map();this.pending=new Map();this.cursor=0;this.epoch=0;this.stats={loads:0,failures:0,playing:false};}
 manifest(){return this.metadata??=fetch('../art/v055-music/manifest.json').then(r=>r.json());}
 async get(stage){
  if(this.buffers.has(stage)){const v=this.buffers.get(stage);this.buffers.delete(stage);this.buffers.set(stage,v);return v;}
  if(this.pending.has(stage))return this.pending.get(stage);
  const p=(async()=>{const data=await this.manifest(),track=data.tracks[stage],bytes=await fetch('../art/v055-music/'+track.file).then(r=>r.arrayBuffer()),buffer=await audio.context.decodeAudioData(bytes);this.buffers.set(stage,{track,buffer});while(this.buffers.size>2)this.buffers.delete(this.buffers.keys().next().value);this.stats.loads++;return {track,buffer};})().catch(e=>{this.stats.failures++;this.stats.error=String(e);throw e;}).finally(()=>this.pending.delete(stage));this.pending.set(stage,p);return p;
 }
 attach(){
  if(!audio.node||!audio.context||this.nativeNode===audio.node)return;
  this.nativeNode=audio.node;this.nativeGain=audio.context.createGain();audio.node.disconnect();audio.node.connect(this.nativeGain);this.nativeGain.connect(audio.gain);
  this.gain=audio.context.createGain();this.gain.gain.value=.70;this.gain.connect(audio.gain);
 }
 stop(){if(this.source){try{this.source.stop();}catch{}this.source.disconnect();this.source=null;}this.stats.playing=false;}
 original(){this.stop();if(this.nativeGain)this.nativeGain.gain.setTargetAtTime(1,audio.context.currentTime,.035);}
 reset(){this.epoch++;this.stop();this.cursor=0;this.core=null;this.stage=-1;this.lastFrame=frame;}
 update(){
  if(!nes||!audio.context||!audio.node)return;this.attach();
  const m=nes.cpu.mem,stage=m[0x30],active=started&&!booting&&m[0x18]===5&&m[0x2c]===4&&stage<8;
  if(this.core!==nes||this.stage!==stage){this.stop();this.epoch++;this.core=nes;this.stage=stage;this.cursor=0;this.phaseAligned=false;this.lastFrame=frame;}
  if(!this.frozen&&active)this.cursor+=Math.max(0,frame-this.lastFrame)/60;
  this.lastFrame=frame;this.frozen=paused||!!m[0x25];
  if(this.mode!=='rock'||!active||this.frozen){this.original();return;}
  const cached=this.buffers.get(stage);
  if(!cached){
   this.original();if(!this.pending.has(stage)&&this.failedStage!==stage){const epoch=this.epoch;this.get(stage).then(()=>{if(epoch===this.epoch)this.update();}).catch(()=>this.failedStage=stage);}return;
  }
  const {track,buffer}=cached;
  if(!this.phaseAligned){if(window.entryStats048?.stage===stage+1&&track.sourceEntryNativeFrame)this.cursor+=Math.max(0,entryStats048.nativeFrames-track.sourceEntryNativeFrame)/60;this.phaseAligned=true;}
  // Native sound code changes select Boss/clear/death cues. Never continue a
  // stage arrangement over another piece or the retained original ending.
  if(track.musicCodes.some((code,i)=>m[0x106+i]!==code)){this.original();return;}
  const fx=m[0x10a]||m[0x10b];this.nativeGain.gain.setTargetAtTime(fx ? .72 : .24,audio.context.currentTime,.02);
  if(!this.source){
   const source=audio.context.createBufferSource();source.buffer=buffer;source.loop=true;source.loopStart=track.loopStart;source.loopEnd=Math.min(buffer.duration,track.loopEnd);
   const offset=this.cursor<source.loopEnd?this.cursor:source.loopStart+(this.cursor-source.loopStart)%(source.loopEnd-source.loopStart);
   source.connect(this.gain);source.start(0,Math.max(0,Math.min(buffer.duration-.01,offset)));this.source=source;this.stats={...this.stats,playing:true,stage:stage+1,cursor:this.cursor,loopStart:source.loopStart,loopEnd:source.loopEnd,originalAPUUnmodified:true};
  }
 }
}
