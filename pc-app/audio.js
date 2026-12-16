/* Same native APU samples, with bounded setup and a WebView-compatible fallback.
 * Audio readiness must never block campaign startup or save loading. */
class GameAudio {
 constructor(){this.volume=.45;this.sfxVolume=.45;this.enabled=false;this.generated=0;this.peak=0;this.dropped=0;this.samples=[];this.backend='none';this.left=new Float32Array(32768);this.right=new Float32Array(32768);this.read=0;this.write=0;}
 unlock(){if(this.context&&this.context.state==='suspended')try{const result=this.context.resume();if(result&&result.catch)result.catch(()=>{});}catch(_){} }
 init(){
  if(this.initializing){this.unlock();return this.initializing;}
  try{
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context){this.error='此系统暂不支持声音';return Promise.resolve();}
   this.context=this.context||new Context({latencyHint:'interactive'});this.unlock();
   this.gain=this.context.createGain();this.gain.gain.value=1;this.gain.connect(this.context.destination);
  }catch(error){this.error=error.message;return Promise.resolve();}
  this.initializing=this.setup().catch(error=>{this.error=error.message;this.enabled=false;});return this.initializing;
 }
 async setup(){
  if(this.context.audioWorklet&&window.AudioWorkletNode){
   let timer;
   try{
    await Promise.race([this.context.audioWorklet.addModule('mobile-worklet.js'),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('AudioWorklet timeout')),1200);})]);
    this.node=new AudioWorkletNode(this.context,'contra-mobile-audio',{outputChannelCount:[2]});this.node.connect(this.gain);this.backend='worklet';this.enabled=true;return;
   }catch(error){this.workletError=error.message;}finally{clearTimeout(timer);}
  }
  if(!this.context.createScriptProcessor){this.error='声音暂不可用，游戏可正常运行';return;}
  this.node=this.context.createScriptProcessor(2048,0,2);
  this.node.onaudioprocess=event=>{const l=event.outputBuffer.getChannelData(0),r=event.outputBuffer.getChannelData(1);for(let i=0;i<l.length;i++){const ready=this.read<this.write;l[i]=ready?this.left[this.read&32767]:0;r[i]=ready?this.right[this.read&32767]:0;if(ready)this.read++;}};
  this.node.connect(this.gain);this.backend='script-processor';this.enabled=true;
 }
 sample(l,r){if(!this.enabled)return;this.peak=Math.max(this.peak,Math.abs(l),Math.abs(r));this.generated++;if(this.backend==='worklet'){this.samples.push(l,r);if(this.samples.length>=1600)this.flush();}else{this.left[this.write&32767]=l;this.right[this.write&32767]=r;this.write++;if(this.write-this.read>8192){this.dropped+=this.write-this.read-2048;this.read=this.write-2048;}}}
 flush(){if(this.backend!=='worklet'||!this.node||!this.samples.length)return;const data=new Float32Array(this.samples);this.samples=[];this.node.port.postMessage(data,[data.buffer]);}
 clear(){this.samples=[];this.read=this.write;if(this.backend==='worklet'&&this.node)this.node.port.postMessage({clear:true});}
 setVolume(value){this.volume=value;if(this.scoreGain)this.scoreGain.gain.setTargetAtTime(value,this.context.currentTime,.02);window.Sound131?.volume(value);}
}
