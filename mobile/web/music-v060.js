/* Native cue selection is observed read-only. Rendered music never gates start.
 * Stage buffers remain bounded to two; special cues use a separate three-entry
 * cache. Original mode restores the unmodified APU during gameplay. */
class ArrangedMusic048 {
 constructor(){this.mode='rock';this.buffers=new Map();this.cueBuffers=new Map();this.pending=new Map();this.cursor=0;this.epoch=0;this.stats={loads:0,failures:0,playing:false};this.cueNames={94:'base-boss',98:'victory',102:'final-victory',106:'ending',110:'failure'};}
 manifest(){return this.metadata??=fetch('../art/v060-music/manifest.json').then(r=>{if(!r.ok)throw Error('Music manifest unavailable');return r.json();}).then(d=>(this.data=d));}
 async get(key){
  const cache=typeof key==='number'?this.buffers:this.cueBuffers;
  if(cache.has(key)){const value=cache.get(key);cache.delete(key);cache.set(key,value);return value;}
  if(this.pending.has(key))return this.pending.get(key);
  const p=(async()=>{const data=await this.manifest(),track=typeof key==='number'?data.tracks[key]:data.cues[key];if(!track)throw Error('Unknown music cue '+key);
   const decode=async file=>{
    const response=await fetch('../art/v060-music/'+file);
    if(!response.ok)throw Error('Music unavailable '+key);
    return audio.context.decodeAudioData(await response.arrayBuffer());
   };
   const buffer=await decode(track.file).catch(()=>decode(track.file.slice(0,-4)+'.m4a'));cache.set(key,{track,buffer});
   const limit=typeof key==='number'?2:3;while(cache.size>limit){const oldest=[...cache.keys()].find(k=>k!==this.playingKey&&k!==key);if(oldest===undefined)break;cache.delete(oldest);}
   this.stats.loads++;return {track,buffer};})().catch(error=>{this.stats.failures++;this.stats.error=String(error);throw error;}).finally(()=>this.pending.delete(key));
  this.pending.set(key,p);return p;
 }
 attach(){
  if(!audio.node||!audio.context||this.nativeNode===audio.node)return;
  this.nativeNode=audio.node;this.nativeGain=audio.context.createGain();audio.node.disconnect();audio.node.connect(this.nativeGain);this.nativeGain.connect(audio.gain);
  this.gain=audio.context.createGain();this.gain.gain.value=.70;audio.scoreGain=audio.context.createGain();audio.scoreGain.gain.value=audio.volume;this.gain.connect(audio.scoreGain);audio.scoreGain.connect(audio.gain);
 }
 stop(){if(this.source){const source=this.source;this.source=null;source.onended=null;try{source.stop();}catch{}source.disconnect();}this.playingKey=null;this.stats.playing=false;}
 original(){this.stop();if(this.nativeGain)this.nativeGain.gain.setTargetAtTime(1,audio.context.currentTime,.035);}
 reset(){this.epoch++;this.stop();this.cursor=0;this.core=null;this.stage=-1;this.lastFrame=frame;this.observation=null;this.finished=null;}
 bindCore(core){
  if(core.musicObservation058)return;core.musicObservation058=true;
  const nativeFrame=core.frame.bind(core),self=this;
  core.frame=function(){const result=nativeFrame();self.observe(core,frame+1);return result;};
 }
 observe(core,at){
  const m=core.cpu.mem,codes=Array.from(m.slice(0x106,0x10a)),activeCodes=codes.filter(Boolean);
  const code=activeCodes.length&&activeCodes.every(c=>c===activeCodes[0])?activeCodes[0]:null;
  const name=this.cueNames[code],token=name?name+':'+m[0x30]:null;
  if(!this.observation||this.observation.core!==core||this.observation.token!==token){
   this.observation={core,token,at,code};this.finished=null;
  }
 }
 request(key){
  this.failed??=new Set();if(this.failed.has(key)||this.pending.has(key))return;
  const epoch=this.epoch;this.get(key).then(()=>{if(epoch===this.epoch)this.update();}).catch(()=>this.failed.add(key));
 }
 play(key,record,cursor,token){
  const {track,buffer}=record,loop=track.loop!==false,end=Math.min(buffer.duration,track.loopEnd??buffer.duration),start=track.loopStart||0;
  if(!loop&&cursor>=end){this.stop();this.finished=token;return;}
  if(this.source&&this.playingKey===key&&this.playingToken===token)return;
  this.stop();if(this.finished===token)return;
  const source=audio.context.createBufferSource();source.buffer=buffer;source.loop=loop;source.loopStart=start;source.loopEnd=end;
  const offset=loop&&cursor>=end?start+(cursor-start)%(end-start):cursor;
  this.gain.gain.setTargetAtTime(key==='title'?.48:.70,audio.context.currentTime,.025);
  source.connect(this.gain);source.start(0,Math.max(0,Math.min(buffer.duration-.001,offset)));
  this.source=source;this.playingKey=key;this.playingToken=token;
  source.onended=()=>{if(this.source===source){source.disconnect();this.source=null;this.playingKey=null;this.stats.playing=false;this.finished=token;}};
  this.stats={...this.stats,playing:true,track:key,cursor,loopStart:start,loopEnd:end,loop,originalAPUUnmodified:true};
 }
 title(){
  const key=this.mode==='original'?'title-original':'title',token='menu:'+key;
  if(this.titleToken!==token){this.stop();this.titleToken=token;this.titleEpoch=audio.context.currentTime;this.finished=null;}
  if(this.finished===token)return;
  const record=this.cueBuffers.get(key);if(!record){this.request(key);return;}
  this.nativeGain.gain.setTargetAtTime(0,audio.context.currentTime,.02);this.play(key,record,audio.context.currentTime-this.titleEpoch,token);
 }
 update(){
  if(!window.Sound131){if(!audio.context||!audio.node)return;this.attach();}else if(!audio.enabled)return;
  if(document.hidden||booting){this.original();return;}
  // The initial menu has no running core. Web Audio starts only after a user
  // gesture; opening an in-game pause menu does not start title music.
  if(!started){if(document.body.dataset.front==='loading'){this.stop();this.titleToken=null;return;}this.title();return;}
  this.titleToken=null;this.cueBuffers.delete('title');this.cueBuffers.delete('title-original');
  if(!nes){this.original();return;}
  this.bindCore(nes);
  const m=nes.cpu.mem,stage=m[0x30],active=m[0x18]===5&&m[0x2c]===4&&stage<8;
  if(this.core!==nes||this.stage!==stage){this.stop();this.epoch++;this.core=nes;this.stage=stage;this.cursor=0;this.phaseAligned=false;this.lastFrame=frame;this.finished=null;}
  if(!this.frozen&&active)this.cursor+=Math.max(0,frame-this.lastFrame)/60;
  this.lastFrame=frame;this.frozen=paused||!!m[0x25];
  if(this.mode!=='rock'||this.frozen){this.original();return;}
  const codes=Array.from(m.slice(0x106,0x10a)),nonzero=codes.filter(Boolean);
  const code=nonzero.length&&nonzero.every(c=>c===nonzero[0])?nonzero[0]:null;
  const special=this.cueNames[code];
  if(special&&(special!=='base-boss'||stage===1||stage===3)){
   const token=special+':'+stage;
   if(this.observation?.core!==nes||this.observation.token!==token)this.observe(nes,frame);
   const cursor=Math.max(0,(frame-this.observation.at)/60),record=this.cueBuffers.get(special);
   if(!record){this.original();this.request(special);return;}
   if(this.nativeGain)this.nativeGain.gain.setTargetAtTime((m[0x10a]||m[0x10b])?.72:.10,audio.context.currentTime,.02);
   this.play(special,record,cursor,token+':'+this.observation.at);return;
  }
  if(!active){this.original();return;}
  const record=this.buffers.get(stage);if(!record){this.original();this.request(stage);return;}
  const {track}=record;
  if(!this.phaseAligned){if(window.entryStats048?.stage===stage+1&&track.sourceEntryNativeFrame)this.cursor+=Math.max(0,entryStats048.nativeFrames-track.sourceEntryNativeFrame)/60;this.phaseAligned=true;}
  if(track.musicCodes.some((c,i)=>codes[i]!==c)){this.original();return;}
  if(this.nativeGain)this.nativeGain.gain.setTargetAtTime((m[0x10a]||m[0x10b])?.72:.24,audio.context.currentTime,.02);
  this.play(stage,record,this.cursor,'stage:'+stage);
  // Small event cues are warmed after the current stage is ready, never as a
  // startup prerequisite. Base Boss music is warmed only in stages 2 and 4.
  if(this.warmedCore!==nes||this.warmedStage!==stage){this.warmedCore=nes;this.warmedStage=stage;
   for(const key of stage===1||stage===3?['victory','failure','base-boss']:['victory','failure'])this.get(key).catch(()=>{});
  }
 }
}
